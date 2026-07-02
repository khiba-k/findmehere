export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled' | 'inactive';

export interface PaymentDetails {
  paystackCustomerCode: string;
  paystackSubscriptionCode: string;
  paystackEmailToken: string;
  subscriptionStatus: SubscriptionStatus;
  nextPaymentDate: string;
  gracePeriodEndsAt?: string;
  cardLast4: string;
  cardBrand: string;
  cardExpMonth: string;
  cardExpYear: string;
}
