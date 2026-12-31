import { remoteKeySet } from "#worker/access.ts";
import type { KeySetFor } from "#worker/access.ts";

/** What the Worker needs from outside itself, so that tests can replace it. */
export type Services = {
  keySetFor: KeySetFor;
  fetch: (url: URL, init: RequestInit) => Promise<Response>;
  now: () => Date;
};

export const liveServices: Services = {
  keySetFor: remoteKeySet,
  // Workers reject a call to the global fetch as a method of another object.
  fetch: (url, init) => fetch(url, init),
  now: () => new Date(),
};
