export const WELCOME_MESSAGE =
  "Namaste! 🙏 Welcome to Jyotir Veda. I can help you understand our website, services, and basic astrology concepts. How can I assist you today?";

export const SUGGESTED_CATEGORIES = [
  {
    title: 'Website Assistance',
    questions: [
      'What services does Jyotir Veda provide?',
      'How can I book a consultation?',
      'What details are required for consultation?',
      'How can I contact Pandit Ji?',
    ],
  },
  {
    title: 'Basic Astrology',
    questions: [
      'What is Vedic Astrology?',
      'What is a Kundli?',
      'What is Lagna?',
      'What are the nine Grahas?',
    ],
  },
];

const CONSULTATION_ACTION = {
  type: 'consultation',
  label: 'Get Personal Consultation',
  url: '/#enquiry',
};

const RULES = [
  {
    keywords: [
      'predict',
      'prediction',
      'future',
      'rashi',
      'rashis',
      'zodiac',
      'married',
      'marry',
      'government job',
      'govt job',
      'naukri',
      'shadi',
      'shaadi',
      'bhavishya',
      'love life',
      'partner',
      'spouse',
      'when will i',
      'will i get',
      'my chart',
      'my kundli',
      'my horoscope',
      'foreign',
      'salary',
      'wealth',
      'health issue',
    ],
    reply:
      'Personalised predictions, Rashi readings, and future guidance require an individual review of your birth chart by Pandit Ji. Please fill out our Consultation Enquiry form, and Pandit Ji will connect with you.',
    action: CONSULTATION_ACTION,
  },
  {
    keywords: ['service', 'services', 'offer', 'provide', 'readings', 'what do you do'],
    reply:
      'Jyotir Veda offers 6 core services:\n• Kundli Analysis\n• Marriage Astrology\n• Career Guidance\n• Horoscope Reading\n• Vedic Astrology\n• Numerology\n\nYou can request any of these through our Consultation Enquiry form.',
    action: CONSULTATION_ACTION,
  },
  {
    keywords: ['book', 'appointment', 'schedule', 'consult', 'consultation', 'how to'],
    reply:
      'Booking a private one-to-one consultation is simple: fill out the Consultation Enquiry form on our website with your contact and birth details, or reach out via Phone/WhatsApp. Pandit Ji’s practice will confirm availability and session details.',
    action: CONSULTATION_ACTION,
  },
  {
    keywords: ['detail', 'details', 'required', 'need to share', 'birth time', 'dob'],
    reply:
      'To submit an enquiry, only your Name, Mobile number, and Email are required. Sharing your Date of Birth, Birth Time, Birth Place, and Consultation Type helps Pandit Ji prepare—if you are unsure of your exact birth time, just mention it in your message.',
  },
  {
    keywords: ['contact', 'phone', 'whatsapp', 'email', 'address', 'location', 'reach'],
    reply:
      'You can reach Pandit Ji’s practice directly:\n• Phone / WhatsApp: +91 98765 43210\n• Email: consult@jyotirveda.in\n• Location: Jaipur, Rajasthan, India\n\nOr simply submit the Consultation Enquiry form on this page.',
    action: CONSULTATION_ACTION,
  },
  {
    keywords: ['pandit', 'astrologer', 'who', 'about', 'experience', 'qualification'],
    reply:
      'Pandit Ji is a traditional Vedic Astrologer (Jyotish Acharya) with 20+ years of practice, specialising in Kundli analysis, relationship compatibility, and planetary timing—explained in clear, plain language.',
  },
  {
    keywords: ['vedic astrology', 'jyotish'],
    reply:
      'Vedic astrology (Jyotish) is a traditional Indian system that studies planetary positions and cycles to offer perspective on life patterns and timing, rather than fixed predictions.',
  },
  {
    keywords: ['kundli', 'birth chart', 'janam kundli'],
    reply:
      'A Kundli (birth chart) is a celestial map of the sky at the exact date, time, and place of your birth, showing planetary placements and houses used in Vedic astrology.',
  },
  {
    keywords: ['lagna', 'ascendant'],
    reply:
      'Lagna (Ascendant) is the zodiac sign rising on the eastern horizon at the moment of birth. It forms the first house of a Kundli and sets the foundation for the entire chart.',
  },
  {
    keywords: ['graha', 'grahas', 'planet', 'planets', 'navagraha'],
    reply:
      'In Vedic astrology, the nine Grahas (Navagraha) are Surya (Sun), Chandra (Moon), Mangala (Mars), Budha (Mercury), Guru (Jupiter), Shukra (Venus), Shani (Saturn), Rahu, and Ketu.',
  },
  {
    keywords: ['nakshatra', 'nakshatras', 'star'],
    reply:
      'Nakshatras are 27 lunar mansions (constellations) along the Moon’s path in Vedic astrology, used to understand finer planetary nuances and timing.',
  },
  {
    keywords: ['house', 'houses', 'bhava'],
    reply:
      'A Kundli is divided into 12 houses (Bhavas), each representing different areas of life such as self, family, career, relationships, and spirituality.',
  },
  {
    keywords: ['hi', 'hello', 'namaste', 'hey'],
    reply:
      'Namaste! 🙏 How can I help you today? You can ask about Jyotir Veda’s services, how to book a consultation, or basic Vedic astrology concepts.',
  },
];

/**
 * Matches a user message against predefined site & basic astrology rules.
 * @param {string} rawText
 * @returns {{ reply: string, action?: { type: string, label: string, url: string } }}
 */
export function getBotResponse(rawText) {
  const text = rawText.trim().toLowerCase();

  for (const rule of RULES) {
    if (rule.keywords.some((kw) => text.includes(kw))) {
      return {
        reply: rule.reply,
        ...(rule.action ? { action: rule.action } : {}),
      };
    }
  }

  return {
    reply:
      'Namaste! How can I help you today? You can ask me about Jyotir Veda’s services, how to book a consultation, or basic Vedic astrology concepts.',
  };
}
