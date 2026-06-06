import { createAuthClient } from "better-auth/react"
import { inferAdditionalFields } from "better-auth/client/plugins";
import { nextCookies } from "better-auth/next-js"
import { dodopaymentsClient } from "@dodopayments/better-auth";

export const authClient = createAuthClient({
  basePath: "/api/v1/auth",
  plugins: [
    dodopaymentsClient(),
    inferAdditionalFields({
      user: {
        telegramChatId: { type: "string", required: false },
        telegramFirstName: { type: "string", required: false },
        telegramLastName: { type: "string", required: false },
        telegramUsername: { type: "string", required: false },
        paymentSubscriptionId: { type: "string", required: false },
        paymentStatus: { type: "string", required: false },
        paymentId: { type: "string", required: false },
        paymentCustomerId: { type: "string", required: false },
        paymentProductId: { type: "string", required: false },
        token: {
          type: "string", required: false
        },
        currency: { type: "string", required: false },
        locale: { type: "string", required: false },
        onboardingStep: { type: "number", required: false },
        onboardingCompleted: { type: "boolean", required: false }
      }
    }),
    nextCookies()
  ]
})

export const { signIn, signUp, useSession, signOut } = authClient