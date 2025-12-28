import { auth } from '@/lib/auth';
import { Context, Elysia, t } from 'elysia'
import { WebhookRoutes } from './routes/webhooks';
import { ExpensesRoutes } from './routes/expenses';
import { UserRoutes } from './routes/user';

const betterAuthView = (context: Context) => {
    console.log(context);
    const BETTER_AUTH_ACCEPT_METHODS = ["POST", "GET"]
    // validate request method
    if (BETTER_AUTH_ACCEPT_METHODS.includes(context.request.method)) {
        return auth.handler(context.request);
    } else {
        return context.status(405)
    }
}

const app = new Elysia({ prefix: '/api' })
    .mount(auth.handler)
    .use(WebhookRoutes)
    .use(ExpensesRoutes)
    .use(UserRoutes)
    .get('/', 'Hello Nextjs')
    .post('/', ({ body }) => body, {
        body: t.Object({
            name: t.String()
        })
    })
// .all("/api/auth/*", betterAuthView)

export const GET = app.fetch
export const POST = app.fetch 