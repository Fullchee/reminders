// @vitest-environment happy-dom
import { RouterProvider, createMemoryHistory } from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";
import { createAppRouter } from "#web/router.tsx";

function openHome(answer: () => Response) {
  const fetchStub = vi.fn<typeof fetch>(async () => answer());
  vi.stubGlobal("fetch", fetchStub);
  render(<RouterProvider router={createAppRouter({ history: createMemoryHistory({ initialEntries: ["/"] }) })} />);

  return fetchStub;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("home page", () => {
  it("shows that the database is connected, from /api/health", async () => {
    const fetchStub = openHome(() => Response.json({ database: "ok" }));

    expect(await screen.findByText("Connected to the database.")).toBeDefined();
    expect(fetchStub.mock.calls[0]?.[0]).toBe("/api/health");
  });

  it("shows the reason when the API refuses the request", async () => {
    openHome(() => Response.json({ error: "Sign in to use Reminders." }, { status: 401 }));

    expect((await screen.findByRole("alert")).textContent).toBe("Sign in to use Reminders.");
  });
});
