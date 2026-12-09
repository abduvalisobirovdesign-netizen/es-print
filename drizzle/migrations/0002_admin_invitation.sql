CREATE TABLE public.role_invitations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL UNIQUE, role public.app_role NOT NULL DEFAULT 'admin', used_at timestamptz);
GRANT ALL ON public.role_invitations TO service_role;
ALTER TABLE public.role_invitations ENABLE ROW LEVEL SECURITY;
INSERT INTO public.role_invitations(email,role) VALUES ('abduvalisobirovfoto@gmail.com','admin');