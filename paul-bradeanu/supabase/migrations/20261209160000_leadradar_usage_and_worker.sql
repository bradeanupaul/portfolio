-- AI usage ledger + worker heartbeat (applied remotely via Supabase)

CREATE TABLE IF NOT EXISTS public.lr_ai_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  action text NOT NULL,
  model text NOT NULL,
  provider text NOT NULL DEFAULT 'gemini',
  input_tokens integer NOT NULL DEFAULT 0 CHECK (input_tokens >= 0),
  output_tokens integer NOT NULL DEFAULT 0 CHECK (output_tokens >= 0),
  cost_usd numeric(16, 8) NOT NULL DEFAULT 0,
  business_id uuid REFERENCES public.lr_businesses (id) ON DELETE SET NULL,
  job_id uuid REFERENCES public.lr_jobs (id) ON DELETE SET NULL,
  key_slot text,
  note text,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lr_ai_usage_created_at_idx ON public.lr_ai_usage (created_at DESC);
CREATE INDEX IF NOT EXISTS lr_ai_usage_action_idx ON public.lr_ai_usage (action);
CREATE INDEX IF NOT EXISTS lr_ai_usage_model_idx ON public.lr_ai_usage (model);

ALTER TABLE public.lr_ai_usage ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.lr_touch_worker(
  p_secret text,
  p_worker_key text,
  p_display_name text DEFAULT NULL,
  p_role text DEFAULT 'cron'
)
RETURNS public.lr_workers
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.lr_workers;
BEGIN
  PERFORM public.lr_assert_secret(p_secret);

  INSERT INTO public.lr_workers (worker_key, display_name, role, last_run_at, config)
  VALUES (
    p_worker_key,
    COALESCE(NULLIF(p_display_name, ''), p_worker_key),
    COALESCE(NULLIF(p_role, ''), 'cron'),
    now(),
    '{}'::jsonb
  )
  ON CONFLICT (worker_key) DO UPDATE
    SET last_run_at = now(),
        display_name = COALESCE(NULLIF(EXCLUDED.display_name, ''), public.lr_workers.display_name),
        role = COALESCE(NULLIF(EXCLUDED.role, ''), public.lr_workers.role)
  RETURNING * INTO v_row;

  INSERT INTO public.lr_app_settings (key, value, updated_at)
  VALUES (
    'worker_heartbeat',
    jsonb_build_object(
      'worker_key', p_worker_key,
      'last_run_at', now(),
      'role', COALESCE(NULLIF(p_role, ''), 'cron')
    ),
    now()
  )
  ON CONFLICT (key) DO UPDATE
    SET value = EXCLUDED.value,
        updated_at = now();

  RETURN v_row;
END;
$$;

CREATE OR REPLACE FUNCTION public.lr_get_worker_status(p_secret text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_hb jsonb;
  v_workers jsonb;
BEGIN
  PERFORM public.lr_assert_secret(p_secret);

  SELECT value INTO v_hb
  FROM public.lr_app_settings
  WHERE key = 'worker_heartbeat'
  LIMIT 1;

  SELECT coalesce(jsonb_agg(to_jsonb(w) ORDER BY w.last_run_at DESC NULLS LAST), '[]'::jsonb)
  INTO v_workers
  FROM public.lr_workers w;

  RETURN jsonb_build_object(
    'heartbeat', coalesce(v_hb, '{}'::jsonb),
    'workers', coalesce(v_workers, '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.lr_list_ai_usage(
  p_secret text,
  p_from timestamptz DEFAULT NULL,
  p_to timestamptz DEFAULT NULL,
  p_action text DEFAULT NULL,
  p_model text DEFAULT NULL,
  p_limit integer DEFAULT 200
)
RETURNS SETOF public.lr_ai_usage
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM public.lr_assert_secret(p_secret);

  RETURN QUERY
  SELECT u.*
  FROM public.lr_ai_usage u
  WHERE (p_from IS NULL OR u.created_at >= p_from)
    AND (p_to IS NULL OR u.created_at <= p_to)
    AND (p_action IS NULL OR u.action = p_action)
    AND (p_model IS NULL OR u.model = p_model)
  ORDER BY u.created_at DESC
  LIMIT LEAST(GREATEST(coalesce(p_limit, 200), 1), 1000);
END;
$$;

CREATE OR REPLACE FUNCTION public.lr_insert_ai_usage(
  p_secret text,
  p_row jsonb
)
RETURNS public.lr_ai_usage
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.lr_ai_usage;
BEGIN
  PERFORM public.lr_assert_secret(p_secret);

  INSERT INTO public.lr_ai_usage (
    action, model, provider, input_tokens, output_tokens, cost_usd,
    business_id, job_id, key_slot, note, metadata
  )
  VALUES (
    p_row->>'action',
    p_row->>'model',
    coalesce(p_row->>'provider', 'gemini'),
    coalesce((p_row->>'input_tokens')::integer, 0),
    coalesce((p_row->>'output_tokens')::integer, 0),
    coalesce((p_row->>'cost_usd')::numeric, 0),
    NULLIF(p_row->>'business_id', '')::uuid,
    NULLIF(p_row->>'job_id', '')::uuid,
    p_row->>'key_slot',
    p_row->>'note',
    coalesce(p_row->'metadata', '{}'::jsonb)
  )
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.lr_touch_worker(text, text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lr_get_worker_status(text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lr_list_ai_usage(text, timestamptz, timestamptz, text, text, integer) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.lr_insert_ai_usage(text, jsonb) TO anon, authenticated, service_role;
