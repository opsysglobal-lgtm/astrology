import { useEffect, useState } from 'react';
import { PREDICTION_CATEGORIES, RASHIS } from '../data/rashis';
import { fetchPredictions } from '../services/predictionService';
import goldRule from '../assets/figma/gold-rule.svg';

const UI_COPY = {
  en: {
    eyebrow: 'YEARLY HOROSCOPE · 2027',
    heading: '2027 Rashi Predictions',
    subtitle: 'Select your Rashi to read Pandit Ji’s 2027 outlook across key areas of life.',
    empty: 'Prediction for this area will be updated soon by Pandit Ji.',
    loading: 'Loading 2027 predictions...',
    error: 'Unable to load 2027 predictions right now.',
  },
  hi: {
    eyebrow: 'वार्षिक राशिफल · 2027',
    heading: '2027 राशि भविष्यफल',
    subtitle: 'जीवन के प्रमुख क्षेत्रों के लिए पंडित जी का 2027 का मार्गदर्शन देखने हेतु अपनी राशि चुनें।',
    empty: 'इस क्षेत्र का भविष्यफल पंडित जी द्वारा शीघ्र ही अपडेट किया जाएगा।',
    loading: '2027 राशिफल लोड हो रहा है...',
    error: 'अभी 2027 राशिफल लोड नहीं हो पा रहा है।',
  },
};

function RashifalSection() {
  const [lang, setLang] = useState('en');
  const [selectedRashi, setSelectedRashi] = useState(RASHIS[0].key);
  const [predictionsByRashi, setPredictionsByRashi] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchPredictions(2027)
      .then((res) => {
        if (!active) return;
        const map = {};
        for (const item of res.data || []) {
          map[item.rashi_key] = item;
        }
        setPredictionsByRashi(map);
      })
      .catch(() => {
        if (active) setError('load_error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const copy = UI_COPY[lang];
  const currentRashiMeta = RASHIS.find((r) => r.key === selectedRashi) || RASHIS[0];
  const currentPrediction = predictionsByRashi[selectedRashi] || {};

  return (
    <section id="rashifal" className="bg-[#fffaf3]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-16 sm:px-10 lg:px-[96px] lg:py-[90px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-[10px]">
            <div className="flex items-center gap-[8px]">
              <img src={goldRule} alt="" className="h-[2px] w-[25px]" />
              <span className="text-[10px] font-semibold leading-[12px] tracking-[2.05px] text-[#87662d]">
                {copy.eyebrow}
              </span>
            </div>
            <h2 className="font-serif-display text-[42px] font-medium leading-[1.06] text-[#251418] sm:text-[54px]">
              {copy.heading}
            </h2>
            <p className="max-w-[600px] text-[15px] leading-[24px] text-[#5e4e4d]">
              {copy.subtitle}
            </p>
          </div>

          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Select prediction language"
            className="inline-flex rounded-[4px] border border-[#ded0c2] bg-[#f4ebe2] p-1"
          >
            <button
              type="button"
              onClick={() => setLang('en')}
              className={`cursor-pointer rounded-[3px] px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                lang === 'en'
                  ? 'bg-[#5a0b1d] text-white'
                  : 'text-[#251418] hover:text-[#5a0b1d]'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => setLang('hi')}
              className={`cursor-pointer rounded-[3px] px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                lang === 'hi'
                  ? 'bg-[#5a0b1d] text-white'
                  : 'text-[#251418] hover:text-[#5a0b1d]'
              }`}
            >
              हिंदी
            </button>
          </div>
        </div>

        {/* 12 Rashi Selector */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {RASHIS.map((rashi) => {
            const isSelected = rashi.key === selectedRashi;
            return (
              <button
                key={rashi.key}
                type="button"
                onClick={() => setSelectedRashi(rashi.key)}
                className={`flex cursor-pointer items-center gap-2 rounded-[4px] border px-3 py-2.5 text-left transition-colors ${
                  isSelected
                    ? 'border-[#5a0b1d] bg-[#5a0b1d] text-[#fffaf3]'
                    : 'border-[#e6d7c8] bg-[#fffdf8] text-[#251418] hover:border-[#c6a15b] hover:bg-[#f4ebe2]'
                }`}
              >
                <span
                  className={`text-[16px] leading-none ${
                    isSelected ? 'text-[#c6a15b]' : 'text-[#87662d]'
                  }`}
                >
                  {rashi.symbol}
                </span>
                <span className="text-[13px] font-semibold leading-tight">
                  {lang === 'hi' ? rashi.hi : rashi.en}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Rashi Predictions */}
        <div className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6d7c8] pb-4">
            <h3 className="font-serif-display text-[32px] font-medium leading-[34px] text-[#5a0b1d]">
              {currentRashiMeta.symbol} {lang === 'hi' ? currentRashiMeta.hi : currentRashiMeta.en} — 2027
            </h3>
            <span className="rounded-full bg-[#f4ebe2] px-3 py-1 text-[11px] font-semibold tracking-wide text-[#87662d]">
              {lang === 'hi' ? 'वार्षिक मार्गदर्शन' : 'YEARLY OUTLOOK'}
            </span>
          </div>

          {loading ? (
            <p className="py-8 text-center text-sm text-[#5e4e4d]">{copy.loading}</p>
          ) : error ? (
            <p className="py-8 text-center text-sm text-rose-700">{copy.error}</p>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {PREDICTION_CATEGORIES.map((cat) => {
                const fieldName = `${cat.key}_${lang}`;
                const text = currentPrediction[fieldName];
                return (
                  <div
                    key={cat.key}
                    className="rounded-[4px] border border-[#e6d7c8] bg-[#fffaf3] p-5"
                  >
                    <h4 className="font-serif-display text-[24px] font-medium text-[#5a0b1d]">
                      {lang === 'hi' ? cat.hi : cat.en}
                    </h4>
                    <p className="mt-2 whitespace-pre-wrap text-[14px] leading-[22px] text-[#251418]">
                      {text || <span className="italic text-[#695b59]">{copy.empty}</span>}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default RashifalSection;
