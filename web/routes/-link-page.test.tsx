// @vitest-environment happy-dom
import { onlineManager } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import type { Link } from "#core/link.ts";
import { torontoDay } from "#core/toronto-day.ts";
import { createAppRouter } from "#web/router.tsx";

const ARTICLE: Link = {
  id: 1,
  title: "An article",
  url: "https://example.com/article",
  keywords: ["Work", "Health"],
  notes: "Be **kind**",
  startTime: 0,
  flag: false,
  views: 3,
  lastAccessed: torontoDay(new Date()),
};
const VIDEO: Link = { ...ARTICLE, id: 2, title: "A video", url: "https://youtu.be/CPLdltN7wgE", startTime: 90 };

let answers: Record<string, () => Response | Promise<Response>>;

beforeEach(() => {
  answers = {};
  vi.stubGlobal(
    "fetch",
    vi.fn<(path: string) => Promise<Response>>(async (path) => {
      const answer = answers[path];

      if (!answer) throw new Error(`Unexpected request: ${path}`);

      return answer();
    }),
  );
});

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.unstubAllGlobals();
});

function open(path: string) {
  const router = createAppRouter({ history: createMemoryHistory({ initialEntries: [path] }) });
  render(<RouterProvider router={router} />);

  return router;
}

async function openLink(changes: Partial<Link>) {
  const link = { ...ARTICLE, ...changes };
  answers[`/api/links/${link.id}`] = () => Response.json(link);
  open(`/link/${link.id}`);
  await screen.findByRole("heading", { level: 2 });
}

const clickRandom = async () => fireEvent.click(await screen.findByRole("button", { name: "Random" }));

describe("home page", () => {
  it("shows a random link and moves to its address", async () => {
    answers["/api/links/random"] = () => Response.json({ link: ARTICLE });
    const router = open("/");

    expect(await screen.findByRole("heading", { name: "An article" })).toBeDefined();
    expect(router.state.location.pathname).toBe("/link/1");
    // The home page leaves no history entry, or the back button would load yet another link.
    expect(router.history.length).toBe(1);
  });

  it("says that there are no links yet", async () => {
    answers["/api/links/random"] = () => Response.json({ link: null });
    open("/");

    expect(await screen.findByText("No links yet.")).toBeDefined();
  });

  it("shows that it is loading", async () => {
    answers["/api/links/random"] = () => Promise.withResolvers<Response>().promise;
    open("/");

    expect((await screen.findByRole("status")).textContent).toBe("Finding a link…");
  });

  it("shows the reason when the API refuses the request", async () => {
    answers["/api/links/random"] = () => Response.json({ error: "Sign in to use Reminders." }, { status: 401 });
    open("/");

    expect((await screen.findByRole("alert")).textContent).toBe("Sign in to use Reminders.");
  });
});

describe("Random button", () => {
  it("shows another link and changes the address", async () => {
    answers["/api/links/1"] = () => Response.json(ARTICLE);
    answers["/api/links/random?except=1"] = () => Response.json({ link: VIDEO });
    const router = open("/link/1");
    await clickRandom();

    expect(await screen.findByRole("heading", { name: "A video" })).toBeDefined();
    expect(router.state.location.pathname).toBe("/link/2");
    expect(screen.queryByText("This is your only link.")).toBeNull();
  });

  it("says when there is no other link", async () => {
    answers["/api/links/1"] = () => Response.json(ARTICLE);
    answers["/api/links/random?except=1"] = () => Response.json({ link: ARTICLE });
    open("/link/1");
    await clickRandom();

    expect(await screen.findByText("This is your only link.")).toBeDefined();
  });

  it("shows an error and keeps the link when the request fails", async () => {
    answers["/api/links/1"] = () => Response.json(ARTICLE);
    answers["/api/links/random?except=1"] = () => Promise.reject(new TypeError("Failed to fetch"));
    open("/link/1");
    await screen.findByRole("heading", { name: "An article" });
    await clickRandom();

    expect((await screen.findByRole("alert")).textContent).toBe(
      "Couldn't reach Reminders. Check your connection, then reload the page.",
    );
    expect(screen.getByRole("heading", { name: "An article" })).toBeDefined();
  });

  it("shows an error when the device is offline", async () => {
    answers["/api/links/1"] = () => Response.json(ARTICLE);
    answers["/api/links/random?except=1"] = () => Promise.reject(new TypeError("Failed to fetch"));
    open("/link/1");
    await screen.findByRole("heading", { name: "An article" });
    onlineManager.setOnline(false);
    await clickRandom();

    expect((await screen.findByRole("alert")).textContent).toContain("Check your connection");
  });

  it("leaves the address of a link that does not exist", async () => {
    answers["/api/links/9"] = () => Response.json({ error: "This link does not exist." }, { status: 404 });
    answers["/api/links/random?except=9"] = () => Response.json({ link: ARTICLE });
    open("/link/9");

    expect((await screen.findByRole("alert")).textContent).toBe("This link does not exist.");
    await clickRandom();
    expect(await screen.findByRole("heading", { name: "An article" })).toBeDefined();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});

describe("link page", () => {
  it("shows that it is loading", async () => {
    answers["/api/links/1"] = () => Promise.withResolvers<Response>().promise;
    open("/link/1");

    expect((await screen.findByRole("status")).textContent).toBe("Loading the link…");
  });

  it("shows the keywords, view count, last accessed day and formatted notes", async () => {
    await openLink({});

    expect(screen.getAllByRole("listitem").map((item) => item.textContent)).toStrictEqual(["Work", "Health"]);
    expect(screen.getByText("3 views")).toBeDefined();
    expect(screen.getByText("Last accessed today")).toBeDefined();
    expect(screen.getByText("kind").tagName).toBe("STRONG");
  });

  it("shows a link that has no title, no views and no accessed day", async () => {
    await openLink({ title: "", views: 0, lastAccessed: null });

    expect(screen.getByRole("heading", { name: "Untitled link" })).toBeDefined();
    expect(screen.getByText("No views")).toBeDefined();
    expect(screen.getByText("Never accessed before")).toBeDefined();
  });

  it("plays a YouTube video from the start time", async () => {
    await openLink(VIDEO);

    expect(screen.getByTitle("A video").getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/CPLdltN7wgE?start=90",
    );
  });

  it("plays an .mp3 from the start time", async () => {
    await openLink({ url: "https://example.com/song.mp3", startTime: 90 });
    const player = screen.getByLabelText<HTMLAudioElement>("An article");

    expect(player.src).toBe("https://example.com/song.mp3");
    fireEvent.loadedMetadata(player);
    expect(player.currentTime).toBe(90);
  });

  it("shows an image, and a link to it when it does not load", async () => {
    await openLink({ url: "https://imgur.com/aBc123" });
    const image = screen.getByRole("img", { name: "An article" });

    expect(image.getAttribute("src")).toBe("https://i.imgur.com/aBc123.jpg");
    fireEvent.error(image);
    await waitFor(() => expect(screen.queryByRole("img")).toBeNull());
    expect(screen.getByText("Couldn't load the image.")).toBeDefined();
    expect(screen.getByRole("link").getAttribute("href")).toBe("https://imgur.com/aBc123");
  });

  it('shows "No media" and a link for any other URL', async () => {
    await openLink({});

    expect(screen.getByText("No media")).toBeDefined();
    expect(screen.getByRole("link", { name: "https://example.com/article" }).getAttribute("href")).toBe(
      "https://example.com/article",
    );
  });

  it('shows only "No media" for a link that has no URL', async () => {
    await openLink({ url: null });

    expect(screen.getByText("No media")).toBeDefined();
    expect(screen.queryByRole("link")).toBeNull();
  });
});
