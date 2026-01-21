import { auth } from '@/lib/auth';
import { Elysia, t } from 'elysia'
import { WebhookRoutes } from './routes/webhooks';
import { ExpensesRoutes } from './routes/expenses';
import { UserRoutes } from './routes/user';
import { SubscriptionRoutes } from './routes/subscription';
import nodemailer from "nodemailer";
import { rateLimit } from 'elysia-rate-limit'

const app = new Elysia({ prefix: '/api/v1' })
    .use(WebhookRoutes)
    .mount(auth.handler)
    .use(rateLimit({ duration: 1000 * 60, max: 200 })) // 60 requests per minute
    .use(ExpensesRoutes)
    .use(UserRoutes)
    .use(SubscriptionRoutes)
    .use(rateLimit({ duration: 1000 * 60, max: 2 })) // 2 requests per minute for unauthenticated routes
    .post("/contact", async (ctx) => {
        try {
            const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_TO } = process.env;
            const transporter = nodemailer.createTransport({
                host: SMTP_HOST,
                port: parseInt(SMTP_PORT!),
                secure: parseInt(SMTP_PORT!) === 465, // true for 465, false for other ports
                auth: {
                    user: SMTP_USER,
                    pass: SMTP_PASS,
                },
            });
            const { name, email, subject, message } = ctx.body;

            const mailOptions = {
                from: `"${name}" <${email}>`,
                to: SMTP_TO,
                subject: `Contact Form: ${subject}`,
                text: message,
                html: `<p>${message}</p><br/><p>From: ${name} (${email})</p>`,
            };

            await transporter.sendMail(mailOptions);

            return ctx.status(200, { message: "Contact form submitted successfully." });

        } catch (error) {
            console.error("Error sending contact form email:", error);
            return ctx.status(500);
        }
    }, {
        body: t.Object({
            name: t.String(),
            email: t.String(),
            subject: t.String(),
            message: t.String()
        })
    })

export const GET = app.fetch
export const POST = app.fetch
export const PATCH = app.fetch
export const DELETE = app.fetch
export const PUT = app.fetch