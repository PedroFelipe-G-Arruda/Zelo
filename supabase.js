import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://kiaeuqwdktwmdzvkmkdz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_YngN8yIYIjew45Y1mNgahw_L0VCLEW6';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function saveProfile(config) {
  const { data, error } = await supabase
    .from('profiles')
    .insert([{ child_name: config.child?.name || 'Sem nome', data: config }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function loadProfile(id) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function listProfiles() {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, child_name, created_at')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function deleteProfile(id) {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

export async function updateProfile(id, config) {
  const { data, error } = await supabase
    .from('profiles')
    .update({ 
      child_name: config.child?.name || 'Sem nome', 
      data: config 
    })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}