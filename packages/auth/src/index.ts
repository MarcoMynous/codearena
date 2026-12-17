/**
 * Better Auth (Passwordless Magic Link + Organization plugins) + Nodemailer transport.
 * Wired in Phase 1.2 alongside PostgreSQL migrations.
 */
export const AUTH_CONFIG_META = {
  strategy: "passwordless-magic-link",
  provider: "better-auth",
} as const;
