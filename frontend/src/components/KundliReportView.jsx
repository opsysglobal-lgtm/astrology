import { useNavigate } from 'react-router-dom';
import NorthIndianChart from './NorthIndianChart';
import goldRule from '../assets/figma/gold-rule.svg';

function pickFirst(...values) {
  for (const val of values) {
    if (val !== undefined && val !== null && val !== '') {
      return val;
    }
  }
  return null;
}

function formatDegree(deg) {
  if (deg === undefined || deg === null || Number.isNaN(Number(deg))) return '—';
  return `${Number(deg).toFixed(2)}°`;
}

function KundliReportView({ report, showConsultCta = true }) {
  const navigate = useNavigate();
  if (!report) return null;

  const apiData = report.api_response || {};
  const kundli = apiData.kundli || {};
  const advanced = apiData.advanced || {};
  const planets = Array.isArray(apiData.planet_position) ? apiData.planet_position : [];

  const ascPlanet = planets.find((p) => {
    const n = String(p.english_name || p.name || '').toLowerCase();
    return n === 'ascendant' || n === 'lagna';
  });
  const lagnaSignNum =
    ascPlanet?.rasi?.id !== undefined
      ? Number(ascPlanet.rasi.id) + 1
      : ascPlanet?.position
      ? Number(ascPlanet.position)
      : null;

  const hasNakshatraCol = planets.some((p) => Boolean(p.nakshatra));

  const nakshatraDetails = kundli.nakshatra_details || advanced.nakshatra_details || {};
  const chandraRashi = nakshatraDetails.chandra_rasi || kundli.chandra_rasi || {};
  const suryaRashi = nakshatraDetails.soorya_rasi || kundli.soorya_rasi || {};
  const nakshatra = nakshatraDetails.nakshatra || {};
  const additionalInfo = nakshatraDetails.additional_info || {};
  const manglik = kundli.mangal_dosha || advanced.mangal_dosha || null;
  const kaalSarp = advanced.kaal_sarp_dosha || kundli.kaal_sarp_dosha || null;
  const dashaPeriods = advanced.dasha_periods || kundli.dasha_periods || null;
  const yogaDetails = kundli.yoga_details || advanced.yoga_details || null;

  const birthCards = [
    { label: 'Full Name', value: report.full_name },
    { label: 'Date of Birth', value: report.birth_date },
    { label: 'Time of Birth', value: report.birth_time },
    {
      label: 'Place of Birth',
      value: `${report.birth_place} (${report.timezone}, UTC${report.utc_offset})`,
    },
    { label: 'Janma Rashi (Moon Sign)', value: chandraRashi.name || chandraRashi },
    { label: 'Surya Rashi (Sun Sign)', value: suryaRashi.name || suryaRashi },
    {
      label: 'Lagna (Ascendant)',
      value: pickFirst(
        nakshatraDetails.zodiac?.name,
        kundli.lagna?.name,
        kundli.lagna,
        kundli.ascendant?.name
      ),
    },
    { label: 'Janma Nakshatra', value: nakshatra.name },
    { label: 'Nakshatra Pada', value: nakshatra.pada },
    { label: 'Nakshatra Lord', value: nakshatra.lord?.vedic_name || nakshatra.lord?.name },
    { label: 'Rashi Lord', value: chandraRashi.lord?.vedic_name || chandraRashi.lord?.name },
    {
      label: 'Lagna Lord',
      value: pickFirst(nakshatraDetails.zodiac?.lord?.name, kundli.lagna?.lord?.name),
    },
    { label: 'Tithi', value: additionalInfo.tithi || kundli.tithi?.name },
    { label: 'Yoga', value: additionalInfo.yoga || kundli.yoga?.name },
    { label: 'Karana', value: additionalInfo.karana || kundli.karana?.name },
    { label: 'Birth Day', value: additionalInfo.birth_day || kundli.day?.name },
  ].filter((item) => item.value !== null && item.value !== undefined && item.value !== '');

  function handleConsultClick() {
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById('enquiry');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  }

  return (
    <div className="space-y-8">
      {/* Section 1: Your Birth Details */}
      <section className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <img src={goldRule} alt="" className="h-[2px] w-[22px]" />
          <span className="text-[10px] font-semibold tracking-[2px] text-[#87662d]">
            BIRTH PROFILE
          </span>
        </div>
        <h2 className="font-serif-display mt-1 text-[32px] font-medium text-[#5a0b1d]">
          Your Birth Details
        </h2>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {birthCards.map((item) => (
            <div
              key={item.label}
              className="rounded-[4px] border border-[#eee3d7] bg-[#fffaf3] p-3.5"
            >
              <p className="text-[10px] font-semibold tracking-[1.2px] text-[#87662d] uppercase">
                {item.label}
              </p>
              <p className="mt-1 text-[14px] font-semibold text-[#251418]">
                {typeof item.value === 'object' ? JSON.stringify(item.value) : String(item.value)}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: North Indian Birth Chart */}
      <section className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <img src={goldRule} alt="" className="h-[2px] w-[22px]" />
          <span className="text-[10px] font-semibold tracking-[2px] text-[#87662d]">
            JANMA KUNDLI
          </span>
        </div>
        <h2 className="font-serif-display mt-1 text-[32px] font-medium text-[#5a0b1d]">
          North Indian Birth Chart
        </h2>
        <div className="mt-5">
          <NorthIndianChart kundli={kundli} planets={planets} />
        </div>
      </section>

      {/* Section 3: Planetary Positions */}
      {planets.length > 0 && (
        <section className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <img src={goldRule} alt="" className="h-[2px] w-[22px]" />
            <span className="text-[10px] font-semibold tracking-[2px] text-[#87662d]">
              GRAHA STHITI
            </span>
          </div>
          <h2 className="font-serif-display mt-1 text-[32px] font-medium text-[#5a0b1d]">
            Planetary Positions
          </h2>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#ded0c2] bg-[#f4ebe2] text-[11px] font-semibold tracking-wider text-[#5a0b1d] uppercase">
                  <th className="px-3.5 py-2.5">Planet</th>
                  <th className="px-3.5 py-2.5">Zodiac Sign</th>
                  <th className="px-3.5 py-2.5">Sign Lord</th>
                  <th className="px-3.5 py-2.5">House</th>
                  <th className="px-3.5 py-2.5">Degree</th>
                  {hasNakshatraCol && <th className="px-3.5 py-2.5">Nakshatra</th>}
                  <th className="px-3.5 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee3d7]">
                {planets.map((p, idx) => {
                  const signName = p.rasi?.name || p.sign || '—';
                  const signLord = p.rasi?.lord?.name || p.sign_lord || '—';
                  const signNum =
                    p.rasi?.id !== undefined
                      ? Number(p.rasi.id) + 1
                      : p.position
                      ? Number(p.position)
                      : null;
                  const computedHouse =
                    p.house ||
                    (lagnaSignNum && signNum ? ((signNum - lagnaSignNum + 12) % 12) + 1 : null);

                  return (
                    <tr key={`${p.id ?? p.name}-${idx}`} className="hover:bg-[#fffaf3]">
                      <td className="px-3.5 py-2.5 font-semibold text-[#251418]">
                        {p.english_name || p.name}
                        {p.english_name && p.name && p.english_name !== p.name && (
                          <span className="ml-1.5 text-[11px] font-normal text-[#5e4e4d]">
                            ({p.name})
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#251418]">{signName}</td>
                      <td className="px-3.5 py-2.5 text-[#5e4e4d]">{signLord}</td>
                      <td className="px-3.5 py-2.5 font-medium text-[#251418]">
                        {computedHouse || '—'}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-[12px] text-[#251418]">
                        {formatDegree(p.degree)}
                      </td>
                      {hasNakshatraCol && (
                        <td className="px-3.5 py-2.5 text-[#251418]">
                          {p.nakshatra || '—'}
                          {p.nakshatra_lord && (
                            <span className="ml-1 text-[11px] text-[#5e4e4d]">
                              ({p.nakshatra_lord})
                            </span>
                          )}
                        </td>
                      )}
                      <td className="px-3.5 py-2.5">
                        {p.is_retrograde ? (
                          <span className="rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                            Retrograde (R)
                          </span>
                        ) : (
                          <span className="text-[12px] text-[#5e4e4d]">Direct</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Section 4: Additional Astrological Details (when supported by API plan) */}
      {(manglik || kaalSarp || dashaPeriods || yogaDetails) && (
        <section className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <img src={goldRule} alt="" className="h-[2px] w-[22px]" />
            <span className="text-[10px] font-semibold tracking-[2px] text-[#87662d]">
              DOSHA &amp; DASHA
            </span>
          </div>
          <h2 className="font-serif-display mt-1 text-[32px] font-medium text-[#5a0b1d]">
            Additional Astrological Details
          </h2>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {manglik && (
              <div className="rounded-[4px] border border-[#eee3d7] bg-[#fffaf3] p-4">
                <h3 className="text-[14px] font-semibold text-[#5a0b1d]">Manglik Dosha</h3>
                <p className="mt-1 text-[13px] text-[#251418]">
                  {manglik.description ||
                    (manglik.has_dosha ? 'Manglik Dosha present' : 'No Manglik Dosha detected')}
                </p>
              </div>
            )}

            {kaalSarp && (
              <div className="rounded-[4px] border border-[#eee3d7] bg-[#fffaf3] p-4">
                <h3 className="text-[14px] font-semibold text-[#5a0b1d]">Kaal Sarp Dosha</h3>
                <p className="mt-1 text-[13px] text-[#251418]">
                  {kaalSarp.description ||
                    (kaalSarp.has_dosha
                      ? 'Kaal Sarp Dosha present'
                      : 'No Kaal Sarp Dosha detected')}
                </p>
              </div>
            )}

            {Array.isArray(dashaPeriods) && dashaPeriods.length > 0 && (
              <div className="rounded-[4px] border border-[#eee3d7] bg-[#fffaf3] p-4 md:col-span-2">
                <h3 className="text-[14px] font-semibold text-[#5a0b1d]">
                  Vimshottari Mahadasha
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {dashaPeriods.slice(0, 6).map((d, i) => (
                    <span
                      key={i}
                      className="rounded border border-[#ded0c2] bg-white px-2.5 py-1 text-[12px] text-[#251418]"
                    >
                      {d.name || d.lord}
                      {d.start && d.end ? ` (${d.start.slice(0, 4)}–${d.end.slice(0, 4)})` : ''}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Section 5: Your Astrological Insights */}
      <section className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm">
        <div className="flex items-center gap-2">
          <img src={goldRule} alt="" className="h-[2px] w-[22px]" />
          <span className="text-[10px] font-semibold tracking-[2px] text-[#87662d]">
            TRADITIONAL GUIDANCE
          </span>
        </div>
        <h2 className="font-serif-display mt-1 text-[32px] font-medium text-[#5a0b1d]">
          Your Astrological Insights
        </h2>
        <p className="mt-2 text-[14px] leading-[22px] text-[#5e4e4d]">
          Traditional Vedic astrology interprets planetary placements, houses, and dasha cycles as
          reflective patterns rather than fixed outcomes. For personalized interpretation across
          Personality, Education, Career, Business, Finance, Marriage, and Wellbeing, consult
          Pandit Ji directly.
        </p>
      </section>

      {/* Section 6: Consult an Astrologer CTA */}
      {showConsultCta && (
        <section className="rounded-[5px] border border-[#37242a] bg-[#5a0b1d] p-7 text-center text-[#fffaf3] shadow-sm">
          <h2 className="font-serif-display text-[34px] font-medium leading-tight">
            Ready for a Personal Reading?
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-[14px] text-[#ecd8d1]">
            Your birth details are already saved with our practice. Connect with Pandit Ji for a
            one-to-one Kundli consultation.
          </p>
          <button
            type="button"
            onClick={handleConsultClick}
            className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-[3px] bg-[#c6a15b] px-6 py-3 text-[13px] font-semibold text-[#101010] transition-colors hover:bg-[#d4b06b]"
          >
            <span>Get a Detailed Kundli Consultation</span>
            <span aria-hidden="true">↗</span>
          </button>
        </section>
      )}
    </div>
  );
}

export default KundliReportView;
