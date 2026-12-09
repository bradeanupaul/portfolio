-- LeadRadar core schema (prefix lr_). Apply only on the dedicated LeadRadar Supabase project.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------------------------------------------------------------------------
-- Admins (reference; phase-1 auth is app cookie + env)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lr_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  display_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- Businesses (leads)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lr_businesses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  industry text,
  city text,
  county text,
  phone text,
  email text,
  website text,
  crm_status text NOT NULL DEFAULT 'nou',
  source text,
  tags text[] NOT NULL DEFAULT '{}',
  score smallint NOT NULL DEFAULT 0 CHECK (score >= 0 AND score <= 100),
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lr_businesses_crm_status_idx ON public.lr_businesses (crm_status);
CREATE INDEX IF NOT EXISTS lr_businesses_industry_idx ON public.lr_businesses (industry);
CREATE INDEX IF NOT EXISTS lr_businesses_updated_at_idx ON public.lr_businesses (updated_at DESC);

-- ---------------------------------------------------------------------------
-- CRM activities
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lr_crm_activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.lr_businesses (id) ON DELETE CASCADE,
  activity_type text NOT NULL,
  summary text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lr_crm_activities_business_id_idx
  ON public.lr_crm_activities (business_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- Notes
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lr_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id uuid NOT NULL REFERENCES public.lr_businesses (id) ON DELETE CASCADE,
  body text NOT NULL,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lr_notes_business_id_idx ON public.lr_notes (business_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- Background jobs
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lr_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job_type text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  error_message text,
  scheduled_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lr_jobs_status_scheduled_idx
  ON public.lr_jobs (status, scheduled_at NULLS LAST);

-- ---------------------------------------------------------------------------
-- Workers registry
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lr_workers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  worker_key text NOT NULL UNIQUE,
  display_name text NOT NULL,
  role text NOT NULL DEFAULT 'scraper',
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_run_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- App settings (key-value)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.lr_app_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------------
-- updated_at trigger for businesses
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.lr_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS lr_businesses_set_updated_at ON public.lr_businesses;
CREATE TRIGGER lr_businesses_set_updated_at
  BEFORE UPDATE ON public.lr_businesses
  FOR EACH ROW
  EXECUTE FUNCTION public.lr_set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security — deny direct client access; use service role from API
-- ---------------------------------------------------------------------------
ALTER TABLE public.lr_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lr_businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lr_crm_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lr_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lr_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lr_workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lr_app_settings ENABLE ROW LEVEL SECURITY;

-- No permissive policies for anon/authenticated roles in phase 1.