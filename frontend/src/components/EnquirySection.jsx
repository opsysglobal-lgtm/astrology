import { useState } from 'react';
import { submitEnquiry } from '../services/enquiryService';
import celestialMandala from '../assets/figma/celestial-mandala.svg';
import goldRuleEnquiry from '../assets/figma/gold-rule-enquiry.svg';
import iconPhone from '../assets/figma/icon-phone.svg';
import iconWhatsapp from '../assets/figma/icon-whatsapp.svg';
import iconEmail from '../assets/figma/icon-email.svg';
import iconAddress from '../assets/figma/icon-address.svg';

const CONSULTATION_TYPES = [
  'Kundli Analysis',
  'Marriage Astrology',
  'Career Guidance',
  'Horoscope Reading',
  'Vedic Astrology',
  'Numerology',
  'General Enquiry',
];

const INITIAL_FORM = {
  name: '',
  mobile: '',
  email: '',
  dob: '',
  birth_time: '',
  birth_place: '',
  consultation_type: '',
  message: '',
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Name is required.';
  } else if (values.name.trim().length > 100) {
    errors.name = 'Name must not exceed 100 characters.';
  }

  const email = values.email.trim();
  if (!email) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  const mobile = values.mobile.trim();
  const digits = mobile.replace(/\D/g, '');
  if (!mobile) {
    errors.mobile = 'Mobile number is required.';
  } else if (mobile.length > 20 || !/^[+\d][\d\s()-]{6,19}$/.test(mobile) || digits.length < 7) {
    errors.mobile = 'Please enter a valid mobile number (7 to 20 characters).';
  }

  return errors;
}

function EnquirySection() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (serverError) {
      setServerError('');
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmittedEnquiry(null);
    setServerError('');

    const clientErrors = validateForm(formData);
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
        dob: formData.dob || null,
        birth_time: formData.birth_time || null,
        birth_place: formData.birth_place.trim() || null,
        consultation_type: formData.consultation_type || null,
        message: formData.message.trim() || null,
      };

      const result = await submitEnquiry(payload);
      setSubmittedEnquiry(result.data);
      setFormData(INITIAL_FORM);
      setFieldErrors({});
    } catch (err) {
      const responseData = err.response?.data;
      if (responseData?.errors && typeof responseData.errors === 'object') {
        setFieldErrors(responseData.errors);
        setServerError(responseData.message || 'Please fix the highlighted fields.');
      } else {
        setServerError(
          responseData?.message ||
            'Unable to submit your enquiry right now. Please ensure the backend server is running.'
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section id="enquiry" className="relative overflow-hidden bg-[#5a0b1d]">
      <img
        src={celestialMandala}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-4 left-5 h-[280px] w-[280px] opacity-90"
      />

      <div className="relative mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-16 sm:px-10 lg:flex-row lg:items-start lg:gap-[67px] lg:px-[96px] lg:py-[90px]">
        <div className="flex flex-col gap-[19px] lg:w-[410px] lg:shrink-0">
          <div className="flex items-center gap-[8px]">
            <img src={goldRuleEnquiry} alt="" className="h-[2px] w-[25px]" />
            <span className="text-[10px] font-semibold tracking-[2.1px] text-[#e3bd7b]">
              PRIVATE CONSULTATIONS
            </span>
          </div>

          <h2 className="font-serif-display text-[44px] font-medium leading-[1.02] text-white sm:text-[56px] lg:text-[63px] lg:leading-[61.74px]">
            Let&apos;s Connect &amp; Find Your Answers
          </h2>

          <p className="text-[15px] leading-[24px] text-[#ecd8d1]">
            Tell Pandit Ji what’s on your mind. Share a few details to enquire about a private
            consultation.
          </p>

          <div className="h-px w-full bg-[#8a4c55]" />

          <div className="flex flex-col gap-[16px]">
            {[
              {
                icon: iconPhone,
                label: 'PHONE',
                value: '+91 98765 43210',
                href: 'tel:+919876543210',
                external: false,
              },
              {
                icon: iconWhatsapp,
                label: 'WHATSAPP',
                value: '+91 98765 43210',
                href: 'https://wa.me/919876543210',
                external: true,
              },
              {
                icon: iconEmail,
                label: 'EMAIL',
                value: 'consult@jyotirveda.in',
                href: 'mailto:consult@jyotirveda.in',
                external: false,
              },
              {
                icon: iconAddress,
                label: 'ADDRESS',
                value: 'Jaipur, Rajasthan, India',
                href: 'https://www.google.com/maps/search/?api=1&query=Jaipur%2C+Rajasthan%2C+India',
                external: true,
              },
            ].map((item) => (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                className="group flex items-center gap-[11px] rounded-[4px] transition-opacity hover:opacity-90"
              >
                <div className="flex shrink-0 items-center justify-center rounded-[30px] bg-[#430c19] p-[8px] transition-colors group-hover:bg-[#2d0710]">
                  <img src={item.icon} alt={item.label} className="h-[18px] w-[18px]" />
                </div>
                <div className="flex flex-col gap-[4px]">
                  <span className="text-[9px] font-semibold leading-[9.9px] tracking-[1.45px] text-[#e8c58a]">
                    {item.label}
                  </span>
                  <span className="text-[13px] leading-[16.25px] text-white group-hover:underline">
                    {item.value}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        <div className="flex-1 rounded-[5px] bg-[#fffaf3] px-6 py-7 shadow-sm sm:px-[30px] sm:py-[28px]">
          <h3 className="font-serif-display text-[34px] font-medium leading-[38px] text-[#5a0b1d] sm:text-[38px]">
            Consultation Enquiry
          </h3>
          <p className="mt-1.5 text-[13px] leading-[18.85px] text-[#5e4e4d]">
            Share your birth details if you have them.
          </p>

          {submittedEnquiry && (
            <div
              role="status"
              className="mt-4 flex items-start gap-3 rounded-[4px] border border-[#c6a15b] bg-[#f4ebe2] px-4 py-3.5 text-[#251418]"
            >
              <span
                className="font-serif-display mt-0.5 text-[18px] leading-none text-[#5a0b1d]"
                aria-hidden="true"
              >
                ✦
              </span>
              <div>
                <p className="font-serif-display text-[22px] font-medium leading-[24px] text-[#5a0b1d]">
                  Submitted Successfully
                </p>
                <p className="mt-1 text-[12px] leading-[17.4px] text-[#5e4e4d]">
                  Thank you for reaching out. Pandit Ji’s practice will review your details and
                  get back to you soon.
                </p>
              </div>
            </div>
          )}

          {serverError && (
            <div
              role="alert"
              className="mt-4 rounded-[3px] border border-rose-200 bg-rose-50 p-3.5 text-[13px] text-rose-800"
            >
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-[15px]">
            <div className="grid gap-[12px] sm:grid-cols-2">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="enquiry-name"
                  className="text-[12px] font-semibold leading-[15px] text-[#251418]"
                >
                  Name <span className="text-[#5a0b1d]">*</span>
                </label>
                <input
                  id="enquiry-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full name"
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                  required
                />
                {fieldErrors.name && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.name}</p>
                )}
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="enquiry-mobile"
                  className="text-[12px] font-semibold leading-[15px] text-[#251418]"
                >
                  Mobile <span className="text-[#5a0b1d]">*</span>
                </label>
                <input
                  id="enquiry-mobile"
                  name="mobile"
                  type="tel"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="+91"
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                  required
                />
                {fieldErrors.mobile && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.mobile}</p>
                )}
              </div>
            </div>

            <div className="grid gap-[12px] sm:grid-cols-2">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="enquiry-email"
                  className="text-[12px] font-semibold leading-[15px] text-[#251418]"
                >
                  Email <span className="text-[#5a0b1d]">*</span>
                </label>
                <input
                  id="enquiry-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                  required
                />
                {fieldErrors.email && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.email}</p>
                )}
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="enquiry-dob"
                  className="text-[12px] font-semibold leading-[15px] text-[#251418]"
                >
                  Date of Birth
                </label>
                <input
                  id="enquiry-dob"
                  name="dob"
                  type="date"
                  value={formData.dob}
                  onChange={handleChange}
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] focus:border-[#5a0b1d] focus:outline-none"
                />
                {fieldErrors.dob && <p className="text-[11px] text-rose-700">{fieldErrors.dob}</p>}
              </div>
            </div>

            <div className="grid gap-[12px] sm:grid-cols-2">
              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="enquiry-birth-time"
                  className="text-[12px] font-semibold leading-[15px] text-[#251418]"
                >
                  Birth Time
                </label>
                <input
                  id="enquiry-birth-time"
                  name="birth_time"
                  type="time"
                  value={formData.birth_time}
                  onChange={handleChange}
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] focus:border-[#5a0b1d] focus:outline-none"
                />
                {fieldErrors.birth_time && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.birth_time}</p>
                )}
              </div>

              <div className="flex flex-col gap-[6px]">
                <label
                  htmlFor="enquiry-birth-place"
                  className="text-[12px] font-semibold leading-[15px] text-[#251418]"
                >
                  Birth Place
                </label>
                <input
                  id="enquiry-birth-place"
                  name="birth_place"
                  type="text"
                  value={formData.birth_place}
                  onChange={handleChange}
                  placeholder="City, state, country"
                  className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
                />
                {fieldErrors.birth_place && (
                  <p className="text-[11px] text-rose-700">{fieldErrors.birth_place}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="enquiry-consultation-type"
                className="text-[12px] font-semibold leading-[15px] text-[#251418]"
              >
                Consultation Type
              </label>
              <select
                id="enquiry-consultation-type"
                name="consultation_type"
                value={formData.consultation_type}
                onChange={handleChange}
                className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] focus:border-[#5a0b1d] focus:outline-none"
              >
                <option value="">Select a consultation</option>
                {CONSULTATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
              {fieldErrors.consultation_type && (
                <p className="text-[11px] text-rose-700">{fieldErrors.consultation_type}</p>
              )}
            </div>

            <div className="flex flex-col gap-[6px]">
              <label
                htmlFor="enquiry-message"
                className="text-[12px] font-semibold leading-[15px] text-[#251418]"
              >
                Message
              </label>
              <textarea
                id="enquiry-message"
                name="message"
                rows={3}
                value={formData.message}
                onChange={handleChange}
                placeholder="What would you like guidance on?"
                className="w-full rounded-[3px] border border-[#ded0c2] bg-white px-[11px] py-[10px] text-[12px] leading-[17.4px] text-[#251418] placeholder:text-[#695b59] focus:border-[#5a0b1d] focus:outline-none"
              />
              {fieldErrors.message && (
                <p className="text-[11px] text-rose-700">{fieldErrors.message}</p>
              )}
            </div>

            <div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex cursor-pointer items-center justify-center gap-[12px] rounded-[3px] bg-[#5a0b1d] px-[19px] py-[13px] text-[13px] font-semibold leading-[15.6px] text-white transition-colors hover:bg-[#430c19] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                <span className="text-[15px] font-normal leading-[16.5px] text-[#e8c58a]" aria-hidden="true">
                  ↗
                </span>
              </button>
            </div>

            <p className="text-[11px] leading-[15.4px] text-[#5e4e4d]">
              Your birth details are for this consultation only.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}

export default EnquirySection;
