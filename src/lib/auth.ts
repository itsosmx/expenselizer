import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
import {
  dodopayments,
  portal,
} from "@dodopayments/better-auth";
import { dodoPaymentsClient } from "./dodopayments";
import { nextCookies } from "better-auth/next-js";
import crypto from "node:crypto";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "mongodb",
  }),
  secret: process.env.BETTER_AUTH_SECRET!,
  trustedOrigins: [process.env.BASE_URL!],
  baseURL: process.env.BASE_URL!,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      enabled: true,
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      prompt: "select_account consent"
    }
  },
  advanced: {
    cookiePrefix: process.env.COOKIE_PREFIX,
    database: {
      generateId: false
    },
  },
  databaseHooks: {
    user: {
      create: {

        before: async (user, context) => {
          const token = crypto.randomBytes(16).toString("hex");
          return {
            data: {
              ...user,
              token: token
            }
          }
        }
      }
    }
  },
  user: {
    additionalFields: {
      telegramChatId: { type: "string", required: false },
      telegramFirstName: { type: "string", required: false },
      telegramLastName: { type: "string", required: false },
      telegramUsername: { type: "string", required: false },
      token: { type: "string", required: false },
      currency: { type: "string", required: false }
    }
  },
  plugins: [
    dodopayments({
      createCustomerOnSignUp: true,
      client: dodoPaymentsClient,
      use: [portal()]
    }),
    nextCookies()
  ]
});