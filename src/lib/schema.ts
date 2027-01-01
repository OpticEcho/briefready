import { z } from "zod";

export const CATEGORIES = ["deliverables", "features", "content", "deadline", "definition_of_done", "other"] as const;

export const BriefItemSchema = z.object({
  id: z.string(),
  category: z.enum(CATEGORIES),
  label: z.string(),
  status: z.enum(["confirmed", "unclear", "missing"]),
  exactQuote: z.string().nullable(),
  reason: z.string(),
  question: z.string().optional(),
  options: z.array(z.string()).optional(),
});

export const BriefOutputSchema = z.object({
  items: z.array(BriefItemSchema),
  deliverablesChecklist: z.array(z.string()),
});

export type BriefItem = z.infer<typeof BriefItemSchema>;
export type BriefOutput = z.infer<typeof BriefOutputSchema>;

export const VAGUE = /\b(quickly|quick|asap|soon|urgent|modern|clean|simple|nice|good|better|professional|attractive|some|few|basic|etc)\b/gi;
