export interface ISubscriptionProps {
  subscription_id: string
  recurring_pre_tax_amount: number
  tax_inclusive: boolean
  currency: string
  status: SubscriptionStatus
  created_at: string
  product_id: string
  quantity: number
  trial_period_days: number
  subscription_period_interval: string
  payment_frequency_interval: string
  subscription_period_count: number
  payment_frequency_count: number
  next_billing_date: string
  previous_billing_date: string
  tax_id: any
  metadata: Record<string, any>
  discount_id: any
  discount_cycles_remaining: any
  cancelled_at: any
  cancel_at_next_billing_date: boolean
  on_demand: boolean
  payment_method_id: string
}

export enum SubscriptionStatus {
  Active = "active",
  Cancelled = "cancelled",
  OnHold = "on_hold",
  Pending = "pending",
  Failed = "failed",
  Expired = "expired"
}