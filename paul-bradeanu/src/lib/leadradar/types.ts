import { z } from "zod";
import { crmStatusSchema } from "@/lib/leadradar/crm-status";

export const businessSchema = z.object({
  id: z.string().uuid(),
  name: z.string().min(1).max(200),
  industry: z.string().max(80).nullable().optional(),
  city: z.string().max(80).nullable().optional(),
  county: z.string().max(80).nullable().optional(),
  phone: z.string().max(40).nullable().optional(),
  email: z.string().email().max(200).nullable().optional().or(z.literal("")),
  website: z.string().max(300).nullable().optional(),
  crmStatus: crmStatusSchema,
  source: z.string().max(120).nullable().optional(),
  tags: z.array(z.string().max(40)).default([]),
  score: z.number().int().min(0).max(100).default(0),
  metadata: z.record(z.string(), z.unknown()).default({}),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type Business = z.infer<typeof businessSchema>;

export const createBusinessSchema = z.object({
  name: z.string().min(1, "Numele este obligatoriu").max(200),
  industry: z.string().max(80).optional(),
  city: z.string().max(80).optional(),
  county: z.string().max(80).optional(),
  phone: z.string().max(40).optional(),
  email: z.string().email().max(200).optional().or(z.literal("")),
  website: z.string().max(300).optional(),
  crmStatus: crmStatusSchema.optional(),
  source: z.string().max(120).optional(),
  tags: z.array(z.string().max(40)).optional(),
  score: z.number().int().min(0).max(100).optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const updateBusinessSchema = createBusinessSchema.partial().extend({
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type CreateBusinessInput = z.infer<typeof createBusinessSchema>;
export type UpdateBusinessInput = z.infer<typeof updateBusinessSchema>;

export const loginSchema = z.object({
  email: z.string().email("Email invalid"),
  password: z.string().min(1, "Parola este obligatorie"),
});

export type LeadRadarSession = {
  email: string;
  exp: number;
};

export type BusinessesListResponse = {
  ok: true;
  items: Business[];
  total: number;
};

export type BusinessResponse = {
  ok: true;
  item: Business;
};

export type AuthMeResponse = {
  ok: true;
  email: string;
};