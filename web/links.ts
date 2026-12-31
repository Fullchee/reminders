import { queryOptions } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { linkSchema, randomLinkSchema } from "#core/link.ts";
import { getJson } from "#web/api.ts";

export const linkQuery = (id: number) =>
  queryOptions({
    queryKey: ["link", id],
    queryFn: () => getJson(`/api/links/${id}`, linkSchema),
    // A random link is already in the cache when its page opens.
    staleTime: 60_000,
  });

/** Returns null when there are no links, and the excepted link only when there is no other one. */
export async function fetchRandomLink(client: QueryClient, exceptId?: number) {
  const query = exceptId === undefined ? "" : `?except=${exceptId}`;
  const { link } = await getJson(`/api/links/random${query}`, randomLinkSchema);

  if (link) client.setQueryData(linkQuery(link.id).queryKey, link);

  return link;
}
