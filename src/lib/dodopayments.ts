import DodoPayments from "dodopayments";

export const dodoPaymentsClient = new DodoPayments({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY!,
  environment: "test_mode"
});