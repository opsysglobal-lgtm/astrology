const PLANET_ABBR = {
  sun: 'Su',
  surya: 'Su',
  moon: 'Mo',
  chandra: 'Mo',
  mars: 'Ma',
  mangal: 'Ma',
  mangala: 'Ma',
  mercury: 'Me',
  budha: 'Me',
  jupiter: 'Ju',
  guru: 'Ju',
  venus: 'Ve',
  shukra: 'Ve',
  sukra: 'Ve',
  saturn: 'Sa',
  shani: 'Sa',
  sani: 'Sa',
  rahu: 'Ra',
  ketu: 'Ke',
};

const SIGN_NAME_TO_NUMBER = {
  aries: 1,
  mesha: 1,
  taurus: 2,
  vrishabha: 2,
  gemini: 3,
  mithuna: 3,
  cancer: 4,
  karka: 4,
  karkata: 4,
  leo: 5,
  simha: 5,
  singh: 5,
  virgo: 6,
  kanya: 6,
  libra: 7,
  tula: 7,
  scorpio: 8,
  vrishchika: 8,
  vrischika: 8,
  sagittarius: 9,
  dhanu: 9,
  dhanus: 9,
  capricorn: 10,
  makara: 10,
  aquarius: 11,
  kumbha: 11,
  pisces: 12,
  meena: 12,
};

// Coordinates for each of the 12 North Indian diamond houses in a 400x400 viewBox
const HOUSE_COORDS = {
  1: { signX: 200, signY: 56, planetX: 200, planetY: 102 },
  2: { signX: 100, signY: 32, planetX: 100, planetY: 62 },
  3: { signX: 36, signY: 100, planetX: 56, planetY: 104 },
  4: { signX: 60, signY: 200, planetX: 105, planetY: 202 },
  5: { signX: 36, signY: 300, planetX: 56, planetY: 304 },
  6: { signX: 100, signY: 372, planetX: 100, planetY: 342 },
  7: { signX: 200, signY: 346, planetX: 200, planetY: 302 },
  8: { signX: 300, signY: 372, planetX: 300, planetY: 342 },
  9: { signX: 364, signY: 300, planetX: 344, planetY: 304 },
  10: { signX: 340, signY: 200, planetX: 295, planetY: 202 },
  11: { signX: 364, signY: 100, planetX: 344, planetY: 104 },
  12: { signX: 300, signY: 32, planetX: 300, planetY: 62 },
};

function getPlanetAbbr(planet) {
  const raw = String(planet.english_name || planet.name || '').toLowerCase().trim();
  if (PLANET_ABBR[raw]) return PLANET_ABBR[raw];
  return (planet.english_name || planet.name || '').slice(0, 2);
}

function getSignNumber(planet) {
  if (planet?.rasi?.id !== undefined) {
    return Number(planet.rasi.id) + 1;
  }
  if (planet?.position !== undefined && Number(planet.position) >= 1 && Number(planet.position) <= 12) {
    return Number(planet.position);
  }
  if (planet?.zodiac_index !== undefined) {
    return Number(planet.zodiac_index) + 1;
  }
  const signName = String(planet?.rasi?.name || planet?.sign || '').toLowerCase().trim();
  return SIGN_NAME_TO_NUMBER[signName] || null;
}

function getLagnaSignNumber(kundli, planets) {
  const ascPlanet = planets.find((p) => {
    const n = String(p.english_name || p.name || '').toLowerCase();
    return n === 'ascendant' || n === 'lagna';
  });
  if (ascPlanet) {
    const ascSign = getSignNumber(ascPlanet);
    if (ascSign) return ascSign;
  }

  const ascendant = kundli?.nakshatra_details?.zodiac || kundli?.lagna || kundli?.ascendant;
  if (typeof ascendant === 'object' && ascendant?.id !== undefined) {
    return Number(ascendant.id) + 1;
  }
  const ascName = String(
    typeof ascendant === 'string' ? ascendant : ascendant?.name || ''
  )
    .toLowerCase()
    .trim();
  if (SIGN_NAME_TO_NUMBER[ascName]) {
    return SIGN_NAME_TO_NUMBER[ascName];
  }

  return 1;
}

function NorthIndianChart({ kundli, planets = [] }) {
  const lagnaSign = getLagnaSignNumber(kundli, planets);

  const planetsByHouse = {};
  for (let h = 1; h <= 12; h += 1) {
    planetsByHouse[h] = [];
  }

  for (const planet of planets) {
    const rawName = String(planet.english_name || planet.name || '').toLowerCase();
    if (rawName === 'ascendant' || rawName === 'lagna') continue;
    const abbr = getPlanetAbbr(planet);
    if (!abbr) continue;
    let house = Number(planet.house);
    if (!(house >= 1 && house <= 12)) {
      const signNum = getSignNumber(planet);
      if (signNum >= 1 && signNum <= 12) {
        house = ((signNum - lagnaSign + 12) % 12) + 1;
      }
    }
    if (house >= 1 && house <= 12) {
      planetsByHouse[house].push(planet.is_retrograde ? `${abbr}*` : abbr);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[420px]">
      <svg
        viewBox="0 0 400 400"
        className="h-auto w-full rounded-[4px] border-2 border-[#c6a15b] bg-[#fffaf3] shadow-sm"
        role="img"
        aria-label="North Indian Birth Chart (Kundli)"
      >
        {/* Outer border & inner diamond */}
        <rect x="2" y="2" width="396" height="396" fill="#fffaf3" stroke="#5a0b1d" strokeWidth="2" />
        <line x1="2" y1="2" x2="398" y2="398" stroke="#c6a15b" strokeWidth="1.5" />
        <line x1="398" y1="2" x2="2" y2="398" stroke="#c6a15b" strokeWidth="1.5" />
        <polygon
          points="200,2 398,200 200,398 2,200"
          fill="none"
          stroke="#5a0b1d"
          strokeWidth="1.5"
        />

        {/* Lagna badge in House 1 */}
        <text
          x="200"
          y="34"
          textAnchor="middle"
          className="fill-[#5a0b1d] text-[10px] font-bold tracking-wider"
        >
          LAGNA
        </text>

        {/* 12 Houses: Zodiac Sign Number + Planetary Abbreviations */}
        {Object.entries(HOUSE_COORDS).map(([houseStr, pos]) => {
          const houseNum = Number(houseStr);
          const signNumber = ((lagnaSign + houseNum - 2) % 12) + 1;
          const housePlanets = planetsByHouse[houseNum] || [];

          return (
            <g key={houseNum}>
              <text
                x={pos.signX}
                y={pos.signY}
                textAnchor="middle"
                className="fill-[#87662d] text-[12px] font-bold"
              >
                {signNumber}
              </text>
              {housePlanets.length > 0 && (
                <text
                  x={pos.planetX}
                  y={pos.planetY}
                  textAnchor="middle"
                  className="fill-[#251418] text-[12px] font-semibold"
                >
                  {housePlanets.join(' ')}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-center text-[11px] text-[#5e4e4d]">
        Numbers indicate Zodiac Signs (1–12). <span className="font-semibold">*</span> indicates
        retrograde planet.
      </p>
    </div>
  );
}

export default NorthIndianChart;
