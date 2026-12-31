import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { healthSchema } from "#core/health.ts";
import { getJson } from "#web/api.ts";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const health = useQuery({ queryKey: ["health"], queryFn: () => getJson("/api/health", healthSchema) });

  if (health.isPending) return <p>Checking the connection…</p>;
  if (health.isError) return <p role="alert">{health.error.message}</p>;

  return <p>Connected to the database.</p>;
}
