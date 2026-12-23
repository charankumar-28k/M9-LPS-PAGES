/**
 * Shared Supabase authentication & authoritative role/profile helpers
 * used across Customer, Events, Products, Admin, and Operations apps.
 */

export async function fetchUserProfileAndRoles(supabase, userId) {
  if (!supabase || !userId) {
    return { profile: null, roles: [], error: 'Supabase client or userId missing' };
  }

  const [{ data: profile, error: profErr }, { data: roleRows, error: roleErr }] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, customer_code, full_name, email, phone, city, avatar_url, employee_id, region, branch, availability_status, member_since')
      .eq('id', userId)
      .maybeSingle(),
    supabase
      .from('user_roles')
      .select('role, is_active')
      .eq('user_id', userId)
      .eq('is_active', true),
  ]);

  if (profErr || roleErr) {
    return {
      profile: profile || null,
      roles: [],
      error: (profErr || roleErr)?.message || 'Failed to load authorization records',
    };
  }

  return {
    profile: profile || null,
    roles: (roleRows || []).map((r) => r.role),
    error: null,
  };
}

export function mapAuthErrorMessage(error, fallback = 'Authentication failed. Please try again.') {
  const msg = String(error?.message || error || '').trim();
  if (!msg) return fallback;
  if (/invalid login credentials/i.test(msg)) return 'Invalid email or password.';
  if (/email not confirmed/i.test(msg)) return 'Please verify your email address before signing in.';
  if (/user already registered/i.test(msg)) return 'An account with this email already exists.';
  if (/password.*at least/i.test(msg)) return 'Password does not meet minimum security requirements.';
  return msg;
}
