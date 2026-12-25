import { useState } from 'react';
import EnquirySection from '../components/EnquirySection';
import RashifalSection from '../components/RashifalSection';
import BirthChartSection from '../components/BirthChartSection';
import celestialField from '../assets/figma/celestial-field.svg';
import panditPortrait from '../assets/figma/pandit-portrait.png';
import portraitKeyline from '../assets/figma/portrait-keyline.svg';
import panditStudy from '../assets/figma/pandit-study.png';
import portraitInsetBorder from '../assets/figma/portrait-inset-border.svg';
import goldRule from '../assets/figma/gold-rule.svg';
import goldRuleFaq from '../assets/figma/gold-rule-faq.svg';
import serviceKundli from '../assets/figma/service-kundli.svg';
import serviceMarriage from '../assets/figma/service-marriage.svg';
import serviceCareer from '../assets/figma/service-career.svg';
import serviceHoroscope from '../assets/figma/service-horoscope.svg';
import serviceVedic from '../assets/figma/service-vedic.svg';
import serviceNumerology from '../assets/figma/service-numerology.svg';

const SERVICES = [
  {
    index: '01',
    title: 'Kundli Analysis',
    description:
      'Understand the strengths, patterns and planetary placements in your birth chart.',
    icon: serviceKundli,
  },
  {
    index: '02',
    title: 'Marriage Astrology',
    description:
      'Explore compatibility, relationship dynamics and meaningful timing for marriage.',
    icon: serviceMarriage,
  },
  {
    index: '03',
    title: 'Career Guidance',
    description:
      'Reflect on your natural strengths and weigh the timing of important career decisions.',
    icon: serviceCareer,
  },
  {
    index: '04',
    title: 'Horoscope Reading',
    description:
      'Look ahead at planetary transits and the themes they bring to your current phase of life.',
    icon: serviceHoroscope,
  },
  {
    index: '05',
    title: 'Vedic Astrology',
    description:
      'Bring a traditional Jyotish perspective to recurring patterns, transitions and life questions.',
    icon: serviceVedic,
  },
  {
    index: '06',
    title: 'Numerology',
    description:
      'Explore the symbolic meaning of numbers associated with your name and date of birth.',
    icon: serviceNumerology,
  },
];

const FAQS = [
  {
    index: '01',
    question: 'What is Vedic astrology?',
    answer:
      'Vedic astrology, also called Jyotish, is an Indian tradition that interprets planetary positions and cycles. A reading offers a perspective on personal patterns and timing rather than a fixed prediction.',
  },
  {
    index: '02',
    question: 'What does a Kundli analysis include?',
    answer:
      'Pandit Ji reads the planetary placements, houses and major periods in your birth chart. The session focuses on the questions and themes most relevant to you.',
  },
  {
    index: '03',
    question: 'What birth details do I need to share?',
    answer:
      'Please share your birth date, local birth time and birth city. If you’re unsure of the exact time, mention that in your enquiry so Pandit Ji can explain what can still be read.',
  },
  {
    index: '04',
    question: 'How do I book a consultation?',
    answer:
      'Send an enquiry with your preferred consultation type, or reach out by phone or WhatsApp. Pandit Ji’s practice will confirm availability and share session details before you book.',
  },
];

function Home() {
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="bg-white">
      {/* Hero */}
      <section id="hero" className="overflow-hidden bg-[#210c13]">
        <div className="mx-auto flex max-w-[1440px] flex-col lg:flex-row lg:items-center">
          <div className="relative flex flex-1 flex-col gap-[24px] px-5 py-14 sm:px-10 lg:py-[69px] lg:pl-[96px] lg:pr-[30px]">
            <img
              src={celestialField}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute left-0 top-0 h-[660px] w-[730px] max-w-none opacity-90"
            />

            <div className="relative flex items-center gap-[9px] text-[#c6a15b]">
              <span className="font-serif-display text-[14px] font-medium leading-[14px]">✦</span>
              <span className="text-[10px] font-semibold leading-[12px] tracking-[2.25px]">
                PERSONAL VEDIC ASTROLOGY
              </span>
            </div>

            <div className="relative font-serif-display font-medium">
              <h1 className="text-[44px] leading-[1.04] text-[#fffaf3] sm:text-[56px] lg:text-[68px] lg:leading-[65.28px]">
                Discover Your Destiny Through the Wisdom of
              </h1>
              <p className="mt-1 text-[48px] italic leading-[1.04] text-[#c6a15b] sm:text-[62px] lg:text-[74px] lg:leading-[72.52px]">
                Vedic Astrology
              </p>
            </div>

            <p className="relative max-w-[440px] text-[16px] leading-[25.92px] text-[#e5d3cd]">
              Find clarity in your career, relationships, and life decisions with personalised
              guidance rooted in the Vedic tradition.
            </p>

            <div className="relative flex flex-wrap items-center gap-[12px]">
              <button
                type="button"
                onClick={() => scrollToSection('enquiry')}
                className="inline-flex cursor-pointer items-center justify-center gap-[12px] rounded-[3px] bg-[#c6a15b] px-[19px] py-[13px] text-[13px] font-semibold leading-[17.55px] text-[#101010] transition-colors hover:bg-[#d4b06b]"
              >
                <span>Book Consultation</span>
                <span className="text-[15px] font-normal leading-[20.25px]" aria-hidden="true">
                  ↗
                </span>
              </button>

              <button
                type="button"
                onClick={() => scrollToSection('about')}
                className="inline-flex cursor-pointer items-center justify-center rounded-[3px] border border-[#775259] px-[19px] py-[13px] text-[13px] font-semibold leading-[17.55px] text-[#fffaf3] transition-colors hover:border-[#c6a15b] hover:text-[#c6a15b]"
              >
                Know Your Astrologer
              </button>
            </div>
          </div>

          <div className="relative h-[440px] w-full shrink-0 overflow-hidden sm:h-[540px] lg:h-[629px] lg:w-[646px]">
            <img
              src={panditPortrait}
              alt="Pandit Ji, Vedic Astrologer"
              className="h-full w-full object-cover"
            />
            <img
              src={portraitKeyline}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-[26px_28px_26px_26px] h-[calc(100%-52px)] w-[calc(100%-54px)]"
            />
            <div className="absolute bottom-[42px] left-[42px] flex items-center gap-[7px] bg-[#210c13] px-[11px] py-[8px]">
              <span className="font-serif-display text-[10px] font-medium leading-[10px] text-[#c6a15b]">
                ✦
              </span>
              <span className="text-[9px] font-semibold leading-[9px] tracking-[1.7px] text-[#fffaf3]">
                PANDIT JI
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Principles Bar */}
      <section className="bg-[#5a0b1d]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-[22px] sm:px-10 lg:px-[96px]">
          <div className="flex items-center gap-[10px]">
            <span className="font-serif-display text-[18px] font-medium leading-[18px] text-[#c6a15b]">
              ✧
            </span>
            <span className="text-[12px] font-semibold leading-[15.6px] text-[#f1e1d8]">
              Rooted in Vedic tradition
            </span>
          </div>

          <div className="flex items-center gap-[10px]">
            <span className="font-serif-display text-[18px] font-medium leading-[18px] text-[#c6a15b]">
              ◇
            </span>
            <span className="text-[12px] font-semibold leading-[15.6px] text-[#f1e1d8]">
              Private one-to-one consultations
            </span>
          </div>

          <div className="flex items-center gap-[10px]">
            <span className="font-serif-display text-[18px] font-medium leading-[18px] text-[#c6a15b]">
              ✦
            </span>
            <span className="text-[12px] font-semibold leading-[15.6px] text-[#f1e1d8]">
              Personalised practical guidance
            </span>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="bg-[#fffaf3]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-16 sm:px-10 lg:flex-row lg:items-center lg:gap-[82px] lg:px-[96px] lg:py-[106px]">
          <div className="w-full shrink-0 lg:w-[495px]">
            <div className="relative h-[340px] w-full overflow-hidden sm:h-[407px]">
              <img
                src={panditStudy}
                alt="Pandit Ji at his study"
                className="h-full w-full object-cover"
              />
              <img
                src={portraitInsetBorder}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-[16px] h-[calc(100%-32px)] w-[calc(100%-32px)]"
              />
            </div>
            <div className="flex items-center justify-between bg-[#5a0b1d] px-[15px] py-[11px] text-[9px] font-semibold leading-[11.7px]">
              <span className="tracking-[1.7px] text-[#f9eee6]">PANDIT JI</span>
              <span className="tracking-[1.5px] text-[#e1bc78]">VEDIC ASTROLOGER</span>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-[20px]">
            <div className="flex items-center gap-[8px]">
              <img src={goldRule} alt="" className="h-[2px] w-[25px]" />
              <span className="text-[10px] font-semibold leading-[12px] tracking-[2.05px] text-[#87662d]">
                THE ASTROLOGER
              </span>
            </div>

            <h2 className="font-serif-display text-[44px] font-medium leading-[1.04] text-[#251418] sm:text-[54px] lg:text-[61px] lg:leading-[59.78px]">
              Meet Your Astrologer
            </h2>

            <p className="font-serif-display text-[30px] font-medium italic leading-[34px] text-[#5a0b1d] sm:text-[34px]">
              Pandit Ji
            </p>

            <p className="text-[16px] leading-[26.4px] text-[#5e4e4d]">
              Pandit Ji draws on the Vedic tradition to help you make sense of life’s turning
              points. He explains what he sees in your chart in plain language and leaves space for
              your questions.
            </p>

            <p className="text-[15px] leading-[24px] text-[#5e4e4d]">
              His practice centres on birth charts, relationship compatibility and the timing of
              important decisions.
            </p>

            <div className="h-px w-full bg-[#e6d7c8]" />

            <div className="grid gap-4 font-semibold sm:grid-cols-3">
              <div className="flex flex-col gap-[5px]">
                <span className="text-[9px] leading-[10.8px] tracking-[1.25px] text-[#87662d]">
                  EXPERIENCE
                </span>
                <span className="text-[13px] leading-[17.55px] text-[#251418]">
                  20+ Years of Practice
                </span>
              </div>
              <div className="flex flex-col gap-[5px]">
                <span className="text-[9px] leading-[10.8px] tracking-[1.25px] text-[#87662d]">
                  EXPERTISE
                </span>
                <span className="text-[13px] leading-[17.55px] text-[#251418]">
                  Kundli &amp; planetary timing
                </span>
              </div>
              <div className="flex flex-col gap-[5px]">
                <span className="text-[9px] leading-[10.8px] tracking-[1.25px] text-[#87662d]">
                  QUALIFICATIONS
                </span>
                <span className="text-[13px] leading-[17.55px] text-[#251418]">
                  Jyotish Acharya
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Instant Birth Chart Section (right after About) */}
      <BirthChartSection />

      {/* Services Section */}
      <section id="services" className="bg-[#f4ebe2]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-[42px] px-5 py-16 sm:px-10 lg:p-[96px]">
          <div className="flex flex-col items-center gap-[12px] text-center">
            <div className="flex items-center gap-[8px]">
              <img src={goldRule} alt="" className="h-[2px] w-[25px]" />
              <span className="text-[10px] font-semibold leading-[12px] tracking-[2.05px] text-[#87662d]">
                AREAS OF GUIDANCE
              </span>
            </div>

            <h2 className="font-serif-display text-[44px] font-medium leading-[1.04] text-[#251418] sm:text-[56px] lg:text-[63px] lg:leading-[63px]">
              Astrology Services
            </h2>

            <p className="text-[16px] leading-[25.6px] text-[#5e4e4d]">
              Choose the reading that speaks to the questions you’re facing.
            </p>
          </div>

          <div className="grid gap-[16px] md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <div
                key={service.index}
                className="flex min-h-[181px] flex-col gap-[15px] rounded-[4px] border border-[#e6d7c8] bg-[#fffdf8] px-[27px] py-[24px] transition-colors hover:border-[#c6a15b]"
              >
                <div className="flex items-center justify-between">
                  <div className="rounded-[30px] bg-[#f3e9dc] p-[7px]">
                    <img
                      src={service.icon}
                      alt={service.title}
                      className="h-[32px] w-[32px]"
                    />
                  </div>
                  <span className="text-[11px] font-semibold leading-[11px] tracking-[1px] text-[#87662d]">
                    {service.index}
                  </span>
                </div>

                <h3 className="font-serif-display text-[30px] font-medium leading-[32px] text-[#5a0b1d] sm:text-[32px]">
                  {service.title}
                </h3>

                <p className="text-[14px] leading-[21.7px] text-[#5e4e4d]">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs Section */}
      <section id="faqs" className="bg-[#fffaf3]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-5 py-16 sm:px-10 lg:flex-row lg:items-start lg:gap-[72px] lg:p-[96px]">
          <div className="flex flex-col gap-[12px] lg:w-[395px] lg:shrink-0">
            <div className="flex items-center gap-[8px]">
              <img src={goldRuleFaq} alt="" className="h-[2px] w-[25px]" />
              <span className="text-[10px] font-semibold leading-[12px] tracking-[2.1px] text-[#87662d]">
                BEFORE YOU BOOK
              </span>
            </div>

            <h2 className="font-serif-display text-[44px] font-medium leading-[1.04] text-[#251418] sm:text-[52px] lg:text-[55px] lg:leading-[56px]">
              Frequently Asked Questions
            </h2>

            <p className="text-[15px] leading-[24px] text-[#5e4e4d]">
              What to expect from a reading and how to get ready for yours.
            </p>
          </div>

          <div className="flex-1 divide-y divide-[#ded0c2] border-y border-[#ded0c2]">
            {FAQS.map((faq, idx) => {
              const isExpanded = openFaqIndex === idx;
              return (
                <div key={faq.index}>
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    onClick={() => setOpenFaqIndex(isExpanded ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center gap-[14px] py-[17px] text-left"
                  >
                    <span className="text-[10px] font-semibold leading-[11px] tracking-[1px] text-[#87662d]">
                      {faq.index}
                    </span>
                    <span className="flex-1 text-[16px] font-semibold leading-[21.6px] text-[#251418]">
                      {faq.question}
                    </span>
                    <span className="rounded-[20px] bg-[#f1e5d7] px-[8px] py-[3px] text-[16px] leading-[20.8px] text-[#5a0b1d]">
                      {isExpanded ? '−' : '+'}
                    </span>
                  </button>
                  {isExpanded && (
                    <div className="pb-[19px] pl-[32px] pr-[24px] sm:pr-[52px]">
                      <p className="text-[14px] leading-[22.4px] text-[#5e4e4d]">{faq.answer}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2027 Rashifal Section */}
      <RashifalSection />

      {/* Consultation Enquiry Section */}
      <EnquirySection />
    </div>
  );
}

export default Home;
