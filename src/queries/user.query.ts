import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authClient } from '@/lib/auth-client';
import { fetcher } from '.';
import { IConnectionProps } from '@/types/connection.type';

export interface IUserProfile {
  id: string;
  name: string;
  email: string;
  currency: string | null;
  locale: string | null;
  token: string | null;
  telegramChatId: string | null;
  telegramFirstName: string | null;
  telegramLastName: string | null;
  telegramUsername: string | null;
  onboardingStep: number;
  onboardingCompleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUpdateProfilePayload {
  name?: string;
  currency?: string;
  locale?: string;
}

export interface IUpdateOnboardingPayload {
  onboardingStep?: number;
  onboardingCompleted?: boolean;
}

// Delete account mutation
export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/v1/user/account', {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete account');
      }

      return response.json();
    },
    onSuccess: async () => {
      // Sign out after account deletion
      await authClient.signOut();
      // Redirect to home page
      globalThis.location.href = '/';
    },
  });
};


export function useUserConnections() {
  return useQuery({
    queryKey: ['user-connections'],
    refetchInterval: 3000, // Refetch every 3 seconds to keep connections updated
    queryFn: async (): Promise<{ id: string; provider: string; providerId: string; providerUsername: string | null; createdAt: string; updatedAt: string }[]> => {
      const response = await fetcher('/api/v1/user/connections', {
        method: 'GET',
      });
      return response as IConnectionProps[]
    }
  })
}

export function useDeleteConnection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (connectionId: string) => {
      return fetcher(`/api/v1/user/connections/${connectionId}`, {
        method: 'DELETE',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-connections'] });
    },
  });
}

export function useUpdateUserProfile() {
  return useMutation({
    mutationFn: async (payload: IUpdateProfilePayload): Promise<IUserProfile> => {
      const response = await fetcher('/api/v1/user/profile', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      return response as IUserProfile;
    }
  });
}

export function useUpdateOnboarding() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: IUpdateOnboardingPayload): Promise<IUserProfile> => {
      const response = await fetcher('/api/v1/user/onboarding', {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      return response as IUserProfile;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
    },
  });
}
