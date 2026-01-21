import { useMutation } from "@tanstack/react-query";
import { fetcher } from ".";

export function useContactMutation() {
  return useMutation({
    mutationFn: async (data: { name: string; email: string; subject: string; message: string }) => {
      return fetcher("/api/v1/contact", {
        method: "POST",
        body: JSON.stringify(data),
      });
    }
  })
}