import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, createRootRoute, useMatch, useNavigate, useParams, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import type { SyntheticEvent } from "react";
import { Button } from "#web/button.tsx";
import { linkQuery } from "#web/links.ts";
import { ShortcutLabel, useBlockedBrowserShortcuts, useShortcut } from "#web/shortcut.tsx";

export const Route = createRootRoute({ component: Layout });

function Layout() {
  const isAddPage = useMatch({ from: "/add", shouldThrow: false }) !== undefined;
  useBlockedBrowserShortcuts();

  return (
    <main className="mx-auto max-w-6xl p-4">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="mr-auto text-2xl font-bold">Reminders</h1>
        {!isAddPage && <AddButton />}
        <SearchBox />
      </header>
      <Outlet />
    </main>
  );
}

function SearchBox() {
  const { q = "" } = useSearch({ strict: false });
  const navigate = useNavigate();
  const [text, setText] = useState(q);
  const [shownQ, setShownQ] = useState(q);

  // The box follows the address, such as after the back button or a selected keyword.
  if (q !== shownQ) {
    setShownQ(q);
    setText(q);
  }

  function submit(event: SyntheticEvent) {
    event.preventDefault();
    void navigate({ to: "/search", search: { q: text } });
  }

  return (
    <search className="w-full sm:w-auto">
      <form className="flex gap-2" onSubmit={submit}>
        <input
          type="search"
          aria-label="Search links"
          className="min-h-11 w-full min-w-0 rounded-md border border-neutral-500 px-3 sm:w-64"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <Button type="submit">Search</Button>
      </form>
    </search>
  );
}

function AddButton() {
  const { linkId = 0 } = useParams({ strict: false });
  // The link page loads the link; this only reads it.
  const { data: link } = useQuery({ ...linkQuery(linkId), enabled: false });
  const shortcutProps = useShortcut<HTMLAnchorElement>("add");

  return (
    <Link
      {...shortcutProps}
      to="/add"
      search={{ keywords: link?.keywords }}
      className="flex min-h-11 items-center rounded-md bg-neutral-200 px-5 font-semibold hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
    >
      Add
      <ShortcutLabel name="add" />
    </Link>
  );
}
