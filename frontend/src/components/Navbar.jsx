import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import jyotirVedaEmblem from '../assets/figma/jyotir-veda-emblem.svg';

const NAV_LINKS = [
  { label: 'Home', sectionId: 'hero' },
  { label: 'About', sectionId: 'about' },
  { label: 'Birth Chart', sectionId: 'birth-chart' },
  { label: 'Services', sectionId: 'services' },
  { label: 'FAQs', sectionId: 'faqs' },
  { label: '2027 Rashifal', sectionId: 'rashifal' },
  { label: 'Contact', sectionId: 'enquiry' },
];

function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  function handleSectionClick(sectionId) {
    setIsMobileMenuOpen(false);

    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }

    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#37242a] bg-white">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-5 py-3.5 sm:px-10 lg:h-[76px] lg:px-[96px] lg:py-0">
        <button
          type="button"
          onClick={() => handleSectionClick('hero')}
          className="flex cursor-pointer items-center gap-[10px] text-left"
        >
          <img
            src={jyotirVedaEmblem}
            alt="Jyotir Veda emblem"
            className="h-[37px] w-[37px] shrink-0"
          />
          <div className="flex flex-col gap-px whitespace-nowrap">
            <span className="font-serif-display text-[26px] font-medium leading-[28px] text-[#140c0f] sm:text-[28px]">
              Jyotir Veda
            </span>
            <span className="text-[8px] font-semibold tracking-[1.7px] text-[#c6a15b]">
              VEDIC ASTROLOGY
            </span>
          </div>
        </button>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-[31px] lg:flex">
          {NAV_LINKS.map((item) => (
            <button
              key={item.sectionId}
              type="button"
              onClick={() => handleSectionClick(item.sectionId)}
              className={`cursor-pointer text-[13px] font-semibold leading-[17.55px] transition-colors text-[#140c0f] hover:text-[#c6a15b]`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Desktop CTA */}
        <div className="hidden lg:block">
          <button
            type="button"
            onClick={() => handleSectionClick('enquiry')}
            className="inline-flex cursor-pointer items-center justify-center gap-[10px] rounded-[3px] bg-[#c6a15b] px-[19px] py-[13px] text-[13px] font-semibold leading-[17.55px] text-[#101010] transition-colors hover:bg-[#d4b06b]"
          >
            <span>Book Consultation</span>
            <span className="text-[15px] font-normal leading-[20.25px]" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>

        {/* Mobile single menu toggle button */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-expanded={isMobileMenuOpen}
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-[3px] border border-[#775259] text-[#fffaf3] transition-colors hover:border-[#c6a15b] hover:text-[#c6a15b] lg:hidden"
        >
          {isMobileMenuOpen ? (
            <span className="text-lg leading-none" aria-hidden="true">
              ✕
            </span>
          ) : (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile collapsible menu */}
      {isMobileMenuOpen && (
        <div className="border-t border-[#37242a] bg-[#140c0f] px-5 pb-5 pt-3 sm:px-10 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <button
                key={item.sectionId}
                type="button"
                onClick={() => handleSectionClick(item.sectionId)}
                className={`w-full cursor-pointer rounded-[3px] px-2 py-2.5 text-left text-[14px] font-semibold transition-colors ${item.sectionId === 'hero' && location.pathname === '/'
                  ? 'text-[#c6a15b]'
                  : 'text-[#e5d3cd] hover:bg-[#210c13] hover:text-[#c6a15b]'
                  }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => handleSectionClick('enquiry')}
            className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-[10px] rounded-[3px] bg-[#c6a15b] px-[19px] py-[12px] text-[13px] font-semibold leading-[17.55px] text-[#101010] transition-colors hover:bg-[#d4b06b]"
          >
            <span>Book Consultation</span>
            <span className="text-[15px] font-normal leading-[20.25px]" aria-hidden="true">
              ↗
            </span>
          </button>
        </div>
      )}
    </header>
  );
}

export default Navbar;
