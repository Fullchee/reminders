import { useQuery } from "@tanstack/react-query";
import { Link as RouterLink, createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { LinkFacts } from "#web/link-facts.tsx";
import { linkTitle, searchQuery } from "#web/links.ts";

export const Route = createFileRoute("/search")({
  validateSearch: z.object({ q: z.string().catch("") }),
  component: SearchPage,
});

function SearchPage() {
  const { q } = Route.useSearch();

  return (
    <div className="mt-4 space-y-4">
      <h2 className="text-xl font-bold wrap-anywhere">{q.trim() ? `Links that match “${q.trim()}”` : "All links"}</h2>
      <SearchResults text={q} />
    </div>
  );
}

function SearchResults({ text }: { text: string }) {
  const links = useQuery(searchQuery(text));

  if (links.isPending) return <output>Searching…</output>;
  if (!links.data) return <p role="alert">{links.error.message}</p>;
  if (links.data.length === 0) return <output>No results</output>;

  return (
    <ul aria-label="Results" className="divide-y divide-neutral-300 dark:divide-neutral-700">
      {links.data.map((link) => (
        <li key={link.id} className="space-y-2 py-4">
          <h3 className="font-semibold wrap-anywhere">
            <RouterLink className="underline" to="/link/$linkId" params={{ linkId: link.id }}>
              {linkTitle(link)}
            </RouterLink>
          </h3>
          <LinkFacts link={link} readAt={links.dataUpdatedAt} />
        </li>
      ))}
    </ul>
  );
}
