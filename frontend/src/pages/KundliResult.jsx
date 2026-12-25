import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchBirthChartByToken } from '../services/birthChartService';
import KundliReportView from '../components/KundliReportView';
import goldRuleEnquiry from '../assets/figma/gold-rule-enquiry.svg';

function KundliResult() {
  const { reportToken } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchBirthChartByToken(reportToken)
      .then((data) => {
        if (active) setReport(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err.response?.data?.message || 'Unable to load your personalized Kundli report.'
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reportToken]);

  return (
    <div className="bg-[#fffaf3] pb-16">
      <div className="border-b border-[#37242a] bg-[#210c13] px-5 py-12 text-[#fffaf3] sm:px-10 lg:px-[96px]">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex items-center gap-2">
            <img src={goldRuleEnquiry} alt="" className="h-[2px] w-[24px]" />
            <span className="text-[10px] font-semibold tracking-[2px] text-[#c6a15b]">
              JYOTIR VEDA · JANMA KUNDLI
            </span>
          </div>
          <h1 className="font-serif-display mt-2 text-[42px] font-medium leading-[1.06] sm:text-[52px]">
            Your Personalized Kundli
          </h1>
          <p className="mt-2 max-w-2xl text-[15px] text-[#e5d3cd]">
            Explore your birth chart and discover your astrological profile.
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-[1440px] px-5 pt-8 sm:px-10 lg:px-[96px]">
        {loading ? (
          <div className="rounded-[5px] border border-[#e6d7c8] bg-[#fffdf8] p-10 text-center text-sm font-medium text-[#5e4e4d]">
            Loading your personalized Kundli...
          </div>
        ) : error ? (
          <div className="rounded-[5px] border border-rose-300 bg-rose-50 p-8 text-center">
            <p className="text-sm font-medium text-rose-900">{error}</p>
            <Link
              to="/"
              className="mt-4 inline-block rounded-[3px] bg-[#5a0b1d] px-4 py-2 text-xs font-semibold text-white"
            >
              Return Home
            </Link>
          </div>
        ) : (
          <KundliReportView report={report} showConsultCta />
        )}
      </div>
    </div>
  );
}

export default KundliResult;
