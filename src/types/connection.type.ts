import z from "zod";

export const ZConnectionProps = z.object({
  id: z.string(),
  provider: z.string(),
  providerId: z.string(),
  providerUsername: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  userId: z.string()
})

export type IConnectionProps = z.infer<typeof ZConnectionProps>;