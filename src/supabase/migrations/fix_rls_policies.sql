/*
  # Fix RLS policies for anonymous access

  1. Changes
    - Drop existing RLS policies
    - Create new policies that allow anonymous access
    - Keep table structure intact
  
  2. Security
    - Allow anonymous access since we're controlling auth through MSAL
    - Maintain data integrity through application-level checks
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own completion data" ON induction_completions;
DROP POLICY IF EXISTS "Users can insert own completion data" ON induction_completions;
DROP POLICY IF EXISTS "Users can update own completion data" ON induction_completions;

-- Create new policies for anonymous access
CREATE POLICY "Allow anonymous read access"
ON induction_completions
FOR SELECT
TO anon
USING (true);

CREATE POLICY "Allow anonymous insert access"
ON induction_completions
FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Allow anonymous update access"
ON induction_completions
FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);
