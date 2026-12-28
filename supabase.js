import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://kiaeuqwdktwmdzvkmkdz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_YngN8yIYIjew45Y1mNgahw_L0VCLEW6';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// HELPERS PÚBLICOS
// ==========================================

export function buildEmergencyUrl(profileOrId) {
  const profile = typeof profileOrId === 'object' ? profileOrId : null;
  const id = typeof profileOrId === 'string' ? profileOrId : profile?.id;
  const token = profile?.public_token;
  if (token) return location.origin + '/emergencia.html?t=' + token;
  if (id) return location.origin + '/emergencia.html?id=' + id;
  return null;
}

export function publicProfileUrl(profileOrId) {
  return buildEmergencyUrl(profileOrId);
}

export function publicDisplayName(profile) {
  const child = profile?.data?.child || {};
  const full = (child.name || profile?.child_name || 'Criança').trim();
  if (child.showFullNameOnPublic === true) return full;
  const parts = full.split(/\s+/).filter(function (p) {
    return !['de','da','do','dos','das','e'].includes(p.toLowerCase());
  });
  if (parts.length <= 1) return full;
  return parts[0] + ' ' + parts[parts.length - 1][0].toUpperCase() + '.';
}

export function publicInitials(profile) {
  const child = profile?.data?.child || {};
  const full = (child.name || profile?.child_name || '?').trim();
  const parts = full.split(/\s+/).filter(function (p) {
    return !['de','da','do','dos','das','e'].includes(p.toLowerCase());
  });
  if (parts.length === 0) return '?';
  const first = parts[0][0].toUpperCase();
  const last = parts.length > 1 ? parts[parts.length - 1][0].toUpperCase() : '';
  return first + last;
}

// ==========================================
// PERFIS
// ==========================================

export async function saveProfile(config) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuário não autenticado. Faça login novamente.');

  const { data, error } = await supabase
    .from('profiles')
    .insert([{
      child_name: config.child?.name || 'Sem nome',
      data: config,
      user_id: user.id
    }])
    .select()
    .single();
  if (error) throw error;

  const { error: errG } = await supabase
    .from('profile_guardians')
    .insert([{ profile_id: data.id, user_id: user.id, role: 'Responsável' }]);

  if (errG && errG.code !== '23505') throw errG;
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

export async function loadProfileByToken(token) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('public_token', token)
    .single();
  if (error) throw error;
  return data;
}

// Ficha pública: prefere ?t= e só aceita ?id= legado quando o perfil nunca foi rotacionado
export async function loadPublicProfile(id, token) {
  if (token) {
    try { return await loadProfileByToken(token); } catch (e) { /* cai no legado */ }
  }
  if (id) {
    try {
      const p = await loadProfile(id);
      if (p && p.public_token === id) return p;
    } catch (e) { }
  }
  return null;
}

export async function pauseProfile(id, paused) {
  const { error } = await supabase
    .from('profiles')
    .update({ active: !paused })
    .eq('id', id);
  if (error) throw error;
}

export async function regeneratePublicToken(id) {
  const newToken = crypto.randomUUID();
  const { error } = await supabase
    .from('profiles')
    .update({ public_token: newToken })
    .eq('id', id);
  if (error) throw error;
  return newToken;
}

export async function listProfiles() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  const { data: guardians, error: err1 } = await supabase
    .from('profile_guardians')
    .select('profile_id')
    .eq('user_id', user.id);
  if (err1) throw err1;

  const ids = [...new Set((guardians || []).map(g => g.profile_id))];
  if (!ids.length) return [];

  const { data, error } = await supabase
    .from('profiles')
    .select('id, public_token, active, child_name, is_lost, created_at, data')
    .in('id', ids)
    .order('created_at', { ascending: false })
    .order('child_name', { ascending: true });
  if (error) throw error;

  // alertas ativos (para expiração/renovação no painel)
  const { data: reports } = await supabase
    .from('lost_reports')
    .select('profile_id, expires_at, created_at, city, last_seen_location')
    .in('profile_id', ids)
    .is('resolved_at', null);

  const byProfile = {};
  (reports || []).forEach(r => { byProfile[r.profile_id] = r; });

  return (data || [])
    .map(p => ({ ...p, lost_report: byProfile[p.id] || null }))
    .sort((a, b) => {
      const ta = new Date(a.created_at).getTime();
      const tb = new Date(b.created_at).getTime();
      if (tb !== ta) return tb - ta;
      const na = (a.child_name || '').localeCompare((b.child_name || ''), 'pt-BR', { sensitivity: 'base' });
      if (na !== 0) return na;
      return String(a.id).localeCompare(String(b.id));
    });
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

export async function deleteProfile(id) {
  const { error } = await supabase
    .from('profiles')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// ==========================================
// CRIANÇA PERDIDA / SEGURA
// ==========================================

export async function markAsLost(profileId, location, city) {
  const { error: err1 } = await supabase
    .from('profiles')
    .update({ is_lost: true })
    .eq('id', profileId);
  if (err1) throw err1;

  await supabase
    .from('lost_reports')
    .update({ resolved_at: new Date().toISOString() })
    .eq('profile_id', profileId)
    .is('resolved_at', null);

  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

  const { error: err2 } = await supabase
    .from('lost_reports')
    .insert([{
      profile_id: profileId,
      last_seen_location: location || null,
      city: city || null,
      expires_at: expiresAt
    }]);
  if (err2) throw err2;
}

export async function renewLostReport(profileId) {
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
  const { error } = await supabase
    .from('lost_reports')
    .update({ expires_at: expiresAt })
    .eq('profile_id', profileId)
    .is('resolved_at', null);
  if (error) throw error;
  return expiresAt;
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
  const nowIso = new Date().toISOString();
  const { data, error } = await supabase
    .from('lost_reports')
    .select('*, profile:profiles(id, public_token, child_name, data)')
    .is('resolved_at', null)
    .gt('expires_at', nowIso)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function listFoundChildren() {
  const { data, error } = await supabase
    .from('lost_reports')
    .select('*, profile:profiles(id, public_token, child_name, data)')
    .not('resolved_at', 'is', null)
    .order('resolved_at', { ascending: false })
    .limit(10);
  if (error) throw error;
  return data || [];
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

// ==========================================
// RESPONSÁVEIS / CONVITES
// ==========================================

export async function listGuardians(profileId) {
  const { data, error } = await supabase.rpc('get_profile_guardians', {
    p_profile_id: profileId
  });
  if (error) throw error;
  return data || [];
}

export async function createInvite(profileId, role) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Não autenticado');

  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const code = 'ZELO-' + Array.from({ length: 8 }, function () {
    return alphabet[Math.floor(Math.random() * alphabet.length)];
  }).join('');

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const { data, error } = await supabase
    .from('profile_invites')
    .insert([{
      profile_id: profileId,
      code: code,
      role: role || 'Responsável',
      created_by: user.id,
      expires_at: expiresAt.toISOString()
    }])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function redeemInvite(code) {
  const { data, error } = await supabase.rpc('redeem_invite', { p_code: code });
  if (error) throw error;
  return data;
}

export async function removeGuardian(profileId, userId) {
  const { error } = await supabase
    .from('profile_guardians')
    .delete()
    .eq('profile_id', profileId)
    .eq('user_id', userId);
  if (error) throw error;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}