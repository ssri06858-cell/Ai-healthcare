import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// We use a placeholder URL and key if none are provided to prevent the SDK from throwing 
// an error during initialization. This allows the app to load even if the user hasn't 
// configured their Supabase secrets yet.
const finalUrl = supabaseUrl || 'https://placeholder-project.supabase.co';
const finalKey = supabaseAnonKey || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJyoleI6ImFub24ifQ.placeholder';

export const supabase = createClient(finalUrl, finalKey);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
