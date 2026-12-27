export const SITE_CONFIG = {
  brandName: 'TheoryVerse 3D',
  brandTag: 'Models & Blueprints',
  siteUrl: 'https://businesswalaravindraprajapat-del.github.io/theoryverse-3d',
  taglineEn: 'Photorealistic 3D Models, CAD Blueprints & Full Engineering Specs — House, Car & Electronics',
  taglineHi: 'हाउस, कार और इलेक्ट्रॉनिक्स के रियलिस्टिक 3D मॉडल, ब्लूप्रिंट और पूरी टेक्निकल डिटेल्स',
  githubOwner: 'businesswalaravindraprajapat-del',
  githubRepo: 'theoryverse-3d',
  branch: 'main',
  dailyPublishTimeIST: '11:30 AM IST (06:00 UTC)',

  // Contact & Proposals — fill in your real business email or Formspree endpoint to receive orders/proposals
  business: {
    contactEmail: '',
    whatsappNumber: '917014208275', // Direct owner WhatsApp for UPI receipts & custom blueprint requests
    formEndpoint: '',
    twitterHandle: '',
    youtubeUrl: '',
    instagramUrl: 'https://www.instagram.com/examgurushorts/',
    instagramHandle: '@examgurushorts'
  },

  // Analytics & Search Growth
  analytics: {
    ga4MeasurementId: '',
    googleSiteVerification: ''
  },

  // Google / Gmail Sign-In (Google Identity Services — official OAuth 2.0)
  // Paste your free OAuth 2.0 Web Client ID from Google Cloud Console:
  // Authorized JavaScript Origin: https://businesswalaravindraprajapat-del.github.io
  auth: {
    googleClientId: '' // e.g. '1234567890-abcdefg.apps.googleusercontent.com'
  },

  // Google AdSense — automatically stays hidden until approved Publisher ID is added
  ads: {
    enabled: false,
    adsenseClientId: '',
    slots: {
      inArticle: '',
      sidebar: '',
      homeFeed: ''
    }
  },

  // Live Monetization / UPI Storefront Checkout
  support: {
    enabled: true,
    razorpayLink: '',
    stripeLink: '',
    upiId: '7014208275@axl',
    merchantName: 'TheoryVerse 3D Store',
    buyMeACoffeeUrl: ''
  },

  // All-Access Bundle Offer (Save ~50% across all Pro + Master models)
  bundle: {
    id: 'bundle-all-access',
    titleEn: 'Complete CEO Master Engineering Bundle',
    titleHi: 'कम्प्लीट मास्टर इंजीनियरिंग बंडल (सभी मॉडल)',
    priceInr: 2499,
    originalPriceInr: 5394,
    discountLabel: '54% OFF',
    descEn: 'Instant access plan covering every House, Car, and Electronics Pro/Master 3D model, full CAD blueprint sheet, BOM schedule, and commercial license.',
    descHi: 'सभी हाउस, कार और इलेक्ट्रॉनिक्स Pro/Master 3D मॉडल, पूरे ब्लूप्रिंट, BOM मटेरियल लिस्ट और कमर्शियल लाइसेंस का एक साथ पैक।'
  },

  // Sponsorship rate card shown on #/partner
  sponsorTiers: [
    {
      id: 'article-sponsor',
      nameEn: '3D Product / Article Sponsor',
      nameHi: '3D प्रोडक्ट / लेख प्रायोजक',
      priceLabel: '₹4,999 / post',
      descEn: 'Your brand featured cleanly inside 1 interactive Hindi + English 3D showcase or theory post.',
      descHi: '1 इंटरैक्टिव हिंदी + इंग्लिश 3D मॉडल या थ्योरी लेख में आपके ब्रांड का प्रमुख उल्लेख।'
    },
    {
      id: 'custom-3d-theory',
      nameEn: 'Custom 3D Model + Blueprint Build',
      nameHi: 'कस्टम 3D मॉडल और ब्लूप्रिंट',
      priceLabel: '₹14,999 / project',
      descEn: 'Bespoke Three.js interactive 3D model + engineering SVG blueprint for your house, vehicle, or PCB product.',
      descHi: 'आपके घर, वाहन या इलेक्ट्रॉनिक प्रोडक्ट के लिए खास इंटरैक्टिव 3D मॉडल और ब्लूप्रिंट।'
    },
    {
      id: 'monthly-partner',
      nameEn: 'Monthly Homepage Partner',
      nameHi: 'मासिक होमपेज पार्टनर',
      priceLabel: '₹19,999 / month',
      descEn: 'Prime featured placement across the marketplace homepage, daily auto-releases, and RSS feed.',
      descHi: 'होमपेज, डेली ऑटो रिलीज़ और RSS फ़ीड पर पूरे महीने मुख्य स्थान।'
    }
  ]
};

export const MARKET_CATEGORIES = {
  all: {
    id: 'all',
    labelEn: 'All Models',
    labelHi: 'सभी मॉडल',
    color: '#22d3ee',
    accent: '#a78bfa'
  },
  house: {
    id: 'house',
    labelEn: 'Architecture & House',
    labelHi: 'हाउस और आर्किटेक्चर',
    color: '#38bdf8',
    accent: '#34d399',
    glow: 'rgba(56, 189, 248, 0.24)'
  },
  car: {
    id: 'car',
    labelEn: 'Cars & EV Vehicles',
    labelHi: 'कार और EV वाहन',
    color: '#f59e0b',
    accent: '#fb7185',
    glow: 'rgba(245, 158, 11, 0.24)'
  },
  electronics: {
    id: 'electronics',
    labelEn: 'Electronics & PCB',
    labelHi: 'इलेक्ट्रॉनिक्स और PCB',
    color: '#34d399',
    accent: '#818cf8',
    glow: 'rgba(52, 211, 153, 0.24)'
  },
  engines: {
    id: 'engines',
    labelEn: 'New Engines & Turbines',
    labelHi: 'नए इंजन और टर्बाइन',
    color: '#fb7185',
    accent: '#f59e0b',
    glow: 'rgba(251, 113, 133, 0.24)'
  },
  aerospace: {
    id: 'aerospace',
    labelEn: 'Rockets & Space',
    labelHi: 'रॉकेट और स्पेस',
    color: '#818cf8',
    accent: '#22d3ee',
    glow: 'rgba(129, 140, 248, 0.24)'
  },
  fusion: {
    id: 'fusion',
    labelEn: 'Fusion & Future Energy',
    labelHi: 'फ़्यूज़न और फ्यूचर एनर्जी',
    color: '#e879f9',
    accent: '#22d3ee',
    glow: 'rgba(232, 121, 249, 0.24)'
  },
  water: {
    id: 'water',
    labelEn: 'RO & Clean Water',
    labelHi: 'RO और वाटर मशीन',
    color: '#06b6d4',
    accent: '#34d399',
    glow: 'rgba(6, 182, 212, 0.24)'
  },
  robotics: {
    id: 'robotics',
    labelEn: 'Robots & Machines',
    labelHi: 'रोबोट और स्मार्ट मशीनें',
    color: '#f472b6',
    accent: '#38bdf8',
    glow: 'rgba(244, 114, 182, 0.24)'
  }
};

// CEO-configurable dynamic AI blueprint pricing rules
export const AI_PRICING_CONFIG = {
  blueprintPercentOfBuildCost: 1.0, // Default: 1% of estimated build cost (editable inside CEO Hub!)
  minBlueprintPriceInr: 499,
  maxBlueprintPriceInr: 500000,
  presets: [
    { id: 'affordable', label: '1% (Affordable)', value: 1.0 },
    { id: 'tenth', label: '10% (1/10th Cost)', value: 10.0 },
    { id: 'pro', label: '2.5% (Pro Margin)', value: 2.5 }
  ]
};

export const TIER_META = {
  free: {
    id: 'free',
    labelEn: 'FREE STARTER',
    labelHi: 'फ़्री स्टार्टर',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.14)',
    border: 'rgba(52, 211, 153, 0.42)'
  },
  pro: {
    id: 'pro',
    labelEn: 'PRO BLUEPRINT',
    labelHi: 'PRO ब्लूप्रिंट',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.14)',
    border: 'rgba(56, 189, 248, 0.45)'
  },
  master: {
    id: 'master',
    labelEn: 'MASTER ENGINEERING',
    labelHi: 'MASTER इंजीनियरिंग',
    color: '#fbbf24',
    bg: 'rgba(251, 191, 36, 0.15)',
    border: 'rgba(251, 191, 36, 0.48)'
  }
};

// Preserved for Science Theories Lab (#/theories & #/theory/:slug)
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
