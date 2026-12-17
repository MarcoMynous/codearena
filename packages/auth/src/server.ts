import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { magicLink, organization } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { db } from "@codearena/db";
import * as schema from "@codearena/db";
import { sendMagicLinkEmail } from "./mailer";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    "http://localhost:3000",
    "https://codearena-lac-mu.vercel.app",
    "https://codearena-ugochukwus-projects-e5d1e277.vercel.app",
  ],
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
      organization: schema.organization,
      member: schema.member,
      invitation: schema.invitation,
    },
  }),
  user: {
    additionalFields: {
      handle: {
        type: "string",
        required: false,
      },
      avatarAccent: {
        type: "string",
        required: false,
        defaultValue: "orange",
      },
      primaryLanguage: {
        type: "string",
        required: false,
        defaultValue: "python",
      },
      skillTier: {
        type: "string",
        required: false,
        defaultValue: "intermediate",
      },
      primaryGoal: {
        type: "string",
        required: false,
        defaultValue: "compete",
      },
      onboardingCompleted: {
        type: "boolean",
        required: false,
        defaultValue: false,
      },
      countryCode: {
        type: "string",
        required: false,
      },
      planTier: {
        type: "string",
        required: false,
        defaultValue: "FREE",
      },
    },
  },
  plugins: [
    magicLink({
      expiresIn: 600,
      sendMagicLink: async ({ email, url }) => {
        await sendMagicLinkEmail({ email, url });
      },
    }),
    organization(),
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
