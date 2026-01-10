import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ICategoryListResponse, ICategoryMutationResponse, ICreateCategoryProps, IUpdateCategoryProps } from "@/types/category.type";

export function useCategories() {
  return useQuery<ICategoryListResponse>({
    queryKey: ["categories"],
    queryFn: async () => {
      const response = await fetch("/api/v1/expenses/categories");
      if (!response.ok) {
        throw new Error("Failed to fetch categories");
      }
      return response.json();
    },
    staleTime: 1000 * 60 * 10, // 10 minutes
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation<ICategoryMutationResponse, Error, ICreateCategoryProps>({
    mutationFn: async (payload) => {
      const response = await fetch("/api/v1/expenses/categories", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result?.error || "Failed to create category");
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation<ICategoryMutationResponse, Error, string>({
    mutationFn: async (categoryId) => {
      const response = await fetch(`/api/v1/expenses/categories/${categoryId}`, {
        method: "DELETE",
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Failed to delete category");
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation<ICategoryMutationResponse, Error, { id: string; data: IUpdateCategoryProps }>({
    mutationFn: async ({ id, data }) => {
      const response = await fetch(`/api/v1/expenses/categories/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.success) {
        throw new Error(result?.error || "Failed to update category");
      }

      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });
}
