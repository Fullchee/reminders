/** Keep in step with the bindings, vars and secrets in wrangler.jsonc. */
export type Env = {
  DB: D1Database;
  ACCESS_TEAM_DOMAIN: string;
  ACCESS_AUD: string;
  /** A secret, so it is missing until someone sets it. */
  OWNER_EMAIL?: string;
};
