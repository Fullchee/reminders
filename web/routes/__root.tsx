import { useQuery } from "@tanstack/react-query";
import { Link, Outlet, createRootRoute, useMatch, useParams } from "@tanstack/react-router";
import { linkQuery } from "#web/links.ts";

export const Route = createRootRoute({ component: Layout });

function Layout() {
  const isAddPage = useMatch({ from: "/add", shouldThrow: false }) !== undefined;

  return (
    <main className="mx-auto max-w-6xl p-4">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold">Reminders</h1>
        {!isAddPage && <AddButton />}
      </header>
      <Outlet />
    </main>
  );
}

function AddButton() {
  const { linkId = 0 } = useParams({ strict: false });
  // The link page loads the link; this only reads it.
  const { data: link } = useQuery({ ...linkQuery(linkId), enabled: false });

  return (
    <Link
      to="/add"
      search={{ keywords: link?.keywords }}
      className="flex min-h-11 items-center rounded-md bg-neutral-200 px-5 font-semibold hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
    >
      Add
    </Link>
  );
}
