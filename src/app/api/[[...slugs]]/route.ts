import { auth } from '@/lib/auth';
import { Elysia, t } from 'elysia'
import { WebhookRoutes } from './routes/webhooks';
import { ExpensesRoutes } from './routes/expenses';
import { UserRoutes } from './routes/user';
import { SubscriptionRoutes } from './routes/subscription';
import { rateLimit } from 'elysia-rate-limit'
import { ContactRoutes } from './routes/contact';


const app = new Elysia({ prefix: '/api/v1' })
    .use(WebhookRoutes)
    .mount(auth.handler)
    // .use(rateLimit({ duration: 1000 * 60, max: 200 })) // 60 requests per minute
    .use(ExpensesRoutes)
    .use(UserRoutes)
    .use(SubscriptionRoutes)
    .use(ContactRoutes)

export const GET = app.fetch
export const POST = app.fetch
export const PATCH = app.fetch
export const DELETE = app.fetch
export const PUT = app.fetch