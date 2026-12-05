/*
# Link conversation requests to signed-in users

1. Modified Tables
- `conversation_requests`
  - `user_id` (uuid, nullable, default auth.uid(), references auth.users)
    — owner of the request when the visitor is signed in; null for guests.

2. Security changes
- Drop the old "Anyone can read conversation requests" SELECT policy so
  visitors can no longer read other people's leads.
- New SELECT policy: authenticated users can read only their own requests.
- New INSERT policy: anyone can still submit a request; signed-in users
  cannot forge another user's user_id (checked with IS NOT DISTINCT FROM,
  which also lets anonymous guests insert rows with a null user_id).
- Grants unchanged (SELECT/INSERT for anon + authenticated already exist).

3. Notes
- No destructive operations; idempotent via IF NOT EXISTS / DROP POLICY IF EXISTS.
*/

ALTER TABLE conversation_requests
  ADD COLUMN IF NOT EXISTS user_id uuid DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE;

DROP POLICY IF EXISTS "Anyone can read conversation requests" ON conversation_requests;

DROP POLICY IF EXISTS "Users can read own conversation requests" ON conversation_requests;
CREATE POLICY "Users can read own conversation requests"
ON conversation_requests FOR SELECT
TO authenticated
USING (user_id = auth.uid());

DROP POLICY IF EXISTS "Anyone can submit conversation request" ON conversation_requests;
CREATE POLICY "Anyone can submit conversation request"
ON conversation_requests FOR INSERT
TO anon, authenticated
WITH CHECK (user_id IS NOT DISTINCT FROM auth.uid());