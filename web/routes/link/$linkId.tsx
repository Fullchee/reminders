import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import Markdown from "react-markdown";
import type { Link } from "#core/link.ts";
import { fetchRandomLink, linkQuery } from "#web/links.ts";
import { Player } from "#web/player.tsx";
import { relativeDay } from "#web/relative-day.ts";

export const Route = createFileRoute("/link/$linkId")({
  params: {
    // IDs start at 1, so the API answers that link 0 does not exist.
    parse: ({ linkId }) => ({ linkId: Number(linkId) || 0 }),
    stringify: ({ linkId }) => ({ linkId: String(linkId) }),
  },
  component: LinkPage,
});

function LinkPage() {
  const { linkId } = Route.useParams();
  const link = useQuery(linkQuery(linkId));

  return (
    <div className="mt-4 space-y-4">
      <RandomButton linkId={linkId} />
      {link.data ? (
        <LinkDetails link={link.data} readAt={link.dataUpdatedAt} />
      ) : link.isError ? (
        <p role="alert">{link.error.message}</p>
      ) : (
        <output>Loading the link…</output>
      )}
    </div>
  );
}

function RandomButton({ linkId }: { linkId: number }) {
  const navigate = useNavigate();
  const random = useMutation({
    mutationFn: (exceptId: number, { client }) => fetchRandomLink(client, exceptId),
  });
  // The button stays on screen from link to link, so a result can belong to an earlier link.
  const isForThisLink = random.variables === linkId;

  function showRandomLink() {
    if (random.isPending) return;

    random.mutate(linkId, {
      onSuccess: (link) =>
        link ? navigate({ to: "/link/$linkId", params: { linkId: link.id } }) : navigate({ to: "/" }),
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        // A disabled button would lose the keyboard focus.
        aria-disabled={random.isPending}
        className="min-h-11 cursor-pointer rounded-md bg-teal-800 px-5 font-semibold text-white hover:bg-teal-900 aria-disabled:opacity-60"
        onClick={showRandomLink}
      >
        Random
      </button>
      {random.isPending && <output>Finding another link…</output>}
      {isForThisLink && random.isError && <p role="alert">{random.error.message}</p>}
      {isForThisLink && random.data?.id === linkId && <output>This is your only link.</output>}
    </div>
  );
}

const viewCount = (views: number) => (views === 0 ? "No views" : views === 1 ? "1 view" : `${views} views`);

function LinkDetails({ link, readAt }: { link: Link; readAt: number }) {
  const title = link.title || "Untitled link";

  return (
    <article className="space-y-4">
      <Player key={link.url} title={title} url={link.url} startTime={link.startTime} />
      <h2 className="text-xl font-bold wrap-anywhere">{title}</h2>
      <div className="flex flex-wrap gap-x-4 text-sm text-neutral-600 dark:text-neutral-400">
        <p>{viewCount(link.views)}</p>
        <p>
          {link.lastAccessed === null
            ? "Never accessed before"
            : `Last accessed ${relativeDay(link.lastAccessed, new Date(readAt))}`}
        </p>
      </div>
      {link.keywords.length > 0 && (
        <ul aria-label="Keywords" className="flex flex-wrap gap-2 text-sm">
          {link.keywords.map((keyword) => (
            <li key={keyword} className="rounded-full bg-neutral-200 px-3 py-1 wrap-anywhere dark:bg-neutral-800">
              {keyword}
            </li>
          ))}
        </ul>
      )}
      <div className="prose max-w-none wrap-anywhere prose-neutral dark:prose-invert">
        <Markdown>{link.notes}</Markdown>
      </div>
    </article>
  );
}
