import { useMutation, useQuery } from '@tanstack/react-query';
import { fetcher } from '.';
import { ISubscriptionProps } from '@/types/billing.type';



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