import { auth } from '@/lib/auth';
import { Elysia } from 'elysia'
import { WebhookRoutes } from './routes/webhooks';
import { ExpensesRoutes } from './routes/expenses';
import { UserRoutes } from './routes/user';
import { SubscriptionRoutes } from './routes/subscription';

const app = new Elysia({ prefix: '/api/v1' })
    .use(WebhookRoutes)
    .mount(auth.handler)
    .use(ExpensesRoutes)
    .use(UserRoutes)
    .use(SubscriptionRoutes)

export const GET = app.fetch
export const POST = app.fetch
export const PATCH = app.fetch
export const DELETE = app.fetch
export const PUT = app.fetch