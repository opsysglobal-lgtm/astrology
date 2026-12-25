const tzlookup = require('tz-lookup');

/**
 * Searches cities/places via Photon (prefix-friendly OSM autocomplete) with Nominatim fallback,
 * prioritizing locations in India.
 * @param {string} query
 */
async function searchLocations(query) {
  let items = [];

  try {
    const photonUrl = `https://photon.komoot.io/api/?${new URLSearchParams({
      q: query,
      limit: '10',
      lang: 'en',
    }).toString()}`;

    const photonRes = await fetch(photonUrl, {
      headers: {
        'User-Agent': 'JyotirVedaAstrology/1.0 (https://astrology-coral-psi.vercel.app)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
    });

    if (photonRes.ok) {
      const data = await photonRes.json();
      if (Array.isArray(data?.features) && data.features.length > 0) {
        items = data.features.map((f) => {
          const [lon, lat] = f.geometry?.coordinates || [0, 0];
          const p = f.properties || {};
          const city = p.city || p.town || p.village || p.county || p.name || '';
          const state = p.state || '';
          const country = p.country || '';
          const isIndia =
            p.countrycode?.toLowerCase() === 'in' || country.toLowerCase() === 'india';

          return {
            display_name: [p.name, state, country].filter(Boolean).join(', '),
            city,
            state,
            country,
            latitude: Number(Number(lat).toFixed(6)),
            longitude: Number(Number(lon).toFixed(6)),
            isIndia,
          };
        });
      }
    }
  } catch {
    // Fall back to Nominatim below
  }

  if (items.length === 0) {
    const nomUrl = `https://nominatim.openstreetmap.org/search?${new URLSearchParams({
      q: query,
      format: 'json',
      addressdetails: '1',
      limit: '8',
    }).toString()}`;

    const nomRes = await fetch(nomUrl, {
      headers: {
        'User-Agent': 'JyotirVedaAstrology/1.0 (https://astrology-coral-psi.vercel.app)',
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!nomRes.ok) {
      throw new Error(`Location lookup failed with status ${nomRes.status}`);
    }

    const nomItems = await nomRes.json();
    if (Array.isArray(nomItems)) {
      items = nomItems.map((item) => {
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

        return {
          display_name: item.display_name,
          city,
          state,
          country,
          latitude: Number(Number(item.lat).toFixed(6)),
          longitude: Number(Number(item.lon).toFixed(6)),
          isIndia,
        };
      });
    }
  }

  return items
    .sort((a, b) => Number(b.isIndia) - Number(a.isIndia))
    .slice(0, 6)
    .map(({ isIndia: _isIndia, ...loc }) => {
      let timezone = 'UTC';
      try {
        timezone = tzlookup(loc.latitude, loc.longitude);
      } catch {
        timezone = 'UTC';
      }
      return {
        ...loc,
        timezone,
      };
    });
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
