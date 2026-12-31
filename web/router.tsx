import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, defaultParseSearch, defaultStringifySearch } from "@tanstack/react-router";
import type { RouterHistory } from "@tanstack/react-router";
import { ApiError } from "#web/api.ts";
import { routeTree } from "#web/route-tree.gen.ts";

const MAX_RETRIES = 3;

// A 4xx answer stays the same however often the page asks.
const shouldRetry = (failures: number, error: Error) =>
  failures < MAX_RETRIES && !(error instanceof ApiError && error.status < 500);

// The search text `q` is plain text in the address; the default format reads 2020 as a number and writes it as "2020".
function parseSearch(search: string): Record<string, unknown> {
  const q = new URLSearchParams(search).get("q");
  const others = defaultParseSearch(search);

  return q === null ? others : { ...others, q };
}

function stringifySearch({ q, ...others }: Record<string, unknown>) {
  const search = new URLSearchParams(defaultStringifySearch(others));

  if (typeof q === "string") search.set("q", q);

  return search.size === 0 ? "" : `?${search}`;
}

export function createAppRouter(options: { history?: RouterHistory } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: {
      // By default an offline request waits without an error, then runs when the connection returns.
      queries: { networkMode: "always", retry: shouldRetry },
      mutations: { networkMode: "always" },
    },
  });

  return createRouter({
    ...options,
    routeTree,
    parseSearch,
    stringifySearch,
    Wrap: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
