import { z } from "zod";

export const ZCreateExpenseSchema = z.object({
  amount: z.number().positive({ message: "Amount must be greater than 0" }),
  description: z.string().optional(),
  categoryId: z.string().optional(),
  type: z.enum(["expense", "income"]),
  createdAt: z.date().optional(),
});

export type ICreateExpenseProps = z.infer<typeof ZCreateExpenseSchema>;

export const ZExpenseResponse = z.object({
  success: z.boolean(),
  data: z
    .object({
      id: z.string(),
      amount: z.number(),
      description: z.string().optional(),
      categoryId: z.string().optional(),
      type: z.enum(["expense", "income"]),
      createdAt: z.string().optional(),
    })
    .optional(),
  error: z.string().optional(),
});

export type IExpenseResponse = z.infer<typeof ZExpenseResponse>;

export const ZUpdateExpenseSchema = z.object({
  amount: z.number().positive({ message: "Amount must be greater than 0" }).optional(),
  description: z.string().optional(),
  categoryId: z.string().nullable().optional(),
  type: z.enum(["expense", "income"]).optional(),
  createdAt: z.date().optional(),
});

export type IUpdateExpenseProps = z.infer<typeof ZUpdateExpenseSchema>;
