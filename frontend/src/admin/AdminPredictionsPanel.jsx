import { useCallback, useEffect, useState } from 'react';
import { PREDICTION_CATEGORIES, RASHIS } from '../data/rashis';
import { fetchPredictions, savePrediction } from '../services/predictionService';

const EMPTY_FIELDS = {
  education_en: '',
  education_hi: '',
  health_en: '',
  health_hi: '',
  business_en: '',
  business_hi: '',
  job_en: '',
  job_hi: '',
};

function AdminPredictionsPanel({ onUnauthorized }) {
  const [selectedRashi, setSelectedRashi] = useState(RASHIS[0].key);
  const [predictionsByRashi, setPredictionsByRashi] = useState({});
  const [formValues, setFormValues] = useState(EMPTY_FIELDS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchPredictions(2027);
      const map = {};
      for (const item of res.data || []) {
        map[item.rashi_key] = item;
      }
      setPredictionsByRashi(map);
    } catch (err) {
      if (!onUnauthorized(err)) {
        setError(err.response?.data?.message || 'Failed to load 2027 predictions.');
      }
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const existing = predictionsByRashi[selectedRashi];
    setFormValues({
      education_en: existing?.education_en || '',
      education_hi: existing?.education_hi || '',
      health_en: existing?.health_en || '',
      health_hi: existing?.health_hi || '',
      business_en: existing?.business_en || '',
      business_hi: existing?.business_hi || '',
      job_en: existing?.job_en || '',
      job_hi: existing?.job_hi || '',
    });
    setFeedback('');
    setError('');
  }, [selectedRashi, predictionsByRashi]);

  function handleFieldChange(field, value) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    if (feedback) setFeedback('');
    if (error) setError('');
  }

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setFeedback('');
    setError('');
    try {
      const res = await savePrediction(selectedRashi, { year: 2027, ...formValues });
      setPredictionsByRashi((prev) => ({ ...prev, [selectedRashi]: res.data }));
      const meta = RASHIS.find((r) => r.key === selectedRashi);
      setFeedback(`2027 prediction saved for ${meta?.en || selectedRashi}.`);
    } catch (err) {
      if (!onUnauthorized(err)) {
        setError(err.response?.data?.message || 'Failed to save prediction.');
      }
    } finally {
      setSaving(false);
    }
  }

  const currentRashi = RASHIS.find((r) => r.key === selectedRashi) || RASHIS[0];

  return (
    <div className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e6d7c8] pb-4">
        <div>
          <h2 className="font-serif-display text-[28px] font-medium text-[#5a0b1d]">
            2027 Rashi Predictions (English &amp; हिंदी)
          </h2>
          <p className="text-[13px] text-[#5e4e4d]">
            Select a Rashi below and enter 2027 predictions in English and Hindi. Saved changes
            appear immediately on the website.
          </p>
        </div>
      </div>

      {/* 12 Rashi Selector */}
      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {RASHIS.map((rashi) => {
          const isSelected = rashi.key === selectedRashi;
          const hasData = Boolean(predictionsByRashi[rashi.key]);
          return (
            <button
              key={rashi.key}
              type="button"
              onClick={() => setSelectedRashi(rashi.key)}
              className={`flex cursor-pointer items-center justify-between rounded-[3px] border px-2.5 py-2 text-left text-[12px] font-semibold transition-colors ${
                isSelected
                  ? 'border-[#5a0b1d] bg-[#5a0b1d] text-white'
                  : 'border-[#ded0c2] bg-white text-[#251418] hover:border-[#c6a15b] hover:bg-[#f4ebe2]'
              }`}
            >
              <span>
                {rashi.symbol} {rashi.en}
              </span>
              {hasData && (
                <span
                  className={`h-2 w-2 rounded-full ${
                    isSelected ? 'bg-[#c6a15b]' : 'bg-emerald-600'
                  }`}
                  title="Saved"
                />
              )}
            </button>
          );
        })}
      </div>

      {feedback && (
        <div className="mt-4 rounded-[3px] border border-[#c6a15b] bg-[#f4ebe2] p-3 text-[13px] font-medium text-[#5a0b1d]">
          {feedback}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-[3px] border border-rose-300 bg-rose-50 p-3 text-[13px] font-medium text-rose-900"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p className="py-8 text-center text-sm text-[#5e4e4d]">Loading predictions...</p>
      ) : (
        <form onSubmit={handleSave} className="mt-6 space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-display text-[24px] font-medium text-[#5a0b1d]">
              {currentRashi.symbol} {currentRashi.en} / {currentRashi.hi} — 2027
            </h3>
          </div>

          {PREDICTION_CATEGORIES.map((cat) => (
            <div
              key={cat.key}
              className="grid gap-4 rounded-[4px] border border-[#e6d7c8] bg-[#fffaf3] p-4 md:grid-cols-2"
            >
              <div>
                <label className="block text-[12px] font-semibold text-[#251418]">
                  {cat.en} (English)
                </label>
                <textarea
                  rows={3}
                  value={formValues[`${cat.key}_en`]}
                  onChange={(e) => handleFieldChange(`${cat.key}_en`, e.target.value)}
                  placeholder={`Enter 2027 ${cat.en.toLowerCase()} prediction in English...`}
                  className="mt-1.5 w-full rounded-[3px] border border-[#ded0c2] bg-white px-3 py-2 text-[13px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#251418]">
                  {cat.hi} (हिंदी)
                </label>
                <textarea
                  rows={3}
                  value={formValues[`${cat.key}_hi`]}
                  onChange={(e) => handleFieldChange(`${cat.key}_hi`, e.target.value)}
                  placeholder={`2027 ${cat.hi} भविष्यफल हिंदी में लिखें...`}
                  className="mt-1.5 w-full rounded-[3px] border border-[#ded0c2] bg-white px-3 py-2 text-[13px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                />
              </div>
            </div>
          ))}

          <button
            type="submit"
            disabled={saving}
            className="cursor-pointer rounded-[3px] bg-[#5a0b1d] px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#430c19] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving...' : `Save 2027 Prediction (${currentRashi.en})`}
          </button>
        </form>
      )}
    </div>
  );
}

export default AdminPredictionsPanel;
