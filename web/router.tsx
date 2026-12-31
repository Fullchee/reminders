import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import type { RouterHistory } from "@tanstack/react-router";
import { ApiError } from "#web/api.ts";
import { routeTree } from "#web/route-tree.gen.ts";

const MAX_RETRIES = 3;

// A 4xx answer stays the same however often the page asks.
const shouldRetry = (failures: number, error: Error) =>
  failures < MAX_RETRIES && !(error instanceof ApiError && error.status < 500);

export function createAppRouter(options: { history?: RouterHistory } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: shouldRetry } } });

  return createRouter({
    ...options,
    routeTree,
    Wrap: ({ children }) => <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
