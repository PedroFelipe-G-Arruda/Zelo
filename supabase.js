import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://kiaeuqwdktwmdzvkmkdz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_YngN8yIYIjew45Y1mNgahw_L0VCLEW6';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export async function saveProfile(config) {
  // Pega o usuário logado no momento
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuário não autenticado. Faça login novamente.');

  const { data, error } = await supabase
    .from('profiles')
    .insert([{ 
      child_name: config.child?.name || 'Sem nome', 
      data: config,
      user_id: user.id // <-- Adiciona o ID do usuário logado
    }])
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
    .select('id, child_name, is_lost, created_at')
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

export async function markAsLost(profileId, location) {
  const { error: err1 } = await supabase
    .from('profiles')
    .update({ is_lost: true })
    .eq('id', profileId);
  if (err1) throw err1;

  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 48);

  const { error: err2 } = await supabase
    .from('lost_reports')
    .insert([{ 
      profile_id: profileId, 
      last_seen_location: location,
      expires_at: expiresAt.toISOString()
    }]);
  if (err2) throw err2;
}

export async function markAsFound(profileId) {
  const { error: err1 } = await supabase
    .from('profiles')
    .update({ is_lost: false })
    .eq('id', profileId);
  if (err1) throw err1;

  const { error: err2 } = await supabase
    .from('lost_reports')
    .update({ resolved_at: new Date().toISOString() })
    .eq('profile_id', profileId)
    .is('resolved_at', null);
  if (err2) throw err2;
}

export async function listLostChildren() {
  const { data, error } = await supabase
    .from('lost_reports')
    .select('*, profile:profiles(id, child_name, data)')
    .is('resolved_at', null)
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  
  // Filtra no JS para evitar problemas de fuso horário com o banco
  const agora = new Date();
  return data.filter(r => new Date(r.expires_at) > agora);
}

export async function listFoundChildren() {
  const { data, error } = await supabase
    .from('lost_reports')
    .select('*, profile:profiles(id, child_name, data)')
    .not('resolved_at', 'is', null)
    .order('resolved_at', { ascending: false })
    .limit(10);
  
  if (error) throw error;
  return data;
}

export async function getLostReport(profileId) {
  const { data, error } = await supabase
    .from('lost_reports')
    .select('*')
    .eq('profile_id', profileId)
    .is('resolved_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();
  
  if (error && error.code !== 'PGRST116') throw error;
  return data;
}