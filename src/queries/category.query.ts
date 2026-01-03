import { useQuery } from "@tanstack/react-query";

interface Category {
  id: string;
  name: string;
}

interface CategoriesResponse {
  success: boolean;
  data?: Category[];
  error?: string;
}

export function useCategories() {
  return useQuery<CategoriesResponse>({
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
