// Leitura do Google Analytics com a conta de serviço do painel.
import { importPKCS8, SignJWT } from 'jose';

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API_URL = 'https://analyticsdata.googleapis.com/v1beta';

export interface Report {
  rows?: {
    dimensionValues?: { value: string }[];
    metricValues?: { value: string }[];
  }[];
}

/** Propriedades do Analytics: site de pedidos e site principal */
export const readProperties = () =>
  process.env.GOOGLE_ANALYTICS_KEY && process.env.GA_PEDIDOS_ID
    ? { menu: process.env.GA_PEDIDOS_ID, site: process.env.GA_SITE_ID }
    : null;

const requestToken = async () => {
  const account = JSON.parse(process.env.GOOGLE_ANALYTICS_KEY ?? '');
  const assertion = await new SignJWT({
    scope: 'https://www.googleapis.com/auth/analytics.readonly',
  })
    .setProtectedHeader({ alg: 'RS256' })
    .setIssuer(account.client_email)
    .setAudience(TOKEN_URL)
    .setIssuedAt()
    .setExpirationTime('10m')
    .sign(await importPKCS8(account.private_key, 'RS256'));
  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`Login no Analytics: ${response.status}`);
  const token: { access_token: string } = await response.json();
  return token.access_token;
};

/** O login vale 60 minutos; renova antes */
const TOKEN_MS = 55 * 60_000;
let login: { token: Promise<string>; expiresAt: number } | undefined;

/** Consultas simultâneas esperam o mesmo login */
const getToken = () => {
  if (!login || login.expiresAt <= Date.now()) {
    const token = requestToken();
    login = { token, expiresAt: Date.now() + TOKEN_MS };
    token.catch(() => {
      login = undefined;
    });
  }
  return login.token;
};

export const runReport = async (
  property: string,
  method: 'runReport' | 'runRealtimeReport',
  body: unknown,
): Promise<Report> => {
  const response = await fetch(`${API_URL}/properties/${property}:${method}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${await getToken()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) {
    throw new Error(`Analytics respondeu ${response.status} em ${method}`);
  }
  return response.json();
};

/** Linhas como [nome, número]; sem linhas quando ninguém acessou */
export const toPairs = ({ rows = [] }: Report): [string, number][] =>
  rows.map(({ dimensionValues, metricValues }) => [
    dimensionValues?.[0]?.value ?? '',
    Number(metricValues?.[0]?.value ?? 0),
  ]);
