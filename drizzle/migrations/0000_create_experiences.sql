CREATE TABLE public.experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  username text NOT NULL,
  experience text NOT NULL,
  eligible boolean NOT NULL DEFAULT false,
  pass_variant text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX experiences_created_at_idx ON public.experiences (created_at DESC);
GRANT ALL ON public.experiences TO service_role;
ALTER TABLE public.experiences ENABLE ROW LEVEL SECURITY;