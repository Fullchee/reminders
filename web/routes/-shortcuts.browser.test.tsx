import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";
import { page, userEvent } from "vite-plus/test/browser";
import { linkUpdateSchema } from "#core/link.ts";
import type { Link } from "#core/link.ts";
import { createAppRouter } from "#web/router.tsx";

const ARTICLE: Link = {
  id: 1,
  title: "An article",
  url: "https://example.com/article",
  keywords: ["Work"],
  notes: "Be kind",
  startTime: 0,
  flag: false,
  views: 3,
  lastAccessed: null,
};
const OTHER: Link = { ...ARTICLE, id: 2, title: "Another article" };

let sent: { request: string; body: unknown }[];
let lastKeyDown: KeyboardEvent | undefined;

const rememberKeyDown = (event: KeyboardEvent) => {
  if (event.key !== "Control") lastKeyDown = event;
};

function answer(request: string, body: unknown) {
  switch (request) {
    case "GET /api/keywords":
      return Response.json(["Work"]);
    case "GET /api/links/1":
      return Response.json(ARTICLE);
    case "GET /api/links/random?except=1":
      return Response.json({ link: OTHER });
    case "PUT /api/links/1":
      return Response.json({ ...ARTICLE, ...linkUpdateSchema.parse(body) });
    default:
      throw new Error(`Unexpected request: ${request}`);
  }
}

beforeEach(() => {
  sent = [];
  lastKeyDown = undefined;
  vi.stubGlobal("fetch", async (path: string, init?: { method: string; body?: string }) => {
    const request = `${init?.method ?? "GET"} ${path}`;
    const body: unknown = init?.body === undefined ? undefined : JSON.parse(init.body);
    sent.push({ request, body });

    return answer(request, body);
  });
  // The library stops the event at the document, so only a capture listener sees every key.
  window.addEventListener("keydown", rememberKeyDown, { capture: true });
});

afterEach(() => {
  window.removeEventListener("keydown", rememberKeyDown, { capture: true });
  cleanup();
  vi.unstubAllGlobals();
});

const field = (name: string) => page.getByRole("textbox", { name, exact: true });
const button = (name: string) => page.getByRole("button", { name, exact: true });
const keysLabel = (key: string) => (navigator.platform.startsWith("Mac") ? `⌃ ${key}` : `Ctrl+${key}`);
const updates = () => sent.filter(({ request }) => request === "PUT /api/links/1").map(({ body }) => body);

/** Opens the page with the cursor in the notes field. */
async function open(path = "/link/1") {
  render(<RouterProvider router={createAppRouter({ history: createMemoryHistory({ initialEntries: [path] }) })} />);
  await field("Notes").click();
}

/** Presses Control with the key, and checks that the browser does not run its own action. */
async function pressControl(key: string) {
  await userEvent.keyboard(`{Control>}${key}{/Control}`);
  expect(lastKeyDown).toMatchObject({ key, ctrlKey: true, defaultPrevented: true });
}

it("Ctrl+S saves the text on screen", async () => {
  await open();
  await field("Notes").fill("Be calm");
  await pressControl("s");

  await expect.element(page.getByText("Saved", { exact: true })).toBeVisible();
  expect(updates()).toStrictEqual([expect.objectContaining({ notes: "Be calm" })]);
});

it("Ctrl+A opens an empty form", async () => {
  await open();
  await pressControl("a");

  await expect.element(page.getByRole("heading", { name: "Add a link" })).toBeVisible();
  await expect.element(field("Title")).toHaveValue("");
  await expect.element(field("Notes")).toHaveValue("");
});

it("Ctrl+R shows a random link", async () => {
  await open();
  await pressControl("r");

  await expect.element(page.getByRole("heading", { name: "Another article" })).toBeVisible();
});

it("Ctrl+D asks to delete, and the other shortcuts wait for the answer", async () => {
  await open();
  await pressControl("d");

  await expect.element(page.getByRole("dialog", { name: "Delete “An article”?" })).toBeVisible();
  await pressControl("f");
  await pressControl("s");
  await button("Cancel").click();
  await expect.element(page.getByRole("dialog")).not.toBeInTheDocument();
  expect(updates()).toStrictEqual([]);
});

it("Ctrl+F changes the flag once, however long the owner holds the keys", async () => {
  await open();
  await userEvent.keyboard("{Control>}{f>5/}{/Control}");

  await expect.element(button("Unflag")).toBeVisible();
  expect(updates()).toStrictEqual([expect.objectContaining({ flag: true })]);
  await pressControl("f");
  await expect.element(button("Flag")).toBeVisible();
});

it.each(["a", "r", "d", "f"])("keeps the form when Ctrl+%s has no button on the page", async (key) => {
  await open("/add");
  await field("Notes").fill("Not saved yet");
  await pressControl(key);

  await expect.element(field("Notes")).toHaveValue("Not saved yet");
});

it("shows the shortcut on each button", async () => {
  await open();
  const shown = [...document.querySelectorAll("[aria-keyshortcuts]")].map((element) => [
    element.getAttribute("aria-keyshortcuts"),
    element.querySelector("kbd")?.textContent,
  ]);

  expect(shown).toStrictEqual(["A", "R", "F", "D", "S"].map((key) => [`Control+${key}`, keysLabel(key)]));
});

it("logs no conflict between a button and the blocked browser shortcuts", async () => {
  const warn = vi.spyOn(console, "warn");
  await open();

  expect(warn).not.toHaveBeenCalled();
  warn.mockRestore();
});
