const USER_STORAGE_KEY = 'tv_user_profile_v1';
const GSI_SCRIPT_ID = 'google-identity-services-script';

export function getSavedUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && (parsed.email || parsed.name) ? parsed : null;
  } catch {
    return null;
  }
}

export function saveUserProfile(user) {
  try {
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify({
      ...user,
      updatedAt: new Date().toISOString()
    }));
  } catch {
    // Storage quota or private mode ignored
  }
  return user;
}

export function clearUserProfile() {
  try {
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignore
  }
  try {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.disableAutoSelect();
    }
  } catch {
    // Ignore
  }
}

export function decodeGoogleJwt(credential) {
  if (!credential || typeof credential !== 'string') return null;
  const parts = credential.split('.');
  if (parts.length !== 3) return null;
  try {
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    const jsonStr = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    const payload = JSON.parse(jsonStr);
    if (!payload?.email || !payload?.sub) return null;
    return {
      id: payload.sub,
      email: payload.email,
      emailVerified: Boolean(payload.email_verified),
      name: payload.name || payload.email.split('@')[0],
      picture: payload.picture || '',
      provider: 'google',
      phone: '',
      city: '',
      role: 'Builder',
      bio: '',
      createdAt: new Date().toISOString()
    };
  } catch {
    return null;
  }
}

export function loadGoogleIdentityScript() {
  return new Promise((resolve) => {
    if (window.google?.accounts?.id) {
      resolve(true);
      return;
    }
    const existing = document.getElementById(GSI_SCRIPT_ID);
    if (existing) {
      existing.addEventListener('load', () => resolve(Boolean(window.google?.accounts?.id)), { once: true });
      existing.addEventListener('error', () => resolve(false), { once: true });
      return;
    }
    const script = document.createElement('script');
    script.id = GSI_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve(Boolean(window.google?.accounts?.id));
    script.onerror = () => resolve(false);
    document.head.appendChild(script);
  });
}

export function createLocalProfile({ name, email, phone = '', role = 'Maker / Engineer' }) {
  const cleanName = String(name || '').trim();
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanName || !cleanEmail) return null;
  return {
    id: `local-${Date.now()}`,
    email: cleanEmail,
    emailVerified: false,
    name: cleanName,
    picture: '',
    provider: 'local',
    phone: String(phone || '').trim(),
    city: '',
    role,
    bio: '',
    createdAt: new Date().toISOString()
  };
}

export function getInitials(name = 'U') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('') || 'U';
}
