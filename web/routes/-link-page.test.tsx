// @vitest-environment happy-dom
import { onlineManager } from "@tanstack/react-query";
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { linkUpdateSchema } from "#core/link.ts";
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

/** The key is the path of a GET request, or "<method> <path>" for the others. */
let answers: Record<string, (body: unknown) => Response | Promise<Response>>;

beforeEach(() => {
  answers = { "/api/keywords": () => Response.json(["Health", "Joy", "Work"]) };
  vi.stubGlobal(
    "fetch",
    vi.fn<(path: string, init?: { method: string; body?: string }) => Promise<Response>>(async (path, init) => {
      const request = init ? `${init.method} ${path}` : path;
      const answer = answers[request];

      if (!answer) throw new Error(`Unexpected request: ${request}`);

      return answer(init?.body === undefined ? undefined : JSON.parse(init.body));
    }),
  );
});

afterEach(() => {
  cleanup();
  onlineManager.setOnline(true);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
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

const article = () => within(screen.getByRole("article"));
const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const formKeywords = () =>
  screen.getAllByRole("button", { name: /^Remove / }).map((button) => button.getAttribute("aria-label"));

/** Answers like the Worker: it checks and saves the body, then returns the whole link. */
const save = (link: Link) => (body: unknown) => Response.json({ ...link, ...linkUpdateSchema.parse(body) });
const unreachable = () => Promise.reject(new TypeError("Failed to fetch"));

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

    expect(
      article()
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toStrictEqual(["Work", "Health"]);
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
    expect(article().getByRole("link", { name: "https://imgur.com/aBc123" }).getAttribute("href")).toBe(
      "https://imgur.com/aBc123",
    );
  });

  it('shows "No media" and a link for any other URL', async () => {
    await openLink({});

    expect(screen.getByText("No media")).toBeDefined();
    expect(screen.getByRole("link", { name: "https://example.com/article" }).getAttribute("href")).toBe(
      "https://example.com/article",
    );
  });

  it('shows only "No media" for a link that has no URL', async () => {
    await openLink({ url: null, keywords: [] });

    expect(screen.getByText("No media")).toBeDefined();
    expect(article().queryByRole("link")).toBeNull();
  });
});

describe("edit form", () => {
  it("saves every field, then shows the values that the API saved", async () => {
    const sent = vi.fn<(body: unknown) => void>();
    answers["PUT /api/links/1"] = (body) => {
      sent(body);
      return Response.json({
        ...ARTICLE,
        ...linkUpdateSchema.parse(body),
        url: "https://youtu.be/CPLdltN7wgE",
        views: 4,
      });
    };
    await openLink({ flag: true });
    type("Title", "New title");
    type("URL", "https://www.youtube.com/watch?v=CPLdltN7wgE");
    type("Start time (seconds)", "42");
    type("Notes", "Be *calm*");
    click("Remove Work");
    click("Save");

    expect(await screen.findByRole("heading", { name: "New title" })).toBeDefined();
    expect(sent).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "New title",
        url: "https://www.youtube.com/watch?v=CPLdltN7wgE",
        startTime: 42,
        keywords: ["Health"],
        notes: "Be *calm*",
        flag: true,
      }),
    );
    expect(field("URL").value).toBe("https://youtu.be/CPLdltN7wgE");
    expect(screen.getByText("calm").tagName).toBe("EM");
    expect(screen.getByTitle("New title").getAttribute("src")).toContain("start=42");
    expect(screen.getByText("4 views")).toBeDefined();
    expect(screen.getByText("Saved")).toBeDefined();
  });

  it("shows the error of a failed save and keeps what the owner typed", async () => {
    answers["PUT /api/links/1"] = unreachable;
    await openLink({});
    type("Title", "New title");
    type("Notes", "New notes");
    type("Add a keyword", "calm");
    click("Save");

    // A reload would lose the text, so this error must not suggest it.
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Couldn't reach Reminders. Check your connection, then try again. If it still fails, open Reminders in a new tab to sign in.",
    );
    expect(field("Title").value).toBe("New title");
    expect(field("Notes").value).toBe("New notes");
    expect(formKeywords()).toContain("Remove Calm");
    expect(screen.getByRole("heading", { name: "An article" })).toBeDefined();
  });

  it("keeps what the owner types during a save", async () => {
    const answer = Promise.withResolvers<Response>();
    answers["PUT /api/links/1"] = () => answer.promise;
    await openLink({});
    type("Title", "New title");
    type("Notes", "First");
    click("Save");
    await screen.findByText("Saving…");
    type("Notes", "First and second");
    answer.resolve(Response.json({ ...ARTICLE, title: "New title", notes: "First" }));

    expect(await screen.findByRole("heading", { name: "New title" })).toBeDefined();
    await waitFor(() => expect(screen.queryByText("Saving…")).toBeNull());
    expect(field("Notes").value).toBe("First and second");
    expect(screen.queryByText("Saved")).toBeNull();
  });

  it("keeps the typed keyword when the owner removes another one during a save", async () => {
    const answer = Promise.withResolvers<Response>();
    answers["PUT /api/links/1"] = () => answer.promise;
    await openLink({});
    type("Add a keyword", "calm");
    click("Save");
    await screen.findByText("Saving…");
    click("Remove Work");
    answer.resolve(Response.json({ ...ARTICLE, keywords: ["Work", "Health", "Calm"] }));

    expect(await article().findByText("Calm")).toBeDefined();
    await waitFor(() => expect(screen.queryByText("Saving…")).toBeNull());
    expect(formKeywords()).toStrictEqual(["Remove Health", "Remove Calm"]);
  });

  it("does not send a URL that the API refuses", async () => {
    await openLink({});
    type("URL", "example");
    click("Save");

    expect(field("URL").validity.valid).toBe(false);
    expect(screen.queryByText("Saving…")).toBeNull();
  });

  it("switches the notes between Markdown text and a preview", async () => {
    await openLink({});
    type("Notes", "Be *calm*");
    click("Preview");

    expect(screen.getByText("calm").tagName).toBe("EM");
    expect(screen.queryByLabelText("Notes")).toBeNull();
    click("Edit Markdown");
    expect(field("Notes").value).toBe("Be *calm*");
  });
});

describe("keyword field", () => {
  it("suggests the existing keywords that the link does not have", async () => {
    await openLink({});

    await waitFor(() =>
      expect([...(field("Add a keyword").list?.options ?? [])].map((option) => option.value)).toStrictEqual(["Joy"]),
    );
  });

  it("adds a keyword on Enter, with a capital first letter and only once", async () => {
    await openLink({});

    for (const keyword of ["deep work", "Deep work", "health"]) {
      type("Add a keyword", keyword);
      fireEvent.keyDown(field("Add a keyword"), { key: "Enter" });
    }

    expect(formKeywords()).toStrictEqual(["Remove Work", "Remove Health", "Remove Deep work"]);
    expect(field("Add a keyword").value).toBe("");
  });

  it("keeps the first letter of an existing keyword", async () => {
    answers["/api/keywords"] = () => Response.json(["iOS"]);
    await openLink({});
    await waitFor(() => expect(field("Add a keyword").list?.options).toHaveLength(1));
    type("Add a keyword", "iOS");
    click("Add keyword");

    expect(formKeywords()).toContain("Remove iOS");
  });

  it("saves a keyword that is still in the text box, then suggests it", async () => {
    const saved = vi.fn<(body: unknown) => void>();
    answers["PUT /api/links/1"] = (body) => {
      saved(body);
      answers["/api/keywords"] = () => Response.json(["Calm", "Health", "Joy", "Work"]);
      return save(ARTICLE)(body);
    };
    await openLink({});
    type("Add a keyword", "calm");
    click("Save");

    expect(await article().findByText("Calm")).toBeDefined();
    expect(saved).toHaveBeenCalledWith(expect.objectContaining({ keywords: ["Work", "Health", "Calm"] }));
    expect(field("Add a keyword").value).toBe("");
    click("Remove Calm");
    await waitFor(() =>
      expect([...(field("Add a keyword").list?.options ?? [])].map((option) => option.value)).toContain("Calm"),
    );
  });
});

async function openAddForm() {
  await openLink({ keywords: ["Work"] });
  fireEvent.click(screen.getByRole("link", { name: "Add" }));
  await screen.findByRole("heading", { name: "Add a link" });
}

describe("Add", () => {
  it("starts an empty form that keeps the keywords of the link on screen", async () => {
    await openAddForm();

    expect(["Title", "URL", "Start time (seconds)", "Notes"].map((name) => field(name).value)).toStrictEqual([
      "",
      "",
      "",
      "",
    ]);
    expect(formKeywords()).toStrictEqual(["Remove Work"]);
  });

  it("saves the link and shows it", async () => {
    answers["POST /api/links"] = (body) => {
      expect(body).toStrictEqual({
        title: "A video",
        url: "https://youtu.be/CPLdltN7wgE?t=90",
        keywords: ["Work"],
        notes: "",
        startTime: null,
      });
      return Response.json(VIDEO, { status: 201 });
    };
    await openAddForm();
    type("Title", "A video");
    type("URL", "https://youtu.be/CPLdltN7wgE?t=90");
    click("Save");

    expect(await screen.findByRole("heading", { name: "A video" })).toBeDefined();
  });

  it("keeps what the owner typed when another link has the URL, and links to that one", async () => {
    // The API answers 200 with the existing link, unchanged.
    answers["POST /api/links"] = () => Response.json(VIDEO);
    await openAddForm();
    type("URL", "https://youtu.be/CPLdltN7wgE");
    type("Notes", "New notes");
    click("Save");

    expect((await screen.findByRole("alert")).textContent).toContain("You already have a link with this URL.");
    expect(field("Notes").value).toBe("New notes");
    fireEvent.click(screen.getByRole("link", { name: "A video" }));
    expect(await screen.findByRole("heading", { name: "A video" })).toBeDefined();
  });
});

describe("Flag button", () => {
  it("saves at once, shows the new state and keeps unsaved text", async () => {
    const sent = vi.fn<(body: unknown) => void>();
    answers["PUT /api/links/1"] = (body) => {
      sent(body);
      return save(ARTICLE)(body);
    };
    await openLink({});
    type("Notes", "Not saved yet");
    click("Flag");

    expect(await screen.findByRole("button", { name: "Unflag" })).toBeDefined();
    expect(screen.getByText("Flagged")).toBeDefined();
    expect(sent).toHaveBeenLastCalledWith(expect.objectContaining({ flag: true, notes: "Be **kind**" }));
    expect(field("Notes").value).toBe("Not saved yet");
    click("Unflag");
    expect(await screen.findByRole("button", { name: "Flag" })).toBeDefined();
    expect(screen.queryByText("Flagged")).toBeNull();
  });

  it("does not undo a save that is still running", async () => {
    const answer = Promise.withResolvers<Response>();
    answers["PUT /api/links/1"] = () => answer.promise;
    await openLink({});
    type("Notes", "New notes");
    click("Save");
    await screen.findByText("Saving…");
    click("Flag");
    const sent = vi.fn<(body: unknown) => void>();
    answers["PUT /api/links/1"] = (body) => {
      sent(body);
      return save(ARTICLE)(body);
    };
    answer.resolve(Response.json({ ...ARTICLE, notes: "New notes" }));

    expect(await screen.findByRole("button", { name: "Unflag" })).toBeDefined();
    expect(sent).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ flag: true, notes: "New notes" }));
  });

  it("shows an error when the save fails", async () => {
    answers["PUT /api/links/1"] = unreachable;
    await openLink({});
    click("Flag");

    expect((await screen.findByRole("alert")).textContent).toContain("Couldn't reach Reminders.");
    expect(screen.getByRole("button", { name: "Flag" })).toBeDefined();
  });
});

describe("Delete button", () => {
  it("asks first, with the title of the link", async () => {
    await openLink({});
    click("Delete");

    expect(screen.getByRole("dialog", { name: "Delete “An article”?" })).toBeDefined();
    click("Cancel");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(screen.getByRole("heading", { name: "An article" })).toBeDefined();
  });

  it("deletes the link, then shows another one", async () => {
    const deleted = vi.fn<() => void>();
    answers["DELETE /api/links/1"] = () => {
      deleted();
      return new Response(null, { status: 204 });
    };
    answers["/api/links/random"] = () => Response.json({ link: VIDEO });
    await openLink({});
    click("Delete");
    click("Delete link");

    expect(await screen.findByRole("heading", { name: "A video" })).toBeDefined();
    expect(deleted).toHaveBeenCalledOnce();
  });

  it("shows another link when the owner opens the dialog again during the delete", async () => {
    const answer = Promise.withResolvers<Response>();
    answers["DELETE /api/links/1"] = () => answer.promise;
    answers["/api/links/random"] = () => Response.json({ link: VIDEO });
    await openLink({});
    click("Delete");
    click("Delete link");
    await screen.findByText("Deleting…");
    click("Cancel");
    click("Delete");
    answer.resolve(new Response(null, { status: 204 }));

    expect(await screen.findByRole("heading", { name: "A video" })).toBeDefined();
  });

  it("shows an error and keeps the link when the request fails", async () => {
    answers["DELETE /api/links/1"] = unreachable;
    await openLink({});
    click("Delete");
    click("Delete link");

    expect((await within(screen.getByRole("dialog")).findByRole("alert")).textContent).toContain(
      "Couldn't reach Reminders.",
    );
  });
});

describe("Copy URL button", () => {
  it("copies the URL", async () => {
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await openLink({});
    click("Copy URL");

    expect(await screen.findByText("Copied")).toBeDefined();
    expect(writeText).toHaveBeenCalledWith("https://example.com/article");
  });

  it("says when the browser refuses", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new DOMException("Denied", "NotAllowedError"));
    await openLink({});
    click("Copy URL");

    expect((await screen.findByRole("alert")).textContent).toBe("Couldn't copy the URL. Copy it from the URL field.");
  });
});

describe("search box", () => {
  it.each([
    ["R&D #1", "?q=R%26D+%231"],
    ["2020", "?q=2020"],
    ['"calm"', "?q=%22calm%22"],
  ])("searches for %s", async (text, search) => {
    answers["/api/links/1"] = () => Response.json(ARTICLE);
    answers[`/api/links${search}`] = () => Response.json([VIDEO]);
    const router = open("/link/1");
    fireEvent.change(await screen.findByRole("searchbox", { name: "Search links" }), { target: { value: text } });
    click("Search");

    expect(await screen.findByRole("link", { name: "A video" })).toBeDefined();
    expect(router.state.location.href).toBe(`/search${search}`);
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe(text);
  });
});

describe("search page", () => {
  it("shows the title, keywords, last accessed day and view count of each result, and opens the link", async () => {
    answers["/api/links?q=article"] = () => Response.json([ARTICLE]);
    answers["/api/links/1"] = () => Response.json(ARTICLE);
    const router = open("/search?q=article");
    const title = await screen.findByRole("link", { name: "An article" });

    expect(screen.getByRole("link", { name: "Work" })).toBeDefined();
    expect(screen.getByRole("link", { name: "Health" })).toBeDefined();
    expect(screen.getByText("Last accessed today")).toBeDefined();
    expect(screen.getByText("3 views")).toBeDefined();
    fireEvent.click(title);
    expect(await screen.findByRole("article")).toBeDefined();
    expect(router.state.location.pathname).toBe("/link/1");
  });

  it('says "No results" when no link matches', async () => {
    answers["/api/links?q=nothing"] = () => Response.json([]);
    open("/search?q=nothing");

    expect(await screen.findByText("No results")).toBeDefined();
  });

  it("shows the reason when the API refuses the request", async () => {
    answers["/api/links?q=calm"] = () => Response.json({ error: "Sign in to use Reminders." }, { status: 401 });
    open("/search?q=calm");

    expect((await screen.findByRole("alert")).textContent).toBe("Sign in to use Reminders.");
  });
});

describe("keyword", () => {
  const TAGGED: Link = { ...ARTICLE, keywords: ["R&D"] };

  it.each(["/link/1", "/search?q=article"])("searches for itself when selected on %s", async (path) => {
    answers["/api/links/1"] = () => Response.json(TAGGED);
    answers["/api/links?q=article"] = () => Response.json([TAGGED]);
    answers["/api/links?q=R%26D"] = () => Response.json([{ ...VIDEO, keywords: ["R&D"] }]);
    const router = open(path);
    fireEvent.click(await screen.findByRole("link", { name: "R&D" }));

    expect(await screen.findByRole("link", { name: "A video" })).toBeDefined();
    expect(router.state.location.href).toBe("/search?q=R%26D");
    expect(screen.getByRole<HTMLInputElement>("searchbox").value).toBe("R&D");
  });
});
