import { z } from "zod";

export const ZCategorySchema = z.object({
  id: z.string(),
  name: z.string(),
  arabicName: z.string().optional(),
});

export type ICategory = z.infer<typeof ZCategorySchema>;

export const ZCategoryListResponse = z.object({
  success: z.boolean(),
  data: z.array(ZCategorySchema).optional(),
  error: z.string().optional(),
});

export type ICategoryListResponse = z.infer<typeof ZCategoryListResponse>;

export const ZCreateCategorySchema = z.object({
  name: z.string().min(1, "Category name is required").max(50, "Category name is too long"),
});

export type ICreateCategoryProps = z.infer<typeof ZCreateCategorySchema>;

export const ZUpdateCategorySchema = ZCreateCategorySchema;
export type IUpdateCategoryProps = z.infer<typeof ZUpdateCategorySchema>;

export const ZCategoryMutationResponse = z.object({
  success: z.boolean(),
  data: ZCategorySchema.optional(),
  error: z.string().optional(),
});

export type ICategoryMutationResponse = z.infer<typeof ZCategoryMutationResponse>;
