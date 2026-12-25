const TOKEN_URL = 'https://api.prokerala.com/token';
const API_BASE = 'https://api.prokerala.com/v2/astrology';

let cachedToken = null;
let tokenExpiresAt = 0;

function createServiceError(message, code, status = 502) {
  const err = new Error(message);
  err.code = code;
  err.status = status;
  return err;
}

/**
 * Obtains and caches an OAuth2 access token from Prokerala until it expires.
 * Never logs credentials or access tokens.
 */
async function getAccessToken() {
  const clientId = process.env.PROKERALA_CLIENT_ID;
  const clientSecret = process.env.PROKERALA_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw createServiceError(
      'Prokerala API credentials are not configured on the server.',
      'PROKERALA_NOT_CONFIGURED',
      503
    );
  }

  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt - 60_000) {
    return cachedToken;
  }

  let response;
  try {
    response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'client_credentials',
        client_id: clientId,
        client_secret: clientSecret,
      }),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw createServiceError(
      'Unable to reach Prokerala authentication service.',
      'PROKERALA_NETWORK_ERROR',
      502
    );
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw createServiceError(
        'Prokerala API authentication failed. Please check server credentials.',
        'PROKERALA_AUTH_FAILED',
        502
      );
    }
    throw createServiceError(
      'Prokerala authentication service returned an error.',
      'PROKERALA_AUTH_ERROR',
      502
    );
  }

  const data = await response.json();
  if (!data?.access_token) {
    throw createServiceError(
      'Invalid token response from Prokerala.',
      'PROKERALA_AUTH_ERROR',
      502
    );
  }

  const expiresInSec = Number(data.expires_in) || 3600;
  cachedToken = data.access_token;
  tokenExpiresAt = now + expiresInSec * 1000;

  return cachedToken;
}

/**
 * Performs an authenticated GET request to a Prokerala Astrology v2 endpoint.
 */
async function callProkeralaEndpoint(path, params, { optional = false } = {}) {
  const token = await getAccessToken();
  const url = `${API_BASE}${path}?${new URLSearchParams(params).toString()}`;

  let response;
  try {
    response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    if (optional) return null;
    throw createServiceError(
      'Astrology calculation service timed out or is unreachable.',
      'PROKERALA_NETWORK_ERROR',
      502
    );
  }

  if (!response.ok) {
    if (optional) return null;

    if (response.status === 401) {
      cachedToken = null;
      tokenExpiresAt = 0;
      throw createServiceError(
        'Prokerala API authentication failed.',
        'PROKERALA_AUTH_FAILED',
        502
      );
    }
    if (response.status === 402 || response.status === 403) {
      throw createServiceError(
        'Prokerala API quota exhausted or endpoint not included in the current plan.',
        'PROKERALA_QUOTA_OR_PLAN',
        503
      );
    }
    if (response.status === 429) {
      throw createServiceError(
        'Astrology service rate limit reached. Please try again in a moment.',
        'PROKERALA_RATE_LIMIT',
        429
      );
    }
    if (response.status === 400 || response.status === 422) {
      throw createServiceError(
        'Invalid birth date, time, or coordinates for chart calculation.',
        'PROKERALA_INVALID_INPUT',
        400
      );
    }
    throw createServiceError(
      'Astrology calculation service is temporarily unavailable.',
      'PROKERALA_UNAVAILABLE',
      502
    );
  }

  const json = await response.json();
  return json?.data || json;
}

/**
 * Fetches Kundli, planetary positions, and optional advanced details from Prokerala.
 * @param {{ datetime: string, coordinates: string, ayanamsa?: number }} params
 */
async function fetchBirthChartData({ datetime, coordinates, ayanamsa = 1 }) {
  const baseParams = {
    datetime,
    coordinates,
    ayanamsa: String(ayanamsa),
    la: 'en',
  };

  const [kundli, planetPosition, advanced] = await Promise.all([
    callProkeralaEndpoint('/kundli', baseParams),
    callProkeralaEndpoint('/planet-position', baseParams, { optional: true }),
    callProkeralaEndpoint('/kundli/advanced', baseParams, { optional: true }),
  ]);

  return {
    kundli,
    planet_position:
      planetPosition?.planet_position || kundli?.planet_position || [],
    advanced: advanced || null,
  };
}

module.exports = {
  getAccessToken,
  fetchBirthChartData,
};
