import { useMutation } from '@tanstack/react-query';
import { authClient } from '@/lib/auth-client';

export interface IUserProfile {
  id: string;
  name: string;
  email: string;
  currency: string | null;
  token: string | null;
  telegramChatId: string | null;
  telegramFirstName: string | null;
  telegramLastName: string | null;
  telegramUsername: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface IUpdateProfilePayload {
  name?: string;
  currency?: string;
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
