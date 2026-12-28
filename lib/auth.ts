import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { db } from "@/lib/db";
import { env } from "@/lib/env";

export const auth = betterAuth({
  baseURL: env.SITE_URL,
  secret: env.BETTER_AUTH_SECRET,
  // Vercel gives every test version its own address. Sign in has to accept those too.
  trustedOrigins: [process.env.VERCEL_URL, process.env.VERCEL_BRANCH_URL].flatMap((host) => (host ? [`https://${host}`] : [])),
  database: prismaAdapter(db, { provider: "postgresql" }),
  // The only account is made with "npm run admin". Nobody can sign up on the site.
  emailAndPassword: { enabled: true, disableSignUp: true, minPasswordLength: 12 },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },
  rateLimit: {
    enabled: true,
    storage: "database",
    customRules: {
      "/sign-in/email": { window: 5 * 60, max: 5 },
      "/change-password": { window: 5 * 60, max: 5 },
    },
  },
});
