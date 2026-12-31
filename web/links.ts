import { mutationOptions, queryOptions } from "@tanstack/react-query";
import type { QueryClient } from "@tanstack/react-query";
import { keywordsSchema, linkSchema, linksSchema, randomLinkSchema } from "#core/link.ts";
import type { Link, LinkUpdate } from "#core/link.ts";
import { getJson, sendDelete, sendJson } from "#web/api.ts";

/** What the owner fills in. The URL is null only for an imported link that never had one. */
export type LinkFields = Omit<LinkUpdate, "flag">;

export const linkTitle = (link: Link) => link.title || "Untitled link";

export const linkQuery = (id: number) =>
  queryOptions({
    queryKey: ["link", id],
    queryFn: () => getJson(`/api/links/${id}`, linkSchema),
    // A random link is already in the cache when its page opens.
    staleTime: 60_000,
  });

export const searchQuery = (text: string) =>
  queryOptions({
    queryKey: ["search", text],
    queryFn: () => getJson(`/api/links?${new URLSearchParams({ q: text })}`, linksSchema),
  });

export const keywordsQuery = queryOptions({
  queryKey: ["keywords"],
  queryFn: () => getJson("/api/keywords", keywordsSchema),
});

/** Returns null when there are no links, and the excepted link only when there is no other one. */
export async function fetchRandomLink(client: QueryClient, exceptId?: number) {
  const query = exceptId === undefined ? "" : `?except=${exceptId}`;
  const { link } = await getJson(`/api/links/random${query}`, randomLinkSchema);

  if (link) client.setQueryData(linkQuery(link.id).queryKey, link);

  return link;
}

export class UrlExistsError extends Error {
  override name = "UrlExistsError";
  readonly link: Link;

  constructor(link: Link) {
    super("You already have a link with this URL.");
    this.link = link;
  }
}

export const addLinkMutation = mutationOptions({
  mutationFn: async (newLink: LinkFields, { client }) => {
    const response = await sendJson("POST", "/api/links", newLink);
    const link = linkSchema.parse(await response.json());

    client.setQueryData(linkQuery(link.id).queryKey, link);

    // The API answers 200 with the existing link, and saves nothing, when the URL is not new.
    if (response.status !== 201) throw new UrlExistsError(link);

    return link;
  },
});

export const updateLinkMutation = (id: number) =>
  mutationOptions({
    // The API replaces the whole link, so each update must start from the result of the one before it.
    scope: { id: `link-${id}` },
    mutationFn: async (changes: Partial<LinkUpdate>, { client }) => {
      const query = linkQuery(id);
      const saved = await client.ensureQueryData(query);
      const response = await sendJson("PUT", `/api/links/${id}`, { ...saved, ...changes });
      const link = linkSchema.parse(await response.json());

      // A read that started before the save could put the old link back.
      await client.cancelQueries({ queryKey: query.queryKey });
      client.setQueryData(query.queryKey, link);

      return link;
    },
  });

export const deleteLink = (id: number) => sendDelete(`/api/links/${id}`);
