CREATE TABLE public.research_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  topic text NOT NULL,
  status text NOT NULL DEFAULT 'searching',
  error text,
  sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_notes jsonb,
  report_md text,
  critic jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT research_reports_status_check CHECK (status IN ('searching','reading','writing','reviewing','completed','failed')),
  CONSTRAINT research_reports_topic_length CHECK (char_length(topic) BETWEEN 3 AND 300)
);

CREATE INDEX research_reports_user_created_idx ON public.research_reports (user_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.research_reports TO authenticated;
GRANT ALL ON public.research_reports TO service_role;

ALTER TABLE public.research_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own reports" ON public.research_reports
  FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Users create own reports" ON public.research_reports
  FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users update own reports" ON public.research_reports
  FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Users delete own reports" ON public.research_reports
  FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER research_reports_set_updated_at
  BEFORE UPDATE ON public.research_reports
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();