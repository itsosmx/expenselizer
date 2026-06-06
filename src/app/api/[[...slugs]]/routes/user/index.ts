import { auth } from '@/lib/auth';
import { dodoPaymentsClient } from '@/lib/dodopayments';
import { prisma } from '@/lib/prisma';
import { Elysia, t } from 'elysia';

export const UserRoutes = new Elysia({ prefix: "/user" })
  .macro({
    auth: {
      async resolve({ status, request: { headers } }) {
        const session = await auth.api.getSession({ headers });
        if (!session?.user) return status(401);
        return {
          user: session.user,
          session: session.session,
          userId: session.user.id
        }
      }
    }
  })
  .get("/connections", async (context) => {
    try {
      const userId = context.userId;
      const connections = await prisma.connection.findMany({
        where: { userId },
      });
      return connections || [];
    } catch (error) {
      console.error("Error fetching user connections:", error);
      return context.status(500);
    }
  }, {
    auth: true
  })
  .delete("/connections/:connectionId", async (context) => {
    try {
      const userId = context.userId;
      const { connectionId } = context.params;

      const deleted = await prisma.connection.deleteMany({
        where: { id: connectionId, userId },
      });

      if (!deleted.count) {
        return context.status(404);
      }

      return { success: true };
    } catch (error) {
      console.error("Error deleting user connection:", error);
      return context.status(500);
    }
  }, {
    auth: true,
    params: t.Object({
      connectionId: t.String(),
    })
  })
  .get("/profile", async (context) => {
    try {
      const userId = context.userId;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          currency: true,
          locale: true,
          token: true,
          telegramChatId: true,
          telegramFirstName: true,
          telegramLastName: true,
          telegramUsername: true,
          onboardingStep: true,
          onboardingCompleted: true,
          createdAt: true,
          updatedAt: true
        }
      });

      if (!user) {
        return context.status(404);
      }

      return user;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      return context.status(500);
    }
  }, {
    auth: true
  })
  .patch("/profile", async (context) => {
    try {
      const userId = context.userId;
      const { name, currency, locale } = context.body;

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          name,
          currency,
          locale
        },
        select: {
          id: true,
          name: true,
          email: true,
          currency: true,
          locale: true,
          token: true,
          onboardingStep: true,
          onboardingCompleted: true,
          updatedAt: true
        }
      });

      return updatedUser;
    } catch (error) {
      console.error("Error updating user profile:", error);
      return context.status(500);
    }
  }, {
    auth: true,
    body: t.Object({
      name: t.Optional(t.String({ minLength: 1, maxLength: 100 })),
      currency: t.Optional(t.String({ minLength: 3, maxLength: 3 })),
      locale: t.Optional(t.String({ minLength: 2, maxLength: 5 }))
    })
  })
  .patch("/onboarding", async (context) => {
    try {
      const userId = context.userId;
      const { onboardingStep, onboardingCompleted } = context.body;

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(onboardingStep !== undefined ? { onboardingStep } : {}),
          ...(onboardingCompleted !== undefined ? { onboardingCompleted } : {}),
        },
        select: {
          id: true,
          onboardingStep: true,
          onboardingCompleted: true,
          updatedAt: true
        }
      });

      return updatedUser;
    } catch (error) {
      console.error("Error updating onboarding progress:", error);
      return context.status(500);
    }
  }, {
    auth: true,
    body: t.Object({
      onboardingStep: t.Optional(t.Number({ minimum: 1, maximum: 3 })),
      onboardingCompleted: t.Optional(t.Boolean())
    })
  })

  .delete("/account", async (context) => {
    try {
      const userId = context.userId;
      const paymentCustomerId = context.user.paymentCustomerId;
      // Delete user and all related data (cascading deletes via Prisma schema)
      
      if (paymentCustomerId) {
        const subscriptions = await dodoPaymentsClient.subscriptions.list({
          customer_id: paymentCustomerId
        });
        if (subscriptions.items.length) {
          for (const subscription of subscriptions.items) {
            await dodoPaymentsClient.subscriptions.update(subscription.subscription_id, {
              status: "cancelled",
              cancel_at_next_billing_date: true,
            });
          }
        }
      }

      await prisma.user.delete({
        where: { id: userId }
      });

      // Sign out the user after deletion
      return { success: true, message: "Account deleted successfully" };
    } catch (error) {
      console.error("Error deleting user account:", error);
      return context.status(500);
    }
  }, {
    auth: true
  });
