import { Insight } from "./insight.ts";
import type { z } from "zod";

export const InsightRequest = Insight.omit({ id: true, createdAt: true });

export type InsightRequest = z.infer<typeof InsightRequest>;
