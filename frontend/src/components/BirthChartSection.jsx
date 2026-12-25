import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generateBirthChart } from '../services/birthChartService';
import BirthplaceAutocomplete from './BirthplaceAutocomplete';
import goldRule from '../assets/figma/gold-rule.svg';

const LOADING_MESSAGES = [
  'Calculating planetary positions...',
  'Preparing your birth chart...',
  'Generating your personalized Kundli...',
];

function BirthChartSection() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [dob, setDob] = useState('');
  const [birthTime, setBirthTime] = useState('');
  const [unknownBirthTime, setUnknownBirthTime] = useState(false);
  const [birthPlace, setBirthPlace] = useState('');
  const [selectedLocation, setSelectedLocation] = useState(null);

  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingMsgIdx, setLoadingMsgIdx] = useState(0);
  const [savedEnquiryId, setSavedEnquiryId] = useState(null);

  useEffect(() => {
    if (!isGenerating) return undefined;
    const interval = setInterval(() => {
      setLoadingMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1800);
    return () => clearInterval(interval);
  }, [isGenerating]);

  function clearFieldError(field) {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError('');

    const errors = {};
    if (!name.trim()) {
      errors.name = 'Full name is required.';
    }
    const digits = mobile.replace(/\D/g, '');
    if (!mobile.trim() || digits.length < 7 || mobile.trim().length > 20) {
      errors.mobile = 'Please enter a valid contact number.';
    }
    if (!dob) {
      errors.dob = 'Date of Birth is required.';
    }
    if (!unknownBirthTime && !birthTime) {
      errors.birth_time = 'Time of Birth is required, or check "Unknown Birth Time".';
    }
    if (!selectedLocation) {
      errors.birth_place = 'Please search and select your Place of Birth from the dropdown.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setIsGenerating(true);
    setLoadingMsgIdx(0);
    try {
      const result = await generateBirthChart({
        name: name.trim(),
        mobile: mobile.trim(),
        dob,
        birth_time: unknownBirthTime ? '12:00' : birthTime,
        unknown_birth_time: unknownBirthTime,
        birth_place: birthPlace.trim(),
        city: selectedLocation.city,
        state: selectedLocation.state,
        country: selectedLocation.country,
        latitude: selectedLocation.latitude,
        longitude: selectedLocation.longitude,
        timezone: selectedLocation.timezone,
        consultation_type: 'Kundli Analysis',
        message: unknownBirthTime
          ? 'Instant Birth Chart generated (Exact birth time unknown — calculated using 12:00 PM).'
          : 'Instant Birth Chart generated.',
        existingEnquiryId: savedEnquiryId,
      });

      navigate(`/kundli/${result.reportToken}`);
    } catch (err) {
      const responseData = err.response?.data;
      if (responseData?.enquiryId) {
        setSavedEnquiryId(responseData.enquiryId);
      }
      if (responseData?.errors && typeof responseData.errors === 'object') {
        setFieldErrors(responseData.errors);
      }
      setServerError(
        responseData?.message ||
          'Unable to generate your birth chart right now. Your details have been saved.'
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <section id="birth-chart" className="border-y border-[#e6d7c8] bg-[#fffdf8]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-8 px-5 py-16 sm:px-10 lg:flex-row lg:items-center lg:gap-[72px] lg:px-[96px] lg:py-[90px]">
        <div className="flex flex-col gap-[14px] lg:w-[420px] lg:shrink-0">
          <div className="flex items-center gap-[8px]">
            <img src={goldRule} alt="" className="h-[2px] w-[25px]" />
            <span className="text-[10px] font-semibold leading-[12px] tracking-[2.05px] text-[#87662d]">
              INSTANT JANMA KUNDLI
            </span>
          </div>

          <h2 className="font-serif-display text-[42px] font-medium leading-[1.06] text-[#251418] sm:text-[52px]">
            Instant Birth Chart Analysis
          </h2>

          <p className="text-[15px] leading-[24px] text-[#5e4e4d]">
            Generate your North Indian Kundli, planetary positions, Rashi, Lagna, and Nakshatra
            details in seconds.
          </p>

          <ul className="mt-1 space-y-2 text-[13px] text-[#5e4e4d]">
            <li>✦ Accurate planetary degrees &amp; house placements</li>
            <li>✦ Automatic birthplace coordinates &amp; timezone</li>
            <li>✦ Option for unknown birth time</li>
          </ul>
        </div>

        <div className="flex-1 rounded-[5px] border border-[#e6d7c8] bg-[#fffaf3] p-6 shadow-sm sm:p-8">
          <h3 className="font-serif-display text-[30px] font-medium leading-[34px] text-[#5a0b1d]">
            Generate Your Kundli
          </h3>

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-[3px] border border-rose-200 bg-rose-50 p-3.5 text-[13px] text-rose-800"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="kundli-name"
                  className="text-[12px] font-semibold text-[#251418]"
                >
                  Full Name <span className="text-[#5a0b1d]">*</span>
                </label>
                <input
                  id="kundli-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError('name');
                  }}
                  placeholder="Enter your full name"
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                  required
                />
                {fieldErrors.name && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.name}</p>
                )}
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="kundli-mobile"
                  className="text-[12px] font-semibold text-[#251418]"
                >
                  Contact Number <span className="text-[#5a0b1d]">*</span>
                </label>
                <input
                  id="kundli-mobile"
                  type="tel"
                  value={mobile}
                  onChange={(e) => {
                    setMobile(e.target.value);
                    clearFieldError('mobile');
                  }}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                  required
                />
                {fieldErrors.mobile && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.mobile}</p>
                )}
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="kundli-dob"
                  className="text-[12px] font-semibold text-[#251418]"
                >
                  Date of Birth <span className="text-[#5a0b1d]">*</span>
                </label>
                <input
                  id="kundli-dob"
                  type="date"
                  value={dob}
                  onChange={(e) => {
                    setDob(e.target.value);
                    clearFieldError('dob');
                  }}
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] text-[#251418] focus:border-[#5a0b1d] focus:outline-none"
                  required
                />
                {fieldErrors.dob && <p className="text-[11px] text-rose-700">{fieldErrors.dob}</p>}
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="kundli-time"
                  className="text-[12px] font-semibold text-[#251418]"
                >
                  Time of Birth {!unknownBirthTime && <span className="text-[#5a0b1d]">*</span>}
                </label>
                <input
                  id="kundli-time"
                  type="time"
                  disabled={unknownBirthTime}
                  value={unknownBirthTime ? '' : birthTime}
                  onChange={(e) => {
                    setBirthTime(e.target.value);
                    clearFieldError('birth_time');
                  }}
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] text-[#251418] focus:border-[#5a0b1d] focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
                />
                <label className="mt-0.5 inline-flex cursor-pointer items-center gap-2 text-[11.5px] font-medium text-[#5e4e4d]">
                  <input
                    type="checkbox"
                    checked={unknownBirthTime}
                    onChange={(e) => {
                      setUnknownBirthTime(e.target.checked);
                      clearFieldError('birth_time');
                    }}
                    className="h-3.5 w-3.5 accent-[#5a0b1d]"
                  />
                  <span>I don&apos;t know my exact birth time</span>
                </label>
                {fieldErrors.birth_time && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.birth_time}</p>
                )}
              </div>
            </div>

            <BirthplaceAutocomplete
              value={birthPlace}
              selectedLocation={selectedLocation}
              onTextChange={(text) => {
                setBirthPlace(text);
                setSelectedLocation(null);
                clearFieldError('birth_place');
              }}
              onSelectLocation={(loc) => {
                const label =
                  [loc.city, loc.state, loc.country].filter(Boolean).join(', ') ||
                  loc.display_name;
                setSelectedLocation({ ...loc, display_name: label });
                setBirthPlace(label);
                clearFieldError('birth_place');
              }}
              error={fieldErrors.birth_place}
            />

            {isGenerating && (
              <div className="flex items-center gap-2.5 rounded-[3px] border border-[#c6a15b] bg-[#f4ebe2] px-4 py-3 text-[13px] font-medium text-[#5a0b1d]">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-[#5a0b1d]" />
                <span>{LOADING_MESSAGES[loadingMsgIdx]}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex cursor-pointer items-center justify-center gap-[10px] rounded-[3px] bg-[#c6a15b] px-[22px] py-[13px] text-[13px] font-semibold text-[#101010] transition-colors hover:bg-[#d4b06b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {isGenerating
                  ? 'Generating...'
                  : savedEnquiryId
                  ? 'Retry Birth Chart'
                  : 'Generate My Birth Chart'}
              </span>
              <span aria-hidden="true">✦</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default BirthChartSection;
