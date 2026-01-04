import { auth } from '@/lib/auth';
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
          token: true,
          telegramChatId: true,
          telegramFirstName: true,
          telegramLastName: true,
          telegramUsername: true,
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
      const { name, currency } = context.body;

      const updatedUser = await prisma.user.update({
        where: { id: userId },
        data: {
          ...(name && { name }),
          ...(currency && { currency })
        },
        select: {
          id: true,
          name: true,
          email: true,
          currency: true,
          token: true,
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
      currency: t.Optional(t.String({ minLength: 3, maxLength: 3 }))
    })
  })

  .delete("/account", async (context) => {
    try {
      const userId = context.userId;

      // Delete user and all related data (cascading deletes via Prisma schema)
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
