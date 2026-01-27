import { useMutation, useQuery } from '@tanstack/react-query';
import { fetcher } from '.';
import { ISubscriptionProps } from '@/types/billing.type';

export function useBillingExchangeRatesQuery() {
  return useQuery({
    queryKey: ["billing-exchange-rates"],
    queryFn: async ({ signal }) => {
      try {
        const response = await fetch("https://latest.currency-api.pages.dev/v1/currencies/usd.json", {
          signal,
        });
        const data = await response.json();
        console.log("Exchange Rates Data:", data);
        const geolocation = await getGeolocation();
        console.log("User Geolocation:", geolocation);
        const rates: Record<string, number> = data.usd;
        return { rates, localCurrency: geolocation.currency };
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
    return { currency: "USD" };
  }
}

export function useCreateCheckoutSession() {
  return useMutation({
    mutationFn: async (productId: string) => {
      const response = await fetcher('/api/v1/subscription/checkout/session', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      return response as { url: string };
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