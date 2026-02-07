
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://jggtyjhwbkcdtysqqbxd.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpnZ3R5amh3YmtjZHR5c2dxYnhkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA0NzczMjIsImV4cCI6MjA4NjA1MzMyMn0.-juHvb6uuJPFf8fTdZJbEU0bHvgW8WYe_AbR2S-zFsg';

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('Missing Supabase credentials');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
