import { Outlet, createRootRoute } from "@tanstack/react-router";

export const Route = createRootRoute({ component: Layout });

function Layout() {
  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="text-2xl font-bold">Reminders</h1>
      <Outlet />
    </main>
  );
}
