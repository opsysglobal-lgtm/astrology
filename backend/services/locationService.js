const tzlookup = require('tz-lookup');

/**
 * Searches cities/places via OpenStreetMap Nominatim and resolves IANA timezone.
 * @param {string} query
 */
async function searchLocations(query) {
  const url = `https://nominatim.openstreetmap.org/search?${new URLSearchParams({
    q: query,
    format: 'json',
    addressdetails: '1',
    limit: '6',
  }).toString()}`;

  const response = await fetch(url, {
    headers: {
      'User-Agent': 'JyotirVedaAstrology/1.0 (https://astrology-coral-psi.vercel.app)',
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Location lookup failed with status ${response.status}`);
  }

  const items = await response.json();
  if (!Array.isArray(items)) return [];

  return items
    .map((item) => {
      const lat = Number(item.lat);
      const lon = Number(item.lon);
      const addr = item.address || {};
      const city =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.municipality ||
        addr.county ||
        item.name ||
        '';
      const state = addr.state || addr.region || '';
      const country = addr.country || '';
      const isIndia =
        addr.country_code?.toLowerCase() === 'in' || country.toLowerCase() === 'india';

      let timezone = 'UTC';
      try {
        timezone = tzlookup(lat, lon);
      } catch {
        timezone = 'UTC';
      }

      return {
        display_name: item.display_name,
        city,
        state,
        country,
        latitude: Number(lat.toFixed(6)),
        longitude: Number(lon.toFixed(6)),
        timezone,
        _isIndia: isIndia,
      };
    })
    .sort((a, b) => Number(b._isIndia) - Number(a._isIndia))
    .map(({ _isIndia, ...loc }) => loc);
}

/**
 * Computes the UTC offset string (e.g. "+05:30") for a given IANA timezone at a specific date/time.
 * @param {string} dob YYYY-MM-DD
 * @param {string} birthTime HH:MM or HH:MM:SS
 * @param {string} timeZone IANA timezone (e.g. "Asia/Kolkata")
 */
function getUtcOffsetForDate(dob, birthTime, timeZone) {
  const normalizedTime = birthTime.length === 5 ? `${birthTime}:00` : birthTime;
  const approxUtc = new Date(`${dob}T${normalizedTime}Z`);
  if (Number.isNaN(approxUtc.getTime())) {
    throw new Error('Invalid birth date or time');
  }

  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'longOffset',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(approxUtc);
  const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value || 'GMT+00:00';
  const match = tzPart.match(/GMT([+-]\d{2}:\d{2})/);
  if (match) {
    return match[1];
  }
  return '+00:00';
}

/**
 * Builds an ISO 8601 datetime string with the birthplace's historical UTC offset.
 */
function formatBirthDatetime(dob, birthTime, timeZone) {
  const normalizedTime = birthTime.length === 5 ? `${birthTime}:00` : birthTime;
  const offset = getUtcOffsetForDate(dob, normalizedTime, timeZone);
  return {
    datetime: `${dob}T${normalizedTime}${offset}`,
    utcOffset: offset,
  };
}

module.exports = {
  searchLocations,
  formatBirthDatetime,
};
