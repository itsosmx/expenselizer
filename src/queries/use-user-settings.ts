import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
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

// Fetch user profile
export const useUserProfile = () => {
  return useQuery<IUserProfile>({
    queryKey: ['user', 'profile'],
    queryFn: async () => {
      const response = await fetch('/api/user/profile', {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch user profile');
      }
      
      return response.json();
    },
  });
};

// Update user profile mutation
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: IUpdateProfilePayload) => {
      const response = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify(data),
      });
      
      if (!response.ok) {
        throw new Error('Failed to update profile');
      }
      
      return response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch user profile
      queryClient.invalidateQueries({ queryKey: ['user', 'profile'] });
    },
  });
};

// Delete account mutation
export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/user/account', {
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
