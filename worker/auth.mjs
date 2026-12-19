const SESSION_COOKIE = '__Host-desi_session';
const CSRF_COOKIE = '__Host-desi_csrf';
const OAUTH_STATE_COOKIE = '__Host-desi_oauth_state';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 12;
const PBKDF2_ITERATIONS = 100000;

function maskEmail(email) {
  if (typeof email !== 'string') return '';
  const trimmed = email.trim();
  const at = trimmed.indexOf('@');
  if (at <= 0) return '';
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  if (!domain) return '';
  const visible = [...local].slice(0, local.length > 2 ? 2 : 1).join('');
  return `${visible}***@${domain}`;
}

function maskPhone(phone) {
  if (typeof phone !== 'string') return '';
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 4) return '';
  const prefix = phone.startsWith('+') ? '+' + digits.slice(0, Math.max(1, digits.length - 10)) : '';
  return `${prefix}••••••${digits.slice(-4)}`;
}

function safeReturnTo(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) return '';
  if (/^\/login(?:[/?#]|$)/.test(trimmed)) return '';
  return trimmed.slice(0, 512);
}

function normalizeEmail(value) {
  if (typeof value !== 'string') return null;
  const clean = value.trim().toLowerCase();
  if (!clean || clean.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return null;
  return clean;
}

function normalizePhone(value) {
  if (typeof value !== 'string') return null;
  const compact = value.trim().replace(/[\s().-]/g, '');
  if (!compact) return null;
  if (/^\+[1-9]\d{7,14}$/.test(compact)) return compact;
  if (/^\d{10}$/.test(compact)) return '+1' + compact;
  return null;
}

function parseCookies(request) {
  const header = request.headers.get('Cookie');
  const map = new Map();
  if (!header) return map;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      map.set(key, decodeURIComponent(val));
    } catch {
      map.set(key, val);
    }
  }
  return map;
}

function randomHex(byteCount) {
  const buf = crypto.getRandomValues(new Uint8Array(byteCount));
  return Array.from(buf, b => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(value) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// TODO(security): Upgrade to Argon2id when Cloudflare Workers runtime supports native Argon2.
async function hashPassword(password, saltHex = randomHex(16)) {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const saltBytes = Uint8Array.from(saltHex.match(/.{2}/g), h => parseInt(h, 16));
  const derived = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: saltBytes, iterations: PBKDF2_ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    256,
  );
  const hashHex = Array.from(new Uint8Array(derived), b => b.toString(16).padStart(2, '0')).join('');
  return { saltHex, hashHex };
}

async function verifyPassword(password, saltHex, expectedHashHex) {
  if (!saltHex || !expectedHashHex) return false;
  const { hashHex } = await hashPassword(password, saltHex);
  return constantTimeEqual(hashHex, expectedHashHex);
}

function cookieString(name, value, { maxAge, httpOnly = true } = {}) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    'Path=/',
    'SameSite=Lax',
    'Secure',
  ];
  if (httpOnly) parts.push('HttpOnly');
  if (typeof maxAge === 'number') parts.push(`Max-Age=${maxAge}`);
  return parts.join('; ');
}

function googleOAuthConfigured(env) {
  return Boolean(
    typeof env.GOOGLE_CLIENT_ID === 'string' && env.GOOGLE_CLIENT_ID.trim()
    && typeof env.GOOGLE_CLIENT_SECRET === 'string' && env.GOOGLE_CLIENT_SECRET.trim(),
  );
}

async function resolveAuthSession(request, env) {
  const platformUserId = request.headers.get('oai-authenticated-user-id');
  const platformEmail = request.headers.get('oai-authenticated-user-email')?.trim().toLowerCase() ?? '';
  if (platformUserId) {
    let name = null;
    if (env.DB) {
      try {
        const profile = await env.DB.prepare('SELECT display_name FROM note_profiles WHERE user_id = ?')
          .bind(platformUserId).first();
        name = profile?.display_name ?? null;
      } catch { name = null; }
    }
    return {
      signedIn: true,
      userId: platformUserId,
      name,
      maskedEmail: maskEmail(platformEmail) || null,
      maskedPhone: null,
      editor: Boolean(platformEmail && env.DESI_EDITOR_EMAIL && platformEmail === env.DESI_EDITOR_EMAIL),
      cookieSession: false,
      csrfToken: null,
    };
  }

  if (!env.DB) {
    return { signedIn: false, userId: null, name: null, maskedEmail: null, maskedPhone: null, editor: false, cookieSession: false, csrfToken: null };
  }

  const cookies = parseCookies(request);
  const rawToken = cookies.get(SESSION_COOKIE);
  if (!rawToken || !/^[a-f0-9]{64}$/.test(rawToken)) {
    return { signedIn: false, userId: null, name: null, maskedEmail: null, maskedPhone: null, editor: false, cookieSession: false, csrfToken: null };
  }

  try {
    const tokenHash = await sha256Hex(rawToken);
    const row = await env.DB.prepare(`SELECT s.id, s.user_id, s.csrf_token, s.expires_at,
        u.display_name, u.email, u.phone, u.google_sub
      FROM auth_sessions s
      JOIN auth_users u ON u.id = s.user_id
      WHERE s.id = ?`).bind(tokenHash).first();
    if (!row || row.expires_at <= Date.now()) {
      if (row) await env.DB.prepare('DELETE FROM auth_sessions WHERE id = ?').bind(tokenHash).run();
      return { signedIn: false, userId: null, name: null, maskedEmail: null, maskedPhone: null, editor: false, cookieSession: false, csrfToken: null };
    }
    const editor = Boolean(row.google_sub && row.email && env.DESI_EDITOR_EMAIL && row.email === env.DESI_EDITOR_EMAIL);
    return {
      signedIn: true,
      userId: row.user_id,
      name: row.display_name,
      maskedEmail: maskEmail(row.email) || null,
      maskedPhone: maskPhone(row.phone) || null,
      editor,
      cookieSession: true,
      csrfToken: row.csrf_token,
      sessionHash: tokenHash,
    };
  } catch {
    return { signedIn: false, userId: null, name: null, maskedEmail: null, maskedPhone: null, editor: false, cookieSession: false, csrfToken: null };
  }
}

async function isEditorRequest(request, env) {
  const session = await resolveAuthSession(request, env);
  return session.editor;
}

async function checkRateLimit(db, bucket) {
  const now = Date.now();
  const row = await db.prepare('SELECT attempts, reset_at FROM auth_rate_limits WHERE bucket = ?').bind(bucket).first();
  if (!row || row.reset_at <= now) {
    await db.prepare('INSERT OR REPLACE INTO auth_rate_limits (bucket, attempts, reset_at) VALUES (?, 1, ?)')
      .bind(bucket, now + RATE_WINDOW_MS).run();
    return true;
  }
  if (row.attempts >= RATE_LIMIT_MAX) return false;
  await db.prepare('UPDATE auth_rate_limits SET attempts = attempts + 1 WHERE bucket = ?').bind(bucket).run();
  return true;
}

async function createSessionForUser(db, userId) {
  const rawToken = randomHex(32);
  const tokenHash = await sha256Hex(rawToken);
  const csrfToken = randomHex(32);
  const now = Date.now();
  await db.prepare('INSERT INTO auth_sessions (id, user_id, csrf_token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(tokenHash, userId, csrfToken, now + SESSION_TTL_MS, now).run();
  return { rawToken, csrfToken };
}

function sameOriginAuthPost(request, url) {
  const origin = request.headers.get('Origin');
  return request.headers.get('Sec-Fetch-Site') !== 'cross-site'
    && origin === url.origin
    && isJsonRequest(request);
}

function validPreAuthCsrf(request) {
  const cookies = parseCookies(request);
  const cookieToken = cookies.get(CSRF_COOKIE);
  if (!cookieToken) return true;
  const headerToken = request.headers.get('X-CSRF-Token');
  return Boolean(headerToken && constantTimeEqual(cookieToken, headerToken));
}

async function handleSessionGet(request, env) {
  const session = await resolveAuthSession(request, env);
  const cookies = parseCookies(request);
  const csrf = session.csrfToken ?? cookies.get(CSRF_COOKIE) ?? randomHex(32);
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  if (!cookies.has(CSRF_COOKIE) || session.csrfToken) {
    headers.append('Set-Cookie', cookieString(CSRF_COOKIE, csrf, { maxAge: 86400, httpOnly: false }));
  }
  return new Response(JSON.stringify({
    signedIn: session.signedIn,
    name: session.name,
    maskedEmail: session.maskedEmail,
    maskedPhone: session.maskedPhone,
    editor: session.editor,
    googleConfigured: googleOAuthConfigured(env),
    csrfToken: csrf,
  }), { status: 200, headers });
}

async function handleSignup(request, url, env) {
  if (!sameOriginAuthPost(request, url) || !validPreAuthCsrf(request)) {
    return json({ error: 'Invalid request origin or security token.' }, 403);
  }
  if (!env.DB) return json({ error: 'Account storage is unavailable in preview mode without a database binding.' }, 503);

  const clientIp = request.headers.get('CF-Connecting-IP') || 'local';
  if (!await checkRateLimit(env.DB, 'signup:' + clientIp)) {
    return json({ error: 'Too many attempts. Wait 15 minutes and try again.' }, 429);
  }

  let data;
  try {
    data = await readSmallJson(request, 4096);
  } catch {
    return json({ error: 'Send a valid sign-up request.' }, 400);
  }

  const name = typeof data?.name === 'string' ? data.name.normalize('NFC').trim() : '';
  const password = typeof data?.password === 'string' ? data.password : '';
  const phone = normalizePhone(data?.phone);

  if (!name || [...name].length > 40 || (/@/.test(name) && /\.[a-z]{2,}$/i.test(name))) {
    return json({ error: 'Choose a public display name (1–40 characters, not an email address).' }, 400);
  }
  if (!phone) return json({ error: 'Enter a valid phone number with country code (e.g. +1 555 234 5678).' }, 400);
  if (password.length < 8 || password.length > 128) {
    return json({ error: 'Use a password between 8 and 128 characters.' }, 400);
  }

  const existing = await env.DB.prepare('SELECT id FROM auth_users WHERE phone = ?').bind(phone).first();
  if (existing) {
    return json({ error: 'An account with this phone number already exists. Sign in instead.' }, 409);
  }

  const userId = crypto.randomUUID();
  const now = Date.now();
  const { saltHex, hashHex } = await hashPassword(password);
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO auth_users (id, phone, display_name, password_hash, password_salt, created_at)
      VALUES (?, ?, ?, ?, ?, ?)`).bind(userId, phone, name, hashHex, saltHex, now),
    env.DB.prepare('INSERT OR IGNORE INTO note_profiles (user_id, display_name) VALUES (?, ?)').bind(userId, name),
  ]);

  const { rawToken, csrfToken } = await createSessionForUser(env.DB, userId);
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  headers.append('Set-Cookie', cookieString(SESSION_COOKIE, rawToken, { maxAge: SESSION_TTL_MS / 1000, httpOnly: true }));
  headers.append('Set-Cookie', cookieString(CSRF_COOKIE, csrfToken, { maxAge: 86400, httpOnly: false }));
  return new Response(JSON.stringify({
    signedIn: true,
    name,
    maskedEmail: null,
    maskedPhone: maskPhone(phone) || null,
    csrfToken,
  }), { status: 201, headers });
}

async function handleLogin(request, url, env) {
  if (!sameOriginAuthPost(request, url) || !validPreAuthCsrf(request)) {
    return json({ error: 'Invalid request origin or security token.' }, 403);
  }
  if (!env.DB) return json({ error: 'Account storage is unavailable in preview mode without a database binding.' }, 503);

  const clientIp = request.headers.get('CF-Connecting-IP') || 'local';
  if (!await checkRateLimit(env.DB, 'login:' + clientIp)) {
    return json({ error: 'Too many sign-in attempts. Wait 15 minutes and try again.' }, 429);
  }

  let data;
  try {
    data = await readSmallJson(request, 4096);
  } catch {
    return json({ error: 'Send a valid sign-in request.' }, 400);
  }

  const phone = normalizePhone(data?.phone ?? data?.identifier);
  const password = typeof data?.password === 'string' ? data.password : '';

  if (!phone || password.length < 8 || password.length > 128) {
    return json({ error: 'Incorrect phone number or password.' }, 401);
  }

  const user = await env.DB.prepare('SELECT id, email, phone, display_name, password_hash, password_salt FROM auth_users WHERE phone = ?')
    .bind(phone).first();

  if (!user || !await verifyPassword(password, user.password_salt, user.password_hash)) {
    return json({ error: 'Incorrect phone number or password.' }, 401);
  }

  const { rawToken, csrfToken } = await createSessionForUser(env.DB, user.id);
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  headers.append('Set-Cookie', cookieString(SESSION_COOKIE, rawToken, { maxAge: SESSION_TTL_MS / 1000, httpOnly: true }));
  headers.append('Set-Cookie', cookieString(CSRF_COOKIE, csrfToken, { maxAge: 86400, httpOnly: false }));
  return new Response(JSON.stringify({
    signedIn: true,
    name: user.display_name,
    maskedEmail: maskEmail(user.email) || null,
    maskedPhone: maskPhone(user.phone) || null,
    csrfToken,
  }), { status: 200, headers });
}

async function handleLogout(request, url, env) {
  if (request.headers.get('Sec-Fetch-Site') === 'cross-site' || request.headers.get('Origin') !== url.origin) {
    return json({ error: 'Invalid request origin.' }, 403);
  }
  const session = await resolveAuthSession(request, env);
  if (session.cookieSession) {
    const headerToken = request.headers.get('X-CSRF-Token');
    if (!headerToken || !constantTimeEqual(session.csrfToken, headerToken)) {
      return json({ error: 'Invalid security token.' }, 403);
    }
    if (env.DB && session.sessionHash) {
      await env.DB.prepare('DELETE FROM auth_sessions WHERE id = ?').bind(session.sessionHash).run();
    }
  }
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
  });
  headers.append('Set-Cookie', cookieString(SESSION_COOKIE, '', { maxAge: 0, httpOnly: true }));
  headers.append('Set-Cookie', cookieString(CSRF_COOKIE, '', { maxAge: 0, httpOnly: false }));
  return new Response(JSON.stringify({ signedOut: true }), { status: 200, headers });
}

async function handleGoogleStart(url, env) {
  if (!googleOAuthConfigured(env)) {
    return json({ error: 'Google sign-in is not configured on this server yet.' }, 503);
  }
  const state = randomHex(24);
  const returnTo = safeReturnTo(url.searchParams.get('next') ?? url.searchParams.get('return_to')) || '/';
  const payload = JSON.stringify({ state, returnTo });
  const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  authUrl.searchParams.set('client_id', env.GOOGLE_CLIENT_ID.trim());
  authUrl.searchParams.set('redirect_uri', new URL('/api/auth/google/callback', url.origin).href);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', 'openid email profile');
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('prompt', 'select_account');

  const headers = new Headers({ Location: authUrl.href, 'Cache-Control': 'private, no-store' });
  headers.append('Set-Cookie', cookieString(OAUTH_STATE_COOKIE, payload, { maxAge: 600, httpOnly: true }));
  return new Response(null, { status: 302, headers });
}

async function handleGoogleCallback(request, url, env) {
  if (!googleOAuthConfigured(env) || !env.DB) {
    return Response.redirect(new URL('/login?error=google-unavailable', url.origin), 302);
  }
  const cookies = parseCookies(request);
  let storedState;
  try {
    storedState = JSON.parse(cookies.get(OAUTH_STATE_COOKIE) ?? 'null');
  } catch { storedState = null; }
  const code = url.searchParams.get('code');
  const returnedState = url.searchParams.get('state');
  if (!code || !storedState?.state || !returnedState || !constantTimeEqual(storedState.state, returnedState)) {
    return Response.redirect(new URL('/login?error=google-state', url.origin), 302);
  }

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID.trim(),
      client_secret: env.GOOGLE_CLIENT_SECRET.trim(),
      redirect_uri: new URL('/api/auth/google/callback', url.origin).href,
      grant_type: 'authorization_code',
    }),
  });
  if (!tokenResponse.ok) return Response.redirect(new URL('/login?error=google-token', url.origin), 302);
  const tokens = await tokenResponse.json();
  if (!tokens?.access_token) return Response.redirect(new URL('/login?error=google-token', url.origin), 302);

  const userInfoRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: 'Bearer ' + tokens.access_token },
  });
  if (!userInfoRes.ok) return Response.redirect(new URL('/login?error=google-profile', url.origin), 302);
  const profile = await userInfoRes.json();
  const googleSub = typeof profile?.sub === 'string' ? profile.sub : '';
  const email = profile?.email_verified ? normalizeEmail(profile.email) : null;
  const displayName = typeof profile?.name === 'string' && profile.name.trim()
    ? profile.name.trim().slice(0, 40)
    : 'Reader';
  if (!googleSub) return Response.redirect(new URL('/login?error=google-profile', url.origin), 302);

  let user = await env.DB.prepare('SELECT id FROM auth_users WHERE google_sub = ?').bind(googleSub).first();
  if (!user && email) {
    user = await env.DB.prepare('SELECT id FROM auth_users WHERE email = ?').bind(email).first();
    if (user) {
      await env.DB.prepare('UPDATE auth_users SET google_sub = ? WHERE id = ?').bind(googleSub, user.id).run();
    }
  }
  const userId = user?.id ?? crypto.randomUUID();
  if (!user) {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO auth_users (id, email, google_sub, display_name, created_at) VALUES (?, ?, ?, ?, ?)')
        .bind(userId, email, googleSub, displayName, Date.now()),
      env.DB.prepare('INSERT OR IGNORE INTO note_profiles (user_id, display_name) VALUES (?, ?)').bind(userId, displayName),
    ]);
  }

  const { rawToken, csrfToken } = await createSessionForUser(env.DB, userId);
  const returnTo = safeReturnTo(storedState.returnTo) || '/';
  const headers = new Headers({ Location: new URL(returnTo, url.origin).href, 'Cache-Control': 'private, no-store' });
  headers.append('Set-Cookie', cookieString(OAUTH_STATE_COOKIE, '', { maxAge: 0, httpOnly: true }));
  headers.append('Set-Cookie', cookieString(SESSION_COOKIE, rawToken, { maxAge: SESSION_TTL_MS / 1000, httpOnly: true }));
  headers.append('Set-Cookie', cookieString(CSRF_COOKIE, csrfToken, { maxAge: 86400, httpOnly: false }));
  return new Response(null, { status: 302, headers });
}

async function handleAuthApi(request, url, env) {
  const path = url.pathname;
  if (path === '/api/session' && request.method === 'GET') return handleSessionGet(request, env);
  if (path === '/api/auth/signup' && request.method === 'POST') return handleSignup(request, url, env);
  if (path === '/api/auth/login' && request.method === 'POST') return handleLogin(request, url, env);
  if (path === '/api/auth/logout' && request.method === 'POST') return handleLogout(request, url, env);
  if (path === '/api/auth/google' && request.method === 'GET') return handleGoogleStart(url, env);
  if (path === '/api/auth/google/callback' && request.method === 'GET') return handleGoogleCallback(request, url, env);
  return json({ error: 'Not found' }, 404);
}
