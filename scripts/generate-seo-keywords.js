// Script to generate all 300+ SEO keywords from user requirements
const fs = require('fs');
const path = require('path');

// Keywords data from user requirements
const keywordsList = [
  // Access Control Panel
  "Buy access control panel online",
  "Purchase access control panel",
  "Affordable access control panel",
  "Cheap access control panel for office",
  "Hard-to-find access control panel",
  "Refurbished access control panel at best price",
  "Low-cost refurbished access control panel",
  "Rare refurbished access control panel",
  "Access control panel repair service",
  "Repair access control panel",
  "Fix access control panel",
  "Emergency access control panel repair",
  "Access control panel replacement",
  "Obsolete access control panel available",
  "Discontinued access control panel",
  "Special demand access control panel",
  
  // Door Reader
  "Buy door reader online",
  "Purchase RFID card reader",
  "Affordable door reader",
  "Cheap card reader for office",
  "Hard-to-find door reader",
  "Refurbished door reader at best price",
  "Low-cost refurbished RFID reader",
  "Rare refurbished door reader",
  "Door reader repair service",
  "Repair RFID reader",
  "Fix door reader",
  "Emergency door reader repair",
  "Door reader replacement",
  "Obsolete door reader available",
  "Discontinued RFID reader",
  "Special demand door reader",
  
  // Biometric Scanner
  "Buy biometric scanner online",
  "Purchase fingerprint scanner",
  "Affordable biometric scanner",
  "Cheap fingerprint scanner for office",
  "Hard-to-find biometric scanner",
  "Refurbished biometric scanner at best price",
  "Low-cost refurbished fingerprint scanner",
  "Rare refurbished biometric scanner",
  "Biometric scanner repair service",
  "Repair fingerprint scanner",
  "Fix biometric scanner",
  "Emergency biometric scanner repair",
  "Biometric scanner replacement",
  "Obsolete biometric scanner available",
  "Discontinued fingerprint scanner",
  "Special demand biometric scanner",
  
  // Attendance Machine
  "Buy attendance machine online",
  "Purchase attendance terminal",
  "Affordable attendance machine",
  "Cheap attendance terminal for office",
  "Hard-to-find attendance machine",
  "Refurbished attendance terminal at best price",
  "Low-cost refurbished attendance machine",
  "Rare refurbished attendance terminal",
  "Attendance machine repair service",
  "Repair attendance terminal",
  "Fix attendance machine",
  "Emergency attendance terminal repair",
  "Attendance machine replacement",
  "Obsolete attendance terminal available",
  "Discontinued attendance machine",
  "Special demand attendance terminal",
  
  // Smoke Detector
  "Buy smoke detector online",
  "Purchase fire alarm smoke sensor",
  "Affordable smoke detector",
  "Cheap smoke sensor for fire safety",
  "Hard-to-find smoke detector",
  "Refurbished smoke detector at best price",
  "Low-cost refurbished smoke sensor",
  "Rare refurbished smoke detector",
  "Smoke detector repair service",
  "Repair smoke sensor",
  "Fix fire alarm smoke detector",
  "Emergency smoke detector repair",
  "Smoke detector replacement",
  "Smoke detector rental",
  "Rent smoke detector",
  "Temporary smoke sensor",
  "Rare smoke detector for rent",
  "Obsolete smoke detector available",
  "Discontinued smoke detector",
  "Special demand smoke detector",
  
  // Heat Detector
  "Buy heat detector online",
  "Purchase fire alarm heat sensor",
  "Affordable heat detector",
  "Cheap heat sensor for fire safety",
  "Hard-to-find heat detector",
  "Refurbished heat detector at best price",
  "Low-cost refurbished heat sensor",
  "Rare refurbished heat detector",
  "Heat detector repair service",
  "Repair heat sensor",
  "Fix fire alarm heat detector",
  "Emergency heat detector repair",
  "Heat detector replacement",
  "Heat detector rental",
  "Rent heat detector",
  "Temporary heat sensor",
  "Rare heat detector for rent",
  "Obsolete heat detector available",
  "Discontinued heat detector",
  "Special demand heat detector",
  
  // CCTV Camera
  "Buy CCTV camera online",
  "Purchase IP camera",
  "Affordable CCTV camera",
  "Cheap security camera",
  "Hard-to-find CCTV camera",
  "Refurbished CCTV camera at best price",
  "Low-cost refurbished security camera",
  "Rare refurbished CCTV camera",
  "CCTV repair service",
  "Repair IP camera",
  "Fix security camera",
  "Emergency CCTV repair",
  "CCTV replacement",
  "CCTV rental",
  "Rent IP camera",
  "Temporary CCTV camera",
  "Rare CCTV camera for rent",
  "Obsolete CCTV camera available",
  "Discontinued IP camera",
  "Special demand CCTV camera",
  
  // DVR/NVR
  "Buy DVR/NVR online",
  "Purchase DVR/NVR",
  "Affordable DVR",
  "Cheap NVR",
  "Hard-to-find DVR/NVR",
  "Refurbished DVR/NVR at best price",
  "Low-cost refurbished NVR",
  "Rare refurbished DVR/NVR",
  "DVR/NVR repair service",
  "Repair DVR/NVR",
  "Fix DVR/NVR",
  "Emergency DVR/NVR repair",
  "DVR/NVR replacement",
  "DVR/NVR rental",
  "Rent DVR/NVR",
  "Temporary DVR/NVR",
  "Rare DVR/NVR for rent",
  "Obsolete DVR/NVR available",
  "Discontinued DVR/NVR",
  "Special demand DVR/NVR",
  
  // Conference Microphone
  "Buy conference microphone online",
  "Purchase conference mic",
  "Affordable conference microphone",
  "Cheap conference microphone for meeting room",
  "Hard-to-find conference microphone",
  "Refurbished conference mic at best price",
  "Low-cost refurbished conference microphone",
  "Rare refurbished conference microphone",
  "Conference mic repair service",
  "Repair conference microphone",
  "Fix conference mic",
  "Emergency conference mic repair",
  "Conference microphone replacement",
  "Conference mic rental",
  "Rent conference microphone",
  "Temporary conference mic",
  "Rare conference microphone for rent",
  "Obsolete conference microphone available",
  "Discontinued conference microphone",
  "Special demand conference microphone",
  
  // PA Speaker
  "Buy PA speaker online",
  "Purchase conference speaker",
  "Affordable speaker system",
  "Cheap PA speaker for meeting room",
  "Hard-to-find speaker",
  "Refurbished PA speaker at best price",
  "Low-cost refurbished speaker",
  "Rare refurbished conference speaker",
  "Speaker repair service",
  "Repair PA speaker",
  "Fix conference speaker",
  "Emergency speaker repair",
  "Speaker replacement",
  "Speaker rental",
  "Rent PA speaker",
  "Temporary conference speaker",
  "Rare speaker for rent",
  "Obsolete PA speaker available",
  "Discontinued speaker",
  "Special demand PA speaker",
  
  // Audio Mixer
  "Buy audio mixer online",
  "Purchase DSP mixer",
  "Affordable audio mixer",
  "Cheap DSP for conference room",
  "Hard-to-find audio mixer",
  "Refurbished audio mixer at best price",
  "Low-cost refurbished DSP",
  "Rare refurbished audio mixer",
  "Audio mixer repair service",
  "Repair DSP mixer",
  "Fix audio mixer",
  "Emergency mixer repair",
  "Audio mixer replacement",
  "Audio mixer rental",
  "Rent DSP mixer",
  "Temporary audio mixer",
  "Rare mixer for rent",
  "Obsolete audio mixer available",
  "Discontinued DSP mixer",
  "Special demand audio mixer",
  
  // Server Rack
  "Buy server rack online",
  "Purchase server rack",
  "Affordable server rack",
  "Cheap server rack for data center",
  "Hard-to-find server rack",
  "Refurbished server rack at best price",
  "Low-cost refurbished server rack",
  "Rare refurbished server rack",
  "Server rack repair service",
  "Repair server rack",
  "Fix server rack",
  "Emergency server rack repair",
  "Server rack replacement",
  "Server drive rental",
  "Rare server rack for rent",
  "Obsolete server rack available",
  "Discontinued server rack",
  "Special demand server rack",
  
  // Server Hard Drive
  "Buy server hard drive online",
  "Purchase SSD/HDD",
  "Affordable server drive",
  "Cheap hard drive for data center",
  "Hard-to-find SSD/HDD",
  "Refurbished server drive at best price",
  "Low-cost refurbished SSD/HDD",
  "Rare refurbished server drive",
  "Server drive repair service",
  "Repair HDD/SSD",
  "Fix server drive",
  "Emergency server drive repair",
  "Hard drive replacement",
  "Obsolete HDD/SSD available",
  "Discontinued server drive",
  "Special demand server drive",
  
  // RAID Controller
  "Buy RAID controller online",
  "Purchase RAID card",
  "Affordable RAID controller",
  "Cheap RAID card for server",
  "Refurbished RAID controller at best price",
  "Low-cost refurbished RAID card",
  "Rare refurbished RAID controller",
  "RAID controller repair service",
  "Repair RAID card",
  "Fix RAID controller",
  "Emergency RAID repair",
  "RAID controller replacement",
  "Obsolete RAID controller available",
  "Discontinued RAID card",
  "Special demand RAID controller",
  
  // UPS Battery
  "Buy UPS battery online",
  "Purchase UPS battery",
  "Affordable UPS battery",
  "Cheap UPS battery for office",
  "Hard-to-find UPS battery",
  "Refurbished UPS battery at best price",
  "Low-cost refurbished UPS battery",
  "Rare refurbished UPS battery",
  "UPS battery repair service",
  "Repair UPS battery",
  "Fix UPS battery",
  "Emergency UPS battery repair",
  "UPS battery replacement",
  "UPS battery rental",
  "Rent UPS battery",
  "Temporary UPS battery",
  "Rare UPS battery for rent",
  "Obsolete UPS battery available",
  "Discontinued UPS battery",
  "Special demand UPS battery",
  
  // UPS SMPS
  "Buy UPS SMPS online",
  "Purchase UPS power module",
  "Affordable UPS SMPS",
  "Cheap UPS power module",
  "Hard-to-find UPS SMPS",
  "Refurbished UPS SMPS at best price",
  "Low-cost refurbished power module",
  "Rare refurbished UPS SMPS",
  "UPS SMPS repair service",
  "Repair UPS SMPS",
  "Fix UPS power module",
  "Emergency UPS SMPS repair",
  "UPS SMPS replacement",
  "UPS SMPS rental",
  "Rent UPS power module",
  "Temporary UPS SMPS",
  "Rare UPS SMPS for rent",
  "Obsolete UPS SMPS available",
  "Discontinued UPS power module",
  "Special demand UPS SMPS",
  
  // Rackmount UPS
  "Buy rackmount UPS online",
  "Purchase rackmount UPS",
  "Affordable rackmount UPS",
  "Cheap rackmount UPS for server",
  "Hard-to-find rackmount UPS",
  "Refurbished rackmount UPS at best price",
  "Low-cost refurbished rackmount UPS",
  "Rare refurbished rackmount UPS",
  "Rackmount UPS repair service",
  "Repair rackmount UPS",
  "Fix rackmount UPS",
  "Emergency rackmount UPS repair",
  "Rackmount UPS replacement",
  "Rackmount UPS rental",
  "Obsolete rackmount UPS available",
  "Discontinued rackmount UPS",
  "Special demand rackmount UPS",
  
  // Network Switch
  "Buy network switch online",
  "Purchase network switch",
  "Affordable network switch",
  "Cheap network switch for office",
  "Hard-to-find network switch",
  "Refurbished network switch at best price",
  "Low-cost refurbished switch",
  "Rare refurbished network switch",
  "Network switch repair service",
  "Repair network switch",
  "Fix network switch",
  "Emergency switch repair",
  "Network switch replacement",
  "Obsolete network switch available",
  "Discontinued network switch",
  "Special demand network switch",
  
  // Router
  "Buy router online",
  "Purchase router",
  "Affordable router",
  "Cheap router for office",
  "Hard-to-find router",
  "Refurbished router at best price",
  "Low-cost refurbished router",
  "Rare refurbished router",
  "Router repair service",
  "Repair router",
  "Fix router",
  "Emergency router repair",
  "Router replacement",
  "Obsolete router available",
  "Discontinued router",
  "Special demand router",
  
  // Patch Panel
  "Buy patch panel online",
  "Purchase patch panel",
  "Affordable patch panel",
  "Cheap patch panel for networking",
  "Hard-to-find patch panel",
  "Refurbished patch panel at best price",
  "Low-cost refurbished patch panel",
  "Rare refurbished patch panel",
  "Patch panel repair service",
  "Repair patch panel",
  "Fix patch panel",
  "Emergency patch panel repair",
  "Patch panel replacement",
  "Obsolete patch panel available",
  "Discontinued patch panel",
  "Special demand patch panel",
  
  // Network Cable
  "Buy network cable online",
  "Purchase network connector",
  "Affordable network cable",
  "Cheap network cable for office",
  "Hard-to-find network cable",
  "Refurbished network cable at best price",
  "Low-cost refurbished connector",
  "Rare refurbished network cable",
  "Network cable repair service",
  "Repair network cable",
  "Fix network connector",
  "Emergency network cable repair",
  "Network cable replacement",
  "Obsolete network cable available",
  "Discontinued network connector",
  "Special demand network cable"
];

// Helper functions
function createSlug(keyword) {
  return keyword.toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
}

function getCategory(keyword) {
  const keywordLower = keyword.toLowerCase();
  
  if (keywordLower.includes('access control') || keywordLower.includes('door reader') || 
      keywordLower.includes('rfid') || keywordLower.includes('biometric') || 
      keywordLower.includes('fingerprint') || keywordLower.includes('attendance')) {
    return "Door Access & Attendance Systems";
  }
  
  if (keywordLower.includes('smoke detector') || keywordLower.includes('heat detector') || 
      keywordLower.includes('fire alarm') || keywordLower.includes('conference mic') || 
      keywordLower.includes('pa speaker') || keywordLower.includes('audio mixer') || 
      keywordLower.includes('dsp')) {
    return "Fire Alarm & PA Accessories";
  }
  
  if (keywordLower.includes('cctv') || keywordLower.includes('ip camera') || 
      keywordLower.includes('security camera') || keywordLower.includes('dvr') || 
      keywordLower.includes('nvr')) {
    return "CCTV & Security Accessories";
  }
  
  if (keywordLower.includes('conference microphone') || keywordLower.includes('speaker') || 
      keywordLower.includes('mixer')) {
    return "AV / Conferencing Accessories";
  }
  
  if (keywordLower.includes('server rack') || keywordLower.includes('server drive') || 
      keywordLower.includes('hard drive') || keywordLower.includes('ssd') || 
      keywordLower.includes('hdd') || keywordLower.includes('raid')) {
    return "Storage & Server Accessories";
  }
  
  if (keywordLower.includes('ups') || keywordLower.includes('battery') || 
      keywordLower.includes('power') || keywordLower.includes('smps') || 
      keywordLower.includes('rackmount ups')) {
    return "Power & UPS Accessories";
  }
  
  if (keywordLower.includes('network') || keywordLower.includes('router') || 
      keywordLower.includes('switch') || keywordLower.includes('patch panel') || 
      keywordLower.includes('cable')) {
    return "Networking & Accessories";
  }
  
  return "General IT Equipment";
}

function getIntent(keyword) {
  const keywordLower = keyword.toLowerCase();
  
  if (keywordLower.startsWith('buy ')) return 'buy';
  if (keywordLower.startsWith('purchase ')) return 'purchase';
  if (keywordLower.startsWith('affordable ')) return 'affordable';
  if (keywordLower.startsWith('cheap ')) return 'cheap';
  if (keywordLower.startsWith('hard-to-find ')) return 'hard-to-find';
  if (keywordLower.includes('refurbished') && keywordLower.includes('best price')) return 'refurbished';
  if (keywordLower.startsWith('low-cost ')) return 'low-cost';
  if (keywordLower.startsWith('rare ')) return 'rare';
  if (keywordLower.includes('repair service') || keywordLower.startsWith('repair ')) return 'repair';
  if (keywordLower.startsWith('fix ')) return 'fix';
  if (keywordLower.startsWith('emergency ')) return 'emergency';
  if (keywordLower.includes('replacement')) return 'replacement';
  if (keywordLower.startsWith('obsolete ')) return 'obsolete';
  if (keywordLower.startsWith('discontinued ')) return 'discontinued';
  if (keywordLower.startsWith('special demand ')) return 'special-demand';
  if (keywordLower.includes('rental') || keywordLower.startsWith('rent ')) return 'rental';
  if (keywordLower.startsWith('temporary ')) return 'temporary';
  
  return 'buy';
}

function getProductCategory(category) {
  const categoryMap = {
    "Door Access & Attendance Systems": "access-control",
    "Fire Alarm & PA Accessories": "fire-alarm",
    "CCTV & Security Accessories": "cctv",
    "AV / Conferencing Accessories": "av-conferencing",
    "Storage & Server Accessories": "server-storage",
    "Power & UPS Accessories": "power-ups",
    "Networking & Accessories": "networking"
  };
  return categoryMap[category] || "general";
}

function generateMetaTitle(keyword, intent, category) {
  const intentMap = {
    'buy': 'Buy',
    'purchase': 'Purchase',
    'affordable': 'Affordable',
    'cheap': 'Cheap',
    'hard-to-find': 'Hard-to-Find',
    'refurbished': 'Refurbished',
    'low-cost': 'Low-Cost',
    'rare': 'Rare',
    'repair': 'Repair',
    'fix': 'Fix',
    'emergency': 'Emergency',
    'replacement': 'Replacement',
    'obsolete': 'Obsolete',
    'discontinued': 'Discontinued',
    'special-demand': 'Special Demand',
    'rental': 'Rental',
    'temporary': 'Temporary'
  };
  
  return `${keyword} | ${category} - HornetKart`;
}

function generateMetaDescription(keyword, intent, category) {
  const baseDescriptions = {
    'buy': `Buy ${keyword.toLowerCase()} at HornetKart. Professional ${category.toLowerCase()} with warranty coverage and expert support.`,
    'purchase': `Purchase ${keyword.toLowerCase()} from HornetKart. Enterprise-grade ${category.toLowerCase()} with advanced features.`,
    'affordable': `Find affordable ${keyword.toLowerCase()} at HornetKart. Budget-friendly ${category.toLowerCase()} without compromising quality.`,
    'cheap': `Get cheap ${keyword.toLowerCase()} at HornetKart. Cost-effective ${category.toLowerCase()} for small to medium businesses.`,
    'hard-to-find': `Source hard-to-find ${keyword.toLowerCase()} at HornetKart. Rare ${category.toLowerCase()} from our extensive network.`,
    'refurbished': `Buy refurbished ${keyword.toLowerCase()} at best prices from HornetKart. Quality assured with warranty coverage.`,
    'repair': `Professional ${keyword.toLowerCase()} at HornetKart. Expert technicians and genuine parts with warranty.`,
    'rental': `Rent ${keyword.toLowerCase()} from HornetKart. Flexible rental solutions for temporary requirements.`
  };
  
  return baseDescriptions[intent] || baseDescriptions['buy'];
}

function generateH1Title(keyword, intent) {
  return `${keyword} - Professional IT Solutions`;
}

// Generate all keywords
const generatedKeywords = keywordsList.map(keyword => {
  const slug = createSlug(keyword);
  const category = getCategory(keyword);
  const intent = getIntent(keyword);
  const productCategory = getProductCategory(category);
  
  return {
    slug,
    keyword,
    category,
    intent,
    metaTitle: generateMetaTitle(keyword, intent, category),
    metaDescription: generateMetaDescription(keyword, intent, category),
    h1Title: generateH1Title(keyword, intent),
    productCategory
  };
});

// Generate TypeScript file content
const tsContent = `// SEO Keywords Data Structure for Dynamic Pages - Auto-generated
export interface SEOKeyword {
  slug: string;
  keyword: string;
  category: string;
  intent: 'buy' | 'purchase' | 'affordable' | 'cheap' | 'hard-to-find' | 'refurbished' | 'low-cost' | 'rare' | 'repair' | 'fix' | 'emergency' | 'replacement' | 'obsolete' | 'discontinued' | 'special-demand' | 'rental' | 'temporary';
  metaTitle: string;
  metaDescription: string;
  h1Title: string;
  productCategory?: string;
  relatedProducts?: string[];
}

// Complete list of ${generatedKeywords.length} SEO keywords
export const seoKeywords: SEOKeyword[] = ${JSON.stringify(generatedKeywords, null, 2)};

// Helper functions for SEO content generation
export function getKeywordsByCategory(category: string): SEOKeyword[] {
  return seoKeywords.filter(keyword => keyword.category === category);
}

export function getKeywordsByIntent(intent: string): SEOKeyword[] {
  return seoKeywords.filter(keyword => keyword.intent === intent);
}

export function getKeywordBySlug(slug: string): SEOKeyword | undefined {
  return seoKeywords.find(keyword => keyword.slug === slug);
}

export function getAllSlugs(): string[] {
  return seoKeywords.map(keyword => keyword.slug);
}

// Categories mapping
export const categories = {
  "Door Access & Attendance Systems": "access-control",
  "Fire Alarm & PA Accessories": "fire-alarm", 
  "CCTV & Security Accessories": "cctv",
  "AV / Conferencing Accessories": "av-conferencing",
  "Storage & Server Accessories": "server-storage",
  "Power & UPS Accessories": "power-ups",
  "Networking & Accessories": "networking"
};
`;

// Write the file
const outputPath = path.join(__dirname, '..', 'src', 'data', 'seo-keywords.ts');
fs.writeFileSync(outputPath, tsContent, 'utf8');

console.log(`Generated ${generatedKeywords.length} SEO keywords successfully!`);
console.log(`File saved to: ${outputPath}`);

// Log summary by category
const categorySummary = {};
generatedKeywords.forEach(keyword => {
  categorySummary[keyword.category] = (categorySummary[keyword.category] || 0) + 1;
});

console.log('\nKeywords by category:');
Object.entries(categorySummary).forEach(([category, count]) => {
  console.log(`- ${category}: ${count} keywords`);
});
