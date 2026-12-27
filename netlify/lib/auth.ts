// Acesso ao painel. Entra só quem usa uma conta Google listada em ADMIN_EMAILS.
import {
  createRemoteJWKSet,
  jwtVerify,
  SignJWT,
  type JWTVerifyGetKey,
} from 'jose';

const SESSION_COOKIE = '__Host-painel';
const NONCE_COOKIE = '__Host-painel-nonce';
const SESSION_SECONDS = 12 * 60 * 60;
const NONCE_SECONDS = 10 * 60;
const SESSION_AUDIENCE = 'painel';

const googleKeys = createRemoteJWKSet(
  new URL('https://www.googleapis.com/oauth2/v3/certs'),
);

export const json = (
  body: unknown,
  status = 200,
  cookies: readonly string[] = [],
) => {
  const headers = new Headers({
    'Content-Type': 'application/json',
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
  });
  for (const cookie of cookies) headers.append('Set-Cookie', cookie);
  return new Response(JSON.stringify(body), { status, headers });
};

const cookie = (name: string, value: string, maxAge: number) =>
  `${name}=${value}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Strict`;

const readCookie = (request: Request, name: string) =>
  (request.headers.get('cookie') ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1);

const readConfig = () => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const secret = process.env.SESSION_SECRET;
  const emails = (process.env.ADMIN_EMAILS ?? '')
    .split(',')
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
  // Configuração incompleta fecha o painel, nunca abre
  if (!clientId || !secret || secret.length < 32 || emails.length === 0) {
    throw new Error('Login do painel não configurado');
  }
  return { clientId, emails, key: new TextEncoder().encode(secret) };
};

export const isSameOrigin = (request: Request) =>
  request.headers.get('origin') === new URL(request.url).origin;

/** Dados que o botão do Google precisa para começar o login */
export const startLogin = () => {
  const { clientId } = readConfig();
  const nonce = crypto.randomUUID();
  return json({ clientId, nonce }, 200, [
    cookie(NONCE_COOKIE, nonce, NONCE_SECONDS),
  ]);
};

/** Confere o login do Google; devolve o e-mail ou null se não tiver acesso */
export const checkGoogleLogin = async (
  request: Request,
  credential: string,
  keys: JWTVerifyGetKey = googleKeys,
) => {
  const { clientId, emails } = readConfig();
  const nonce = readCookie(request, NONCE_COOKIE);
  if (!nonce) return null;
  try {
    const { payload } = await jwtVerify(credential, keys, {
      algorithms: ['RS256'],
      audience: clientId,
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      requiredClaims: ['exp', 'nonce', 'email'],
    });
    const email = String(payload.email).toLowerCase();
    return payload.nonce === nonce &&
      payload.email_verified === true &&
      emails.includes(email)
      ? email
      : null;
  } catch {
    return null;
  }
};

export const createSession = async (email: string) => {
  const token = await new SignJWT({ email })
    .setProtectedHeader({ alg: 'HS256' })
    .setAudience(SESSION_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_SECONDS}s`)
    .sign(readConfig().key);
  return json({ email }, 200, [
    cookie(SESSION_COOKIE, token, SESSION_SECONDS),
    cookie(NONCE_COOKIE, '', 0),
  ]);
};

export const endSession = () =>
  json({ ok: true }, 200, [cookie(SESSION_COOKIE, '', 0)]);

const readSession = async (request: Request) => {
  const token = readCookie(request, SESSION_COOKIE);
  if (!token) return null;
  const { emails, key } = readConfig();
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ['HS256'],
      audience: SESSION_AUDIENCE,
      requiredClaims: ['exp', 'email'],
    });
    const email = String(payload.email);
    // Quem sai da lista perde o acesso na hora
    return emails.includes(email) ? email : null;
  } catch {
    return null;
  }
};

/** Toda função com dados da loja passa por aqui */
export const requireAdmin =
  (handler: (request: Request, email: string) => Promise<Response>) =>
  async (request: Request) => {
    try {
      const email = await readSession(request);
      if (!email) return json({ error: 'Acesso negado' }, 401);
      if (request.method !== 'GET') {
        return json({ error: 'Método não permitido' }, 405);
      }
      return await handler(request, email);
    } catch (error) {
      console.error('Falha no painel:', error);
      return json({ error: 'Dados indisponíveis' }, 502);
    }
  };
