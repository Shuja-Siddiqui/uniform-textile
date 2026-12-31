-- Store the generated custom-ribbon SVG address so admin can see the badge design.

ALTER TABLE public.custom_military_ribbon
    ADD COLUMN IF NOT EXISTS svg_url TEXT;

ALTER TABLE public.custom_user_form
    ADD COLUMN IF NOT EXISTS svg_urls JSONB NOT NULL DEFAULT '[]'::jsonb;

NOTIFY pgrst, 'reload schema';
