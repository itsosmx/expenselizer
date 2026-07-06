import { useMutation, useQuery } from '@tanstack/react-query';
import { fetcher } from '.';
import { ISubscriptionProps } from '@/types/billing.type';


export function useAdaptivePricingQuery(currency: string = "USD") {
  return useQuery({
    queryKey: ["adaptive-pricing", currency],
    queryFn: async ({ signal }) => {
      try {
        const searchParams = new URLSearchParams({ currency });
        const response = await fetcher<{ data: Record<string, number> }>(`/api/v1/subscription/products?${searchParams.toString()}`, {
          signal,
        });
        return response.data;
      }
      catch (error) {
        console.log("Error fetching adaptive pricing:", error);
        throw error;
      }
    },
  });
}

export function useBillingExchangeRatesQuery() {
  return useQuery({
    queryKey: ["billing-exchange-rates"],
    queryFn: async ({ signal }) => {
      try {
        const response = await fetch("https://latest.currency-api.pages.dev/v1/currencies/usd.json", {
          signal,
        });
        const data = await response.json();
        const geolocation = await getGeolocation();
        const rates: Record<string, number> = data.usd;
        return { rates, localCurrency: geolocation.currency ?? "USD" };
      } catch (error) {
        console.log("Error fetching exchange rates:", error);
        throw error;
      }
    },
  });
}

export async function getGeolocation() {
  try {
    const response = await fetch("https://ipapi.co/json/");

    const data = await response.json();

    return data as { currency: string };
  } catch (error) {
    console.error("Error fetching local currency:", error);
    return { currency: "EGP" };
  }
}

export function useCreateCheckoutSession() {
  return useMutation({
    mutationFn: async (productId: string) => {
      const response = await fetcher('/api/v1/subscription/checkout/session', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      return response as { url: string; completed?: boolean};
    }
  });
}

export function useCurrentSubscription() {
  return useQuery({
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
    queryKey: ['current-subscription'],
    queryFn: async () => {
      const response = await fetcher('/api/v1/subscription');
      return response as { data: ISubscriptionProps | null };
    }
  })
}

export function useCancelSubscription() {
  return useMutation({
    mutationFn: async () => {
      const response = await fetcher('/api/v1/subscription/cancel', {
        method: 'POST',
      });
      return response as { message: string };
    }
  });
}

export function useReactivateSubscription() {
  return useMutation({
    mutationFn: async () => {
      const response = await fetcher('/api/v1/subscription/reactivate', {
        method: 'POST',
      });
      return response as { message: string };
    }
  });
}

export function useChangeSubscriptionPlan() {
  return useMutation({
    mutationFn: async (productId: string) => {
      const response = await fetcher('/api/v1/subscription/change-plan', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      return response as { message: string };
    }
  });
}