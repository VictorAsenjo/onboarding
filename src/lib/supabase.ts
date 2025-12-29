import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false
  }
});

interface InductionCompletion {
  user_email: string;
  score: number;
}

export async function checkInductionCompletion(userEmail: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from('induction_completions')
      .select('completed_at')
      .eq('user_email', userEmail)
      .maybeSingle();

    if (error) {
      console.error('Error checking induction completion:', error);
      return false;
    }

    return !!data;
  } catch (error) {
    console.error('Unexpected error checking induction completion:', error);
    return false;
  }
}

export async function saveInductionCompletion(completion: InductionCompletion): Promise<void> {
  try {
    const { error } = await supabase
      .from('induction_completions')
      .upsert([
        {
          ...completion,
          completed_at: new Date().toISOString()
        }
      ], {
        onConflict: 'user_email'
      });

    if (error) {
      console.error('Error saving induction completion:', error);
      throw error;
    }
  } catch (error) {
    console.error('Unexpected error saving induction completion:', error);
    throw error;
  }
}

export async function getInductionScore(userEmail: string): Promise<number | null> {
  try {
    const { data, error } = await supabase
      .from('induction_completions')
      .select('score')
      .eq('user_email', userEmail)
      .maybeSingle();

    if (error) {
      console.error('Error getting induction score:', error);
      return null;
    }

    return data?.score ?? null;
  } catch (error) {
    console.error('Unexpected error getting induction score:', error);
    return null;
  }
}