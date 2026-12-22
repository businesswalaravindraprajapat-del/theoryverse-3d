export const SITE_CONFIG = {
  brandName: 'TheoryVerse 3D',
  taglineEn: 'Explore Quantum, Biology & AI through Interactive 3D Models',
  taglineHi: 'क्वांटम, बायोलॉजी और AI को इंटरैक्टिव 3D मॉडल से आसान भाषा में समझें',
  githubOwner: 'businesswalaravindraprajapat-del',
  githubRepo: 'theoryverse-3d',
  branch: 'main',
  dailyPublishTimeIST: '11:30 AM IST (06:00 UTC)',
  // Monetization / Support config — replace with your live Razorpay/Stripe/UPI link when ready
  support: {
    enabled: true,
    razorpayLink: '',
    stripeLink: '',
    upiId: '',
    buyMeACoffeeUrl: '',
    email: ''
  }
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
