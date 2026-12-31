import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import type { Link } from "#core/link.ts";
import { Button } from "#web/button.tsx";
import { LinkActions } from "#web/link-actions.tsx";
import { LinkForm } from "#web/link-form.tsx";
import { fetchRandomLink, linkQuery, linkTitle, updateLinkMutation } from "#web/links.ts";
import { Notes } from "#web/notes.tsx";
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
        // The key gives each link its own form, so unsaved text can't move to another link.
        <div key={linkId} className="grid gap-8 lg:grid-cols-2">
          <LinkDetails link={link.data} readAt={link.dataUpdatedAt} />
          <EditForm link={link.data} />
        </div>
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
      <Button color="main" isPending={random.isPending} onClick={showRandomLink}>
        Random
      </Button>
      {random.isPending && <output>Finding another link…</output>}
      {isForThisLink && random.isError && <p role="alert">{random.error.message}</p>}
      {isForThisLink && random.data?.id === linkId && <output>This is your only link.</output>}
    </div>
  );
}

function EditForm({ link }: { link: Link }) {
  return (
    <LinkForm
      label="Edit this link"
      saved={{ ...link, url: link.url ?? "", startTime: String(link.startTime) }}
      isUrlRequired={link.url !== null}
      mutation={updateLinkMutation(link.id)}
    />
  );
}

const viewCount = (views: number) => (views === 0 ? "No views" : views === 1 ? "1 view" : `${views} views`);

function LinkDetails({ link, readAt }: { link: Link; readAt: number }) {
  const title = linkTitle(link);

  return (
    <article className="min-w-0 space-y-4">
      <Player key={link.url} title={title} url={link.url} startTime={link.startTime} />
      <h2 className="text-xl font-bold wrap-anywhere">{title}</h2>
      <div className="flex flex-wrap gap-x-4 text-sm text-neutral-600 dark:text-neutral-400">
        {link.flag && <p>Flagged</p>}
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
      <Notes markdown={link.notes} />
      <LinkActions link={link} />
    </article>
  );
}
