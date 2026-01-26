import { z } from "zod";
import { VALID_BRANDS } from "../shared/brands.ts";

export const Insight = z.object({
  id: z.number().int().min(0),
  brand: z.number().int().min(0).refine((val) => VALID_BRANDS.includes(val), {
    message: "Invalid brand number",
  }),
  createdAt: z.date(),
  text: z.string().min(1, "Insight text is required").max(
    1000,
    "Insight cannot exceed 1000 characters",
  ),
});

export type Insight = z.infer<typeof Insight>;
