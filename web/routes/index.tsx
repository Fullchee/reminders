import { useQuery } from "@tanstack/react-query";
import { Navigate, createFileRoute } from "@tanstack/react-router";
import { fetchRandomLink } from "#web/links.ts";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const random = useQuery({
    queryKey: ["random-link"],
    queryFn: ({ client }) => fetchRandomLink(client),
    // Each visit shows a new link.
    gcTime: 0,
  });

  if (random.isPending) return <output>Finding a link…</output>;
  if (random.isError) return <p role="alert">{random.error.message}</p>;
  if (random.data === null) return <p>No links yet.</p>;

  return <Navigate to="/link/$linkId" params={{ linkId: random.data.id }} replace />;
}
