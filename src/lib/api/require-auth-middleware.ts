import { Context } from "elysia";
import { auth } from "../auth";

export const requireAuthMiddleware = {
  auth: {
    async resolve({ status, request: { headers } }: any) {
      const session = await auth.api.getSession({ headers });
      if (!session?.user) return status(401);
      return {
        user: session.user,
        session: session.session,
        userId: session.user.id
      }
    }
  }
}