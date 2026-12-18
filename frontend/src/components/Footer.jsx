import { Link, useLocation, useNavigate } from 'react-router-dom';
import celestialEmblem from '../assets/figma/celestial-emblem.svg';

function Footer() {
  const location = useLocation();
  const navigate = useNavigate();

  function handleBackToTop() {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 60);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <footer className="bg-white text-[#140c0f]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-[17px] px-5 py-[27px] sm:px-10 lg:px-[96px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-[8px]">
            <img
              src={celestialEmblem}
              alt="Celestial emblem"
              className="h-[18px] w-[18px] shrink-0"
            />
            <span className="font-serif-display text-[25px] font-medium leading-[25px] text-[#140c0f]">
              Jyotir Veda
            </span>
          </div>

          <p className="text-[12px] leading-[16.8px] text-[#140c0f]">
            Vedic astrology · Private consultations
          </p>
        </div>

        <div className="h-px w-full bg-[#423135]" />

        <div className="flex flex-wrap items-center justify-end gap-3 text-[11px] leading-[15.4px]">

          <button
            type="button"
            onClick={handleBackToTop}
            className="cursor-pointer font-semibold text-[#140c0f] transition-colors "
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
