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

// Marcar a criança como perdida (cria um alerta e muda o status)
export async function markAsLost(profileId, location) {
  // 1. Muda o status no perfil
  const { error: err1 } = await supabase
    .from('profiles')
    .update({ is_lost: true })
    .eq('id', profileId);
  if (err1) throw err1;

  // 2. Cria o alerta (dura 48 horas)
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

// Marcar a criança como encontrada
export async function markAsFound(profileId) {
  // 1. Muda o status no perfil
  const { error: err1 } = await supabase
    .from('profiles')
    .update({ is_lost: false })
    .eq('id', profileId);
  if (err1) throw err1;

  // 2. Encerra o alerta ativo (marca a data de resolução)
  const { error: err2 } = await supabase
    .from('lost_reports')
    .update({ resolved_at: new Date().toISOString() })
    .eq('profile_id', profileId)
    .is('resolved_at', null); // Pega apenas o alerta que ainda não foi resolvido
  if (err2) throw err2;
}

// Listar todas as crianças perdidas (para a página pública)
export async function listLostChildren() {
  const { data, error } = await supabase
    .from('lost_reports')
    .select(`
      id, last_seen_location, created_at, expires_at,
      profile:profiles (id, child_name, data)
    `)
    .is('resolved_at', null)
    .gt('expires_at', new Date().toISOString())
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data;
}