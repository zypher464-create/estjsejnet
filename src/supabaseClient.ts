import { createClient } from "@supabase/supabase-js";

// ==========================================
// REPLACE WITH YOUR SUPABASE CREDENTIALS HERE
// ==========================================
const SUPABASE_URL = "https://owctfxtysnswokmklhok.supabase.co/rest/v1/";

const SUPABASE_PUBLIC_KEY = "sb_publishable_oYGIrOrQvqjsb-GoqrYHnA_hbLUKDAE";
// ==========================================

// Create and export the single Supabase client instance
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY);
