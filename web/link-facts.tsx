import { Link as RouterLink } from "@tanstack/react-router";
import type { Link } from "#core/link.ts";
import { relativeDay } from "#web/relative-day.ts";

const viewCount = (views: number) => (views === 0 ? "No views" : views === 1 ? "1 view" : `${views} views`);

/** Shows what the owner needs to recognize a link, below its title. */
export function LinkFacts({ link, readAt }: { link: Link; readAt: number }) {
  return (
    <>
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
            <li key={keyword} className="min-w-0">
              <RouterLink
                to="/search"
                search={{ q: keyword }}
                className="block rounded-full bg-neutral-200 px-3 py-1 wrap-anywhere hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700"
              >
                {keyword}
              </RouterLink>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
