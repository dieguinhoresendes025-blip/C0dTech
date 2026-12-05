/*
# Require sign-in to submit conversation requests

1. Security changes
- Drop the "Anyone can submit conversation request" INSERT policy (anon +
  authenticated with any owner) and replace it with an authenticated-only
  policy: only signed-in users can submit, and the row owner must match
  their session (auth.uid()).
- The user_id column keeps its DEFAULT auth.uid(), so the frontend insert
  can omit it and the owner is filled from the session.
- SELECT policy is unchanged: users read only their own requests.
- Grants unchanged; anon keeps its grant but has no policy, so RLS blocks
  anonymous inserts.

2. Notes
- No destructive operations; idempotent via DROP POLICY IF EXISTS.
*/

DROP POLICY IF EXISTS "Anyone can submit conversation request" ON conversation_requests;

CREATE POLICY "Authenticated can submit conversation request"
ON conversation_requests FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());