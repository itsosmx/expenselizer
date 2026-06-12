import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "@/lib/prisma";
import {
  dodopayments,
  portal,
  webhooks
} from "@dodopayments/better-auth";
import { dodoPaymentsClient } from "./dodopayments";
import { nextCookies } from "better-auth/next-js";
import crypto from "node:crypto";
import { initBaseCategoriesForUser } from "@/controllers/expenses.controller";
import { resendClient, sendTemplateEmail } from "./email";
import { sendTiktokConversionEvent } from "@/lib/services/payment.service";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "mongodb",
  }),
  secret: process.env.BETTER_AUTH_SECRET!,
  trustedOrigins: [process.env.BASE_URL!],
  baseURL: process.env.BASE_URL!,
  basePath: "/api/v1/auth",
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
        before: async (user) => {
          const token = crypto.randomBytes(16).toString("hex");
          return {
            data: {
              ...user,
              token: `conn-verification:${token}`,
              onboardingStep: 1,
              onboardingCompleted: false
            }
          }
        },
        after: async (user, context) => {
          try {
            await initBaseCategoriesForUser(user.id);
            await sendTemplateEmail(user.email, "welcome-email")
            try {
              await resendClient.contacts.create({
                email: user.email,
                firstName: user.name,
                segments: [
                  {
                    id: "1fe5ee7a-ae91-48f3-89b7-47a1be024680"
                  }
                ],
                topics: [
                  {
                    id: "a0ad4b78-c15b-4fd8-86d2-a8a1caa53d75",
                    subscription: "opt_in"
                  }
                ]
              })
            } catch (error) {
              console.error("Error adding contact to Resend:", error);
            }
          } catch (error) {
            console.error("Error in user creation hook:", error);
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
      paymentSubscriptionId: { type: "string", required: false },
      paymentStatus: { type: "string", required: false },
      paymentId: { type: "string", required: false },
      paymentCustomerId: { type: "string", required: false },
      paymentProductId: { type: "string", required: false },
      currency: { type: "string", required: false },
      locale: { type: "string", required: false },
      isAdmin: { type: "boolean", required: false, default: false },
      onboardingStep: { type: "number", required: false, default: 1 },
      onboardingCompleted: { type: "boolean", required: false, default: false }
    }
  },
  plugins: [
    dodopayments({
      createCustomerOnSignUp: true,
      client: dodoPaymentsClient,
      use: [portal(), webhooks({
        webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_SECRET!,
        async onPayload(payload) {
          switch (payload.type) {
            case "payment.succeeded": {
              const payment = payload.data;
              const updatedUser = await prisma.user.update({
                where: { email: payment.customer.email },
                data: {
                  paymentSubscriptionId: payment.subscription_id,
                  paymentId: payment.payment_id,
                  paymentStatus: payment.status,
                  paymentProductId: payment.product_cart?.[0].product_id,
                  onboardingCompleted: true
                }
              });

              try {
                await sendTiktokConversionEvent(
                  updatedUser.id,
                  payment.total_amount / 100,
                  payment.currency,
                  payment.customer.email
                );
              } catch (error) {
                console.error("Error sending TikTok conversion event:", error);
              }
              break;
            }
            case "subscription.updated": {
              const subscription = payload.data;
              await prisma.user.updateMany({
                where: { paymentCustomerId: subscription.customer.customer_id },
                data: {
                  paymentStatus: subscription.status,
                  paymentProductId: subscription.product_id
                }
              });
              break;
            }
            default:
              break;
          }
        },
      })]
    }),
    nextCookies()
  ]
});