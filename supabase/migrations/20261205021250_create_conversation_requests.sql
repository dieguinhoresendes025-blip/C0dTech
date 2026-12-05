/*
# Create conversation_requests table

1. New Tables
- `conversation_requests`
  - `id` (uuid, primary key)
  - `name` (text, not null) — nome de quem pede a conversa
  - `email` (text, not null) — e-mail de contato
  - `whatsapp` (text, nullable) — telefone/WhatsApp informado
  - `company` (text, nullable) — nome do negócio
  - `message` (text, not null) — o que a pessoa contou sobre o negócio
  - `status` (text, not null, default 'novo') — acompanhamento do pedido
  - `created_at` (timestamp)

2. Security
- Enable RLS on `conversation_requests`.
- Grant INSERT and SELECT to `anon` and `authenticated`: any visitor of the
  public landing page can send a request (INSERT), and the confirmation view
  reads back the saved request (SELECT). No update/delete for visitors.
- Policies scoped `TO anon, authenticated` because the site has no sign-in.

3. Notes
- Single-tenant, no auth: the form is public by design.
- No destructive operations; safe to re-run (IF NOT EXISTS / DROP POLICY IF EXISTS).
*/

CREATE TABLE IF NOT EXISTS conversation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  whatsapp text,
  company text,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'novo',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE conversation_requests ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT ON conversation_requests TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can submit conversation request" ON conversation_requests;
CREATE POLICY "Anyone can submit conversation request"
ON conversation_requests FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can read conversation requests" ON conversation_requests;
CREATE POLICY "Anyone can read conversation requests"
ON conversation_requests FOR SELECT
TO anon, authenticated
USING (true);