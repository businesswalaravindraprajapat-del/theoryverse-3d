export const SITE_CONFIG = {
  brandName: 'TheoryVerse 3D',
  siteUrl: 'https://businesswalaravindraprajapat-del.github.io/theoryverse-3d',
  taglineEn: 'Explore Quantum, Biology & AI through Interactive 3D Models',
  taglineHi: 'क्वांटम, बायोलॉजी और AI को इंटरैक्टिव 3D मॉडल से आसान भाषा में समझें',
  githubOwner: 'businesswalaravindraprajapat-del',
  githubRepo: 'theoryverse-3d',
  branch: 'main',
  dailyPublishTimeIST: '11:30 AM IST (06:00 UTC)',

  // Contact & Proposals — fill in your real business email or Formspree endpoint to receive proposals automatically
  business: {
    contactEmail: '', // e.g. 'hello@theoryverse.in'
    formEndpoint: '', // e.g. 'https://formspree.io/f/xxxxxxx' or Web3Forms endpoint
    twitterHandle: '',
    youtubeUrl: '',
    instagramUrl: ''
  },

  // Analytics & Search Growth — paste IDs when ready to track live views & submit to Google
  analytics: {
    ga4MeasurementId: '', // e.g. 'G-XXXXXXXXXX'
    googleSiteVerification: '' // Search Console meta verification code
  },

  // Google AdSense — automatically stays hidden until you add your approved Publisher ID
  ads: {
    enabled: false,
    adsenseClientId: '', // e.g. 'ca-pub-1234567890123456'
    slots: {
      inArticle: '',
      sidebar: '',
      homeFeed: ''
    }
  },

  // Monetization / Support config — live UPI configured; add Razorpay/Stripe/BMC anytime
  support: {
    enabled: true,
    razorpayLink: '',
    stripeLink: '',
    upiId: '7014208275@axl',
    buyMeACoffeeUrl: ''
  },

  // Sponsorship rate card shown on #/partner (editable anytime)
  sponsorTiers: [
    {
      id: 'article-sponsor',
      nameEn: '3D Article Sponsor',
      nameHi: '3D लेख प्रायोजक',
      priceLabel: '₹4,999 / post',
      descEn: 'Your brand featured cleanly inside 1 interactive Hindi + English 3D theory blog post.',
      descHi: '1 इंटरैक्टिव हिंदी + इंग्लिश 3D थ्योरी लेख में आपके ब्रांड का प्रमुख उल्लेख।'
    },
    {
      id: 'custom-3d-theory',
      nameEn: 'Custom Interactive 3D Build',
      nameHi: 'कस्टम 3D थ्योरी निर्माण',
      priceLabel: '₹14,999 / project',
      descEn: 'Bespoke Three.js interactive 3D explainer model explaining your product, tech, or concept.',
      descHi: 'आपके प्रोडक्ट या तकनीक को समझाने के लिए खास इंटरैक्टिव 3D मॉडल।'
    },
    {
      id: 'monthly-partner',
      nameEn: 'Monthly Homepage Partner',
      nameHi: 'मासिक होमपेज पार्टनर',
      priceLabel: '₹19,999 / month',
      descEn: 'Prime featured placement across the homepage, daily auto-published posts, and RSS newsletter.',
      descHi: 'होमपेज, डेली पोस्ट और RSS फ़ीड पर पूरे महीने मुख्य स्थान।'
    }
  ]
};

export const CATEGORIES = {
  all: {
    id: 'all',
    labelEn: 'All Theories',
    labelHi: 'सभी थ्योरी',
    color: '#22d3ee',
    accent: '#a78bfa'
  },
  quantum: {
    id: 'quantum',
    labelEn: 'Quantum Physics',
    labelHi: 'क्वांटम फ़िज़िक्स',
    color: '#22d3ee',
    accent: '#a78bfa',
    glow: 'rgba(34, 211, 238, 0.25)'
  },
  biology: {
    id: 'biology',
    labelEn: 'Human Body & Biology',
    labelHi: 'मानव शरीर और बायोलॉजी',
    color: '#34d399',
    accent: '#fb7185',
    glow: 'rgba(52, 211, 153, 0.25)'
  },
  ai: {
    id: 'ai',
    labelEn: 'Technology & AI',
    labelHi: 'टेक्नोलॉजी और AI',
    color: '#fbbf24',
    accent: '#818cf8',
    glow: 'rgba(251, 191, 36, 0.25)'
  }
};

export const MODEL_TYPES = [
  { id: 'entanglement', labelEn: 'Quantum Entanglement Pair', labelHi: 'क्वांटम उलझाव जोड़ी' },
  { id: 'bloch', labelEn: 'Qubit Bloch Sphere', labelHi: 'क्यूबिट ब्लॉक स्फीयर' },
  { id: 'dna', labelEn: 'DNA Double Helix', labelHi: 'डीएनए डबल हेलिक्स' },
  { id: 'neuron', labelEn: 'Brain Neuron & Synapse', labelHi: 'न्यूरॉन और साइनैप्स' },
  { id: 'neural', labelEn: 'AI Transformer Attention', labelHi: 'AI ट्रांसफ़ॉर्मर नेटवर्क' },
  { id: 'atom', labelEn: 'Quantum Atom Orbitals', labelHi: 'क्वांटम परमाणु ऑर्बिटल्स' }
];
