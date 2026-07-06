import { Elysia, status, t } from 'elysia';
import { auth } from '@/lib/auth';
import { dodoPaymentsClient } from '@/lib/dodopayments';
import { prisma } from '@/lib/prisma';
import { SubscriptionStatus } from '@/types/billing.type';
import { PricingPlans } from '@/lib/pricing';
import { addYears } from 'date-fns';

export const SubscriptionRoutes = new Elysia({ prefix: "/subscription" })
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
  .get("/", async ({ user }) => {
    try {

      if (user.isAdmin) {
        return {
          data: {
            status: SubscriptionStatus.Active,
            product_id: PricingPlans.find(plan => plan.id === "pro")?.prices.month.productId,
            paymentSubscriptionId: "admin-subscription",
            cancel_at_next_billing_date: false,
            current_period_end: addYears(new Date(), 1).toISOString(), // 1 year from now
            cancelled_at: null,
            created_at: new Date().toISOString(),
            next_billing_date: addYears(new Date(), 1).toISOString(), // 1 year from now
            previous_billing_date: new Date().toISOString(),
          }
        }
      }

      if (!user.paymentCustomerId || !user.paymentSubscriptionId) {
        return { data: null }
      };

      const subscriptions = await dodoPaymentsClient.subscriptions.retrieve(user.paymentSubscriptionId)


      return { data: subscriptions };
    } catch (error) {
      console.error("Error fetching subscription info:", error);
      return { message: "Error fetching subscription info" };
    }
  }, { auth: true })
  .get("/products", async (context) => {
    try {
      const currency = context.query?.currency || "USD";

      const products = PricingPlans.map((plan) => plan.prices);
      let prices: Record<string, number> = {};

      for (const product of products) {
        for (const period in product) {
          const productId = product[period as keyof typeof product];
          const price = await dodoPaymentsClient.checkoutSessions.preview({
            product_cart: [{ product_id: productId.productId, quantity: 1 }],
            billing_currency: currency as any,
            billing_address: {
              country: "US"
            }
          })
          prices[productId.productId] = price.total_price;
        }
      }

      return { data: prices };

    } catch (error) {
      console.error("Error fetching products:", error);
      return { message: "Error fetching products" };
    }
  })
  .post("/checkout/session", async ({ body, user }) => {
    try {
      const { productId } = body;
      let customer_id = user.paymentCustomerId;

      const isCustomerExist = await dodoPaymentsClient.customers.list({
        email: user.email
      });

      if (customer_id && !isCustomerExist.items.length) {
        customer_id = null;
      }

      if (customer_id && isCustomerExist.items.length && customer_id !== isCustomerExist.items[0].customer_id) {
        customer_id = isCustomerExist.items[0].customer_id;
        await prisma.user.update({ where: { id: user.id }, data: { paymentCustomerId: customer_id } });
      }

      if (!customer_id) {
        let customer;
        const customers = await dodoPaymentsClient.customers.list({
          email: user.email
        });

        if (customers.items.length) {
          customer = customers.items[0];
        } else {
          customer = await dodoPaymentsClient.customers.create({
            email: user.email,
            name: user.name,
          });
        };
        customer_id = customer.customer_id;
        await prisma.user.update({ where: { id: user.id }, data: { paymentCustomerId: customer_id } });
      }

      const subscriptions = await dodoPaymentsClient.subscriptions.list({
        customer_id,
        status: "active"
      });

      if (subscriptions.items.length && !user.onboardingCompleted) {
        await prisma.user.update({ where: { id: user.id }, data: { onboardingCompleted: true } });
        return { completed: true, message: "Onboarding completed. You already have an active subscription." };
      }


      const checkoutSession = await dodoPaymentsClient.checkoutSessions.create({
        product_cart: [{ product_id: productId, quantity: 1 }],
        customer: { customer_id },
        discount_codes: [
          process.env.DISCOUNT_CODE!
        ],
        return_url: `${process.env.BASE_URL}/dashboard/billing/return`,
      });

      return { url: checkoutSession.checkout_url };

    } catch (error) {
      console.error("Error creating checkout session:", error);
      return status(500, "Error creating checkout session.");
    }
  }, {
    auth: true,
    body: t.Object({
      productId: t.String()
    })
  })
  .post("/cancel", async ({ user, status }) => {
    try {
      const subscriptionId = user.paymentSubscriptionId;
      if (!subscriptionId) {
        return status(400, "No active subscription to cancel.");
      }

      if ([SubscriptionStatus.Cancelled, SubscriptionStatus.Expired, SubscriptionStatus.Failed].includes(user.paymentStatus as SubscriptionStatus)) {
        return status(400, "Cannot cancel a non-active subscription.");
      }

      await dodoPaymentsClient.subscriptions.update(subscriptionId, {
        cancel_at_next_billing_date: true,

      })

      return { message: "Subscription cancellation initiated. Your subscription will remain active until the end of the current billing period." };
    } catch (error) {
      console.error("Error cancelling subscription:", error);
      return status(500, "Error cancelling subscription.");
    }
  }, { auth: true })
  .post("/reactivate", async ({ user, status }) => {
    try {
      const subscriptionId = user.paymentSubscriptionId;
      if (!subscriptionId) {
        return status(400, "No subscription to reactivate.");
      }

      if ([SubscriptionStatus.Pending, SubscriptionStatus.OnHold, SubscriptionStatus.Expired, SubscriptionStatus.Cancelled].includes(user.paymentStatus as SubscriptionStatus)) {
        return status(400, "Subscription is already active.");
      }

      await dodoPaymentsClient.subscriptions.update(subscriptionId, {
        cancel_at_next_billing_date: false,
      })

      return { message: "Subscription reactivation initiated. Your subscription will remain active until the end of the current billing period." };
    } catch (error) {
      console.error("Error reactivating subscription:", error);
      return status(500, "Error reactivating subscription.");
    }
  }, { auth: true })
  .post("/change-plan", async ({ user, status, body }) => {
    try {
      const subscriptionId = user.paymentSubscriptionId;
      if (!subscriptionId) {
        return status(400, "No subscription to change plan.");
      }

      if ([SubscriptionStatus.Pending, SubscriptionStatus.OnHold, SubscriptionStatus.Expired, SubscriptionStatus.Cancelled].includes(user.paymentStatus as SubscriptionStatus)) {
        return status(400, "Cannot change plan for a non-active subscription.");
      }

      await dodoPaymentsClient.subscriptions.changePlan(subscriptionId, {
        product_id: body.productId,
        proration_billing_mode: "difference_immediately",
        quantity: 1,
      })

      return { message: "Subscription plan change initiated." };
    } catch (error) {
      console.error("Error reactivating subscription:", error);
      return status(500, "Error changing subscription plan.");
    }
  }, { auth: true, body: t.Object({ productId: t.String() }) });