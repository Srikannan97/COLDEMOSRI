/**
 * Janam Patri Service
 * Aggregates all 9 analysis modalities into a comprehensive birth-chart report
 * with personality-based predictions derived from MBTI, psychological, and values data.
 */

import { supabase } from './supabase';

// ─── Types ──────────────────────────────────────────────────────

export interface PlanetPosition {
  sign: string;
  signIndex: number;
  degree: number;
  nakshatra: string;
  pada: number;
  house: number;
  retrograde: boolean;
  exalted: boolean;
  debilitated: boolean;
  ownSign: boolean;
}

export interface HouseData {
  sign: string;
  signIndex: number;
  lord: string;
  planets: string[];
  bhavaName: string;
  significances: string[];
}

export interface VedicChartData {
  ascendant: { sign: string; signIndex: number; degree: number; nakshatra: string; pada: number };
  sunSign: { sign: string; english: string };
  moonSign: { sign: string; english: string };
  planets: Record<string, PlanetPosition>;
  houses: Record<number, HouseData>;
  birthNakshatra: { name: string; lord: string; deity: string; characteristics: string[]; compatibleNakshatras: string[] };
  yogas: Array<{ name: string; description: string; strength: string; effects: string[] }>;
  currentDasha: { mainLord: string; subLord: string; startDate: string; endDate: string; remaining: string };
}

export interface NumerologyData {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  interpretations: Record<string, string>;
}

export interface MBTIData {
  type: string;
  cognitiveFunctions: string[];
  strengths: string[];
  growthAreas: string[];
}

export interface PsychologicalData {
  bigFive: Record<string, number>;
  attachmentStyle: string;
  communicationPattern: string;
  emotionalIntelligence: number;
}

export interface ValuesData {
  topValues: string[];
  valueScores: Record<string, number>;
}

export interface PersonalityPrediction {
  category: 'career' | 'relationships' | 'health' | 'spiritual' | 'financial';
  source: 'MBTI' | 'Psychological' | 'Values' | 'Combined';
  prediction: string;
  confidence: number;
  timeframe: string;
}

export interface ComprehensiveJanamPatri {
  personalDetails: { name: string; dateOfBirth: string; timeOfBirth: string; placeOfBirth: string };
  vedicAnalysis: VedicChartData | null;
  numerology: NumerologyData | null;
  palmistry: { completed: boolean; keyFindings: string[] } | null;
  mbti: MBTIData | null;
  psychological: PsychologicalData | null;
  values: ValuesData | null;
  handwriting: { completed: boolean; traits: string[] } | null;
  voice: { completed: boolean; traits: string[] } | null;
  predictions: { personalityBased: PersonalityPrediction[]; vedicBased: string[]; combined: string[] };
  remedies: { gemstones: string[]; mantras: string[]; colors: string[]; auspiciousDates: string[] };
  generatedAt: string;
}

// ─── Vedic Constants ────────────────────────────────────────────

const VEDIC_SIGNS = [
  { name: 'Mesha', english: 'Aries', element: 'Fire', lord: 'Mars' },
  { name: 'Vrishabha', english: 'Taurus', element: 'Earth', lord: 'Venus' },
  { name: 'Mithuna', english: 'Gemini', element: 'Air', lord: 'Mercury' },
  { name: 'Karka', english: 'Cancer', element: 'Water', lord: 'Moon' },
  { name: 'Simha', english: 'Leo', element: 'Fire', lord: 'Sun' },
  { name: 'Kanya', english: 'Virgo', element: 'Earth', lord: 'Mercury' },
  { name: 'Tula', english: 'Libra', element: 'Air', lord: 'Venus' },
  { name: 'Vrishchika', english: 'Scorpio', element: 'Water', lord: 'Mars' },
  { name: 'Dhanus', english: 'Sagittarius', element: 'Fire', lord: 'Jupiter' },
  { name: 'Makara', english: 'Capricorn', element: 'Earth', lord: 'Saturn' },
  { name: 'Kumbha', english: 'Aquarius', element: 'Air', lord: 'Saturn' },
  { name: 'Meena', english: 'Pisces', element: 'Water', lord: 'Jupiter' },
];

const NAKSHATRAS = [
  { name: 'Ashwini', lord: 'Ketu', deity: 'Ashwini Kumaras', characteristics: ['Quick healing', 'Adventure', 'Initiative'], compatibleNakshatras: ['Hasta', 'Pushya', 'Rohini'] },
  { name: 'Bharani', lord: 'Venus', deity: 'Yama', characteristics: ['Transformation', 'Creative', 'Independent'], compatibleNakshatras: ['Rohini', 'Hasta', 'Shravana'] },
  { name: 'Krittika', lord: 'Sun', deity: 'Agni', characteristics: ['Leadership', 'Sharp intellect', 'Purification'], compatibleNakshatras: ['Rohini', 'Hasta', 'Pushya'] },
  { name: 'Rohini', lord: 'Moon', deity: 'Brahma', characteristics: ['Beauty', 'Creativity', 'Material success'], compatibleNakshatras: ['Mrigashira', 'Hasta', 'Shravana'] },
  { name: 'Mrigashira', lord: 'Mars', deity: 'Soma', characteristics: ['Curiosity', 'Quest', 'Gentleness'], compatibleNakshatras: ['Rohini', 'Hasta', 'Chitra'] },
  { name: 'Ardra', lord: 'Rahu', deity: 'Rudra', characteristics: ['Intensity', 'Transformation', 'Research'], compatibleNakshatras: ['Punarvasu', 'Pushya', 'Ashlesha'] },
  { name: 'Punarvasu', lord: 'Jupiter', deity: 'Aditi', characteristics: ['Renewal', 'Wisdom', 'Generosity'], compatibleNakshatras: ['Pushya', 'Hasta', 'Shravana'] },
  { name: 'Pushya', lord: 'Saturn', deity: 'Brihaspati', characteristics: ['Nourishment', 'Devotion', 'Prosperity'], compatibleNakshatras: ['Punarvasu', 'Hasta', 'Rohini'] },
  { name: 'Ashlesha', lord: 'Mercury', deity: 'Nagas', characteristics: ['Mystical', 'Penetrating', 'Kundalini'], compatibleNakshatras: ['Magha', 'Purva Phalguni', 'Jyeshtha'] },
  { name: 'Magha', lord: 'Ketu', deity: 'Pitris', characteristics: ['Authority', 'Ancestry', 'Royal'], compatibleNakshatras: ['Ashlesha', 'Purva Phalguni', 'Mula'] },
  { name: 'Purva Phalguni', lord: 'Venus', deity: 'Bhaga', characteristics: ['Pleasure', 'Love', 'Creativity'], compatibleNakshatras: ['Uttara Phalguni', 'Hasta', 'Chitra'] },
  { name: 'Uttara Phalguni', lord: 'Sun', deity: 'Aryaman', characteristics: ['Friendship', 'Patronage', 'Contracts'], compatibleNakshatras: ['Hasta', 'Chitra', 'Swati'] },
  { name: 'Hasta', lord: 'Moon', deity: 'Savitar', characteristics: ['Skill', 'Healing', 'Cleverness'], compatibleNakshatras: ['Ashwini', 'Rohini', 'Shravana'] },
  { name: 'Chitra', lord: 'Mars', deity: 'Tvashtar', characteristics: ['Brilliance', 'Artistry', 'Illusion'], compatibleNakshatras: ['Swati', 'Vishakha', 'Anuradha'] },
  { name: 'Swati', lord: 'Rahu', deity: 'Vayu', characteristics: ['Independence', 'Flexibility', 'Trade'], compatibleNakshatras: ['Chitra', 'Vishakha', 'Anuradha'] },
  { name: 'Vishakha', lord: 'Jupiter', deity: 'Indra-Agni', characteristics: ['Purpose', 'Determination', 'Achievement'], compatibleNakshatras: ['Swati', 'Anuradha', 'Jyeshtha'] },
  { name: 'Anuradha', lord: 'Saturn', deity: 'Mitra', characteristics: ['Friendship', 'Devotion', 'Organisation'], compatibleNakshatras: ['Vishakha', 'Jyeshtha', 'Chitra'] },
  { name: 'Jyeshtha', lord: 'Mercury', deity: 'Indra', characteristics: ['Seniority', 'Protection', 'Courage'], compatibleNakshatras: ['Anuradha', 'Mula', 'Vishakha'] },
  { name: 'Mula', lord: 'Ketu', deity: 'Nirrti', characteristics: ['Foundation', 'Investigation', 'Uprooting'], compatibleNakshatras: ['Purva Ashadha', 'Uttara Ashadha', 'Magha'] },
  { name: 'Purva Ashadha', lord: 'Venus', deity: 'Apas', characteristics: ['Invincibility', 'Purification', 'Vitality'], compatibleNakshatras: ['Uttara Ashadha', 'Shravana', 'Mula'] },
  { name: 'Uttara Ashadha', lord: 'Sun', deity: 'Vishvadevas', characteristics: ['Final victory', 'Leadership', 'Integrity'], compatibleNakshatras: ['Shravana', 'Dhanishta', 'Purva Ashadha'] },
  { name: 'Shravana', lord: 'Moon', deity: 'Vishnu', characteristics: ['Learning', 'Listening', 'Connection'], compatibleNakshatras: ['Uttara Ashadha', 'Dhanishta', 'Hasta'] },
  { name: 'Dhanishta', lord: 'Mars', deity: 'Vasus', characteristics: ['Wealth', 'Music', 'Adaptability'], compatibleNakshatras: ['Shravana', 'Shatabhisha', 'Uttara Ashadha'] },
  { name: 'Shatabhisha', lord: 'Rahu', deity: 'Varuna', characteristics: ['Healing', 'Veiling', 'Mystery'], compatibleNakshatras: ['Dhanishta', 'Purva Bhadrapada', 'Ardra'] },
  { name: 'Purva Bhadrapada', lord: 'Jupiter', deity: 'Aja Ekapada', characteristics: ['Scorching', 'Passion', 'Transformation'], compatibleNakshatras: ['Uttara Bhadrapada', 'Revati', 'Shatabhisha'] },
  { name: 'Uttara Bhadrapada', lord: 'Saturn', deity: 'Ahir Budhnya', characteristics: ['Depth', 'Kundalini', 'Wisdom'], compatibleNakshatras: ['Revati', 'Purva Bhadrapada', 'Pushya'] },
  { name: 'Revati', lord: 'Mercury', deity: 'Pushan', characteristics: ['Compassion', 'Journey', 'Prosperity'], compatibleNakshatras: ['Uttara Bhadrapada', 'Ashwini', 'Hasta'] },
];

const BHAVA_NAMES: Record<number, { name: string; significances: string[]; karaka: string }> = {
  1: { name: 'Tanu Bhava', significances: ['Self', 'Personality', 'Health', 'Life path'], karaka: 'Sun' },
  2: { name: 'Dhana Bhava', significances: ['Wealth', 'Family', 'Speech', 'Education'], karaka: 'Jupiter' },
  3: { name: 'Sahaj Bhava', significances: ['Siblings', 'Courage', 'Communication', 'Skills'], karaka: 'Mars' },
  4: { name: 'Sukha Bhava', significances: ['Mother', 'Home', 'Property', 'Happiness'], karaka: 'Moon' },
  5: { name: 'Putra Bhava', significances: ['Children', 'Intelligence', 'Romance', 'Past karma'], karaka: 'Jupiter' },
  6: { name: 'Ripu Bhava', significances: ['Enemies', 'Disease', 'Debts', 'Service'], karaka: 'Mars' },
  7: { name: 'Kalatra Bhava', significances: ['Spouse', 'Partnership', 'Marriage', 'Business'], karaka: 'Venus' },
  8: { name: 'Ayur Bhava', significances: ['Longevity', 'Transformation', 'Occult', 'Inheritance'], karaka: 'Saturn' },
  9: { name: 'Dharma Bhava', significances: ['Father', 'Dharma', 'Higher learning', 'Fortune'], karaka: 'Jupiter' },
  10: { name: 'Karma Bhava', significances: ['Career', 'Status', 'Reputation', 'Authority'], karaka: 'Mercury' },
  11: { name: 'Labha Bhava', significances: ['Gains', 'Friends', 'Elder siblings', 'Income'], karaka: 'Jupiter' },
  12: { name: 'Vyaya Bhava', significances: ['Losses', 'Foreign travel', 'Spirituality', 'Liberation'], karaka: 'Saturn' },
};

const PLANET_ABBREVIATIONS: Record<string, string> = {
  Sun: 'Su', Moon: 'Mo', Mars: 'Ma', Mercury: 'Me',
  Jupiter: 'Ju', Venus: 'Ve', Saturn: 'Sa', Rahu: 'Ra', Ketu: 'Ke',
};

// ─── Vedic Calculation Helpers ──────────────────────────────────

function getJulianDay(date: Date): number {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate() + date.getHours() / 24 + date.getMinutes() / 1440;
  const a = Math.floor((14 - m) / 12);
  const yAdj = y + 4800 - a;
  const mAdj = m + 12 * a - 3;
  return d + Math.floor((153 * mAdj + 2) / 5) + 365 * yAdj + Math.floor(yAdj / 4) - Math.floor(yAdj / 100) + Math.floor(yAdj / 400) - 32045;
}

function calculateSiderealTime(jd: number, longitude: number): number {
  const T = (jd - 2451545.0) / 36525;
  let gst = 280.46061837 + 360.98564736629 * (jd - 2451545.0) + 0.000387933 * T * T;
  gst = ((gst % 360) + 360) % 360;
  const lst = gst + longitude;
  return ((lst % 360) + 360) % 360;
}

function calculateAscendantDegree(lst: number, latitude: number): number {
  const latRad = (latitude * Math.PI) / 180;
  const lstRad = (lst * Math.PI) / 180;
  const ascRad = Math.atan2(Math.cos(lstRad), -(Math.sin(lstRad) * Math.cos(latRad * 0.9) + Math.tan(latRad * 0.1) * Math.sin(latRad * 0.9)));
  let ascDeg = ((ascRad * 180) / Math.PI + 360) % 360;
  // Apply ayanamsha (Lahiri) for sidereal zodiac
  const ayanamsha = 24.1;
  ascDeg = ((ascDeg - ayanamsha) % 360 + 360) % 360;
  return ascDeg;
}

function degreeToSign(degree: number): { sign: string; signIndex: number; degreesInSign: number } {
  const idx = Math.floor(degree / 30) % 12;
  return { sign: VEDIC_SIGNS[idx].name, signIndex: idx, degreesInSign: degree % 30 };
}

function degreeToNakshatra(degree: number): { nakshatra: string; pada: number } {
  const nakshatraIndex = Math.floor(degree / (360 / 27)) % 27;
  const pada = Math.floor((degree % (360 / 27)) / (360 / 108)) + 1;
  return { nakshatra: NAKSHATRAS[nakshatraIndex].name, pada: Math.min(pada, 4) };
}

function approximatePlanetDegree(jd: number, planet: string): number {
  // Simplified mean-longitude calculation (not Swiss Ephemeris precision, but deterministic)
  const T = (jd - 2451545.0) / 36525;
  const ayanamsha = 24.1;
  const meanLongitudes: Record<string, (t: number) => number> = {
    Sun: (t) => 280.46646 + 36000.76983 * t,
    Moon: (t) => 218.3165 + 481267.8813 * t,
    Mars: (t) => 355.433 + 19140.2993 * t,
    Mercury: (t) => 252.251 + 149472.6746 * t,
    Jupiter: (t) => 34.351 + 3034.9057 * t,
    Venus: (t) => 181.979 + 58517.8157 * t,
    Saturn: (t) => 50.077 + 1222.1138 * t,
    Rahu: (t) => 125.044 - 1934.1365 * t,  // retrograde mean node
    Ketu: (t) => (125.044 - 1934.1365 * t + 180),
  };
  const fn = meanLongitudes[planet];
  if (!fn) return 0;
  return ((fn(T) - ayanamsha) % 360 + 360) % 360;
}

// ─── Birth Chart Builder ────────────────────────────────────────

export function buildVedicChart(
  dateOfBirth: string,
  timeOfBirth: string,
  latitude: number,
  longitude: number
): VedicChartData {
  const birth = new Date(`${dateOfBirth}T${timeOfBirth || '06:00'}`);
  const jd = getJulianDay(birth);
  const lst = calculateSiderealTime(jd, longitude);

  // Ascendant
  const ascDeg = calculateAscendantDegree(lst, latitude);
  const ascSign = degreeToSign(ascDeg);
  const ascNak = degreeToNakshatra(ascDeg);

  // Planets
  const planetNames = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const planets: Record<string, PlanetPosition> = {};

  for (const p of planetNames) {
    const deg = approximatePlanetDegree(jd, p);
    const s = degreeToSign(deg);
    const n = degreeToNakshatra(deg);
    const houseNum = ((s.signIndex - ascSign.signIndex + 12) % 12) + 1;

    const exaltations: Record<string, number> = { Sun: 0, Moon: 1, Mars: 9, Mercury: 5, Jupiter: 3, Venus: 11, Saturn: 6 };
    const debilitations: Record<string, number> = { Sun: 6, Moon: 7, Mars: 3, Mercury: 11, Jupiter: 9, Venus: 5, Saturn: 0 };
    const ownSigns: Record<string, number[]> = {
      Sun: [4], Moon: [3], Mars: [0, 7], Mercury: [2, 5],
      Jupiter: [8, 11], Venus: [1, 6], Saturn: [9, 10],
    };

    planets[p] = {
      sign: s.sign,
      signIndex: s.signIndex,
      degree: Math.round(s.degreesInSign * 100) / 100,
      nakshatra: n.nakshatra,
      pada: n.pada,
      house: houseNum,
      retrograde: p === 'Rahu' || p === 'Ketu',
      exalted: exaltations[p] === s.signIndex,
      debilitated: debilitations[p] === s.signIndex,
      ownSign: (ownSigns[p] || []).includes(s.signIndex),
    };
  }

  // Houses
  const houses: Record<number, HouseData> = {};
  for (let h = 1; h <= 12; h++) {
    const sIdx = (ascSign.signIndex + h - 1) % 12;
    const planetsInHouse = Object.entries(planets)
      .filter(([, pos]) => pos.house === h)
      .map(([name]) => name);
    const bhava = BHAVA_NAMES[h];
    houses[h] = {
      sign: VEDIC_SIGNS[sIdx].name,
      signIndex: sIdx,
      lord: VEDIC_SIGNS[sIdx].lord,
      planets: planetsInHouse,
      bhavaName: bhava.name,
      significances: bhava.significances,
    };
  }

  // Birth nakshatra (Moon's nakshatra)
  const moonNak = degreeToNakshatra(approximatePlanetDegree(jd, 'Moon'));
  const nakshatraData = NAKSHATRAS.find(n => n.name === moonNak.nakshatra) || NAKSHATRAS[0];

  // Yogas detection
  const yogas = detectYogas(planets, houses, ascSign.signIndex);

  // Current Dasha (simplified Vimshottari)
  const currentDasha = calculateSimplifiedDasha(birth, nakshatraData.lord);

  // Sun and Moon signs
  const sunInfo = degreeToSign(approximatePlanetDegree(jd, 'Sun'));
  const moonInfo = degreeToSign(approximatePlanetDegree(jd, 'Moon'));

  return {
    ascendant: { sign: ascSign.sign, signIndex: ascSign.signIndex, degree: Math.round(ascSign.degreesInSign * 100) / 100, nakshatra: ascNak.nakshatra, pada: ascNak.pada },
    sunSign: { sign: sunInfo.sign, english: VEDIC_SIGNS[sunInfo.signIndex].english },
    moonSign: { sign: moonInfo.sign, english: VEDIC_SIGNS[moonInfo.signIndex].english },
    planets,
    houses,
    birthNakshatra: nakshatraData,
    yogas,
    currentDasha,
  };
}

// ─── Yoga Detection ─────────────────────────────────────────────

function detectYogas(
  planets: Record<string, PlanetPosition>,
  houses: Record<number, HouseData>,
  ascIndex: number
): Array<{ name: string; description: string; strength: string; effects: string[] }> {
  const yogas: Array<{ name: string; description: string; strength: string; effects: string[] }> = [];

  // Gajakesari Yoga — Jupiter in kendra from Moon
  const moonHouse = planets.Moon?.house ?? 0;
  const jupHouse = planets.Jupiter?.house ?? 0;
  const diff = ((jupHouse - moonHouse + 12) % 12);
  if ([0, 3, 6, 9].includes(diff)) {
    yogas.push({ name: 'Gajakesari Yoga', description: 'Jupiter in kendra from Moon — bestows wisdom, wealth, and fame', strength: 'strong', effects: ['Wisdom and knowledge', 'Material prosperity', 'Respected in society'] });
  }

  // Budhaditya Yoga — Sun + Mercury in the same house
  if (planets.Sun && planets.Mercury && planets.Sun.house === planets.Mercury.house) {
    yogas.push({ name: 'Budhaditya Yoga', description: 'Sun and Mercury conjoined — sharp intellect and eloquent speech', strength: 'moderate', effects: ['Sharp intelligence', 'Eloquent communication', 'Success in learning'] });
  }

  // Chandra-Mangal Yoga — Moon + Mars in same house
  if (planets.Moon && planets.Mars && planets.Moon.house === planets.Mars.house) {
    yogas.push({ name: 'Chandra-Mangal Yoga', description: 'Moon and Mars conjoined — financial gains through enterprising nature', strength: 'moderate', effects: ['Financial prosperity', 'Courage and enterprise', 'Dynamic personality'] });
  }

  // Hamsa Yoga — Jupiter in kendra in own/exalted sign
  if (planets.Jupiter && [1, 4, 7, 10].includes(planets.Jupiter.house) && (planets.Jupiter.exalted || planets.Jupiter.ownSign)) {
    yogas.push({ name: 'Hamsa Yoga', description: 'Exalted/own-sign Jupiter in kendra — one of the Pancha Mahapurusha Yogas', strength: 'very_strong', effects: ['Spiritual wisdom', 'Great fortune', 'Respected leadership'] });
  }

  // Malavya Yoga — Venus in kendra in own/exalted sign
  if (planets.Venus && [1, 4, 7, 10].includes(planets.Venus.house) && (planets.Venus.exalted || planets.Venus.ownSign)) {
    yogas.push({ name: 'Malavya Yoga', description: 'Exalted/own-sign Venus in kendra — beauty, luxury, artistic talent', strength: 'very_strong', effects: ['Artistic talent', 'Luxury and comfort', 'Harmonious relationships'] });
  }

  // Ruchaka Yoga — Mars in kendra in own/exalted sign
  if (planets.Mars && [1, 4, 7, 10].includes(planets.Mars.house) && (planets.Mars.exalted || planets.Mars.ownSign)) {
    yogas.push({ name: 'Ruchaka Yoga', description: 'Exalted/own-sign Mars in kendra — courage, leadership, physical strength', strength: 'very_strong', effects: ['Military/leadership prowess', 'Physical vitality', 'Courageous nature'] });
  }

  // If no yogas detected, add a general one
  if (yogas.length === 0) {
    yogas.push({ name: 'Saraswati Yoga', description: 'Influence of Mercury and Jupiter promotes learning and wisdom', strength: 'moderate', effects: ['Knowledge and learning', 'Literary talent', 'Good education'] });
  }

  return yogas;
}

// ─── Simplified Dasha ───────────────────────────────────────────

const DASHA_SEQUENCE = [
  { planet: 'Ketu', years: 7 }, { planet: 'Venus', years: 20 }, { planet: 'Sun', years: 6 },
  { planet: 'Moon', years: 10 }, { planet: 'Mars', years: 7 }, { planet: 'Rahu', years: 18 },
  { planet: 'Jupiter', years: 16 }, { planet: 'Saturn', years: 19 }, { planet: 'Mercury', years: 17 },
];

function calculateSimplifiedDasha(birthDate: Date, nakshatraLord: string): VedicChartData['currentDasha'] {
  const now = new Date();
  const startIdx = DASHA_SEQUENCE.findIndex(d => d.planet === nakshatraLord);
  const idx = startIdx >= 0 ? startIdx : 0;
  let ageYears = 0;
  let currentIdx = idx;
  const totalAge = (now.getTime() - birthDate.getTime()) / (365.25 * 24 * 3600 * 1000);

  while (ageYears + DASHA_SEQUENCE[currentIdx % 9].years < totalAge) {
    ageYears += DASHA_SEQUENCE[currentIdx % 9].years;
    currentIdx++;
  }

  const mainPlanet = DASHA_SEQUENCE[currentIdx % 9].planet;
  const periodYears = DASHA_SEQUENCE[currentIdx % 9].years;
  const elapsed = totalAge - ageYears;
  const remaining = periodYears - elapsed;

  const subIdx = Math.floor((elapsed / periodYears) * 9);
  const subPlanet = DASHA_SEQUENCE[(currentIdx + subIdx) % 9].planet;

  const startDate = new Date(birthDate);
  startDate.setFullYear(startDate.getFullYear() + Math.floor(ageYears));
  const endDate = new Date(startDate);
  endDate.setFullYear(endDate.getFullYear() + periodYears);

  return {
    mainLord: mainPlanet,
    subLord: subPlanet,
    startDate: startDate.toISOString().split('T')[0],
    endDate: endDate.toISOString().split('T')[0],
    remaining: `${Math.floor(remaining)} years, ${Math.floor((remaining % 1) * 12)} months`,
  };
}

// ─── Personality-Based Predictions ──────────────────────────────

const MBTI_PREDICTIONS: Record<string, PersonalityPrediction[]> = {
  INTJ: [
    { category: 'career', source: 'MBTI', prediction: 'Your strategic thinking and vision position you for leadership in complex domains. Expect opportunities in systems design, strategy, or research within the next year.', confidence: 0.82, timeframe: '12 months' },
    { category: 'relationships', source: 'MBTI', prediction: 'Deep intellectual connections will be your pathway to meaningful relationships. Seek partners who value autonomy and depth over surface-level socialising.', confidence: 0.78, timeframe: '6-12 months' },
    { category: 'spiritual', source: 'MBTI', prediction: 'Your natural inclination towards pattern recognition makes meditation and philosophical study especially rewarding this period.', confidence: 0.75, timeframe: '3-6 months' },
  ],
  ENFP: [
    { category: 'career', source: 'MBTI', prediction: 'Your enthusiasm and creativity open doors in collaborative and innovative fields. Networking will bring unexpected career pivots.', confidence: 0.80, timeframe: '6-12 months' },
    { category: 'relationships', source: 'MBTI', prediction: 'Multiple meaningful connections are forming. Your warmth attracts genuine people — trust your intuition about who to invest in deeply.', confidence: 0.82, timeframe: '3-6 months' },
    { category: 'health', source: 'MBTI', prediction: 'Your high energy needs regular grounding. Establish a physical activity routine to channel your enthusiasm productively.', confidence: 0.70, timeframe: '1-3 months' },
  ],
  INFP: [
    { category: 'career', source: 'MBTI', prediction: 'Creative and helping professions align with your values. Writing, counselling, or artistic ventures will bring deep satisfaction.', confidence: 0.80, timeframe: '12 months' },
    { category: 'relationships', source: 'MBTI', prediction: 'Authentic soul connections are more important than quantity. A deeply meaningful relationship is on the horizon.', confidence: 0.78, timeframe: '6-12 months' },
    { category: 'spiritual', source: 'MBTI', prediction: 'Your rich inner world makes this an ideal time for creative spiritual practices — journaling, art therapy, or nature meditation.', confidence: 0.82, timeframe: '1-3 months' },
  ],
  ESTJ: [
    { category: 'career', source: 'MBTI', prediction: 'Your organisational skills and decisiveness qualify you for management roles. Expect recognition for your reliability and results.', confidence: 0.85, timeframe: '6-12 months' },
    { category: 'relationships', source: 'MBTI', prediction: 'Structured relationship building works for you. Plan regular quality time to deepen bonds with those who matter.', confidence: 0.72, timeframe: '3-6 months' },
    { category: 'financial', source: 'MBTI', prediction: 'Your practical nature favours systematic investment and savings. Financial stability is building through disciplined choices.', confidence: 0.80, timeframe: '12 months' },
  ],
};

export function generatePersonalityPredictions(
  mbti: MBTIData | null,
  psych: PsychologicalData | null,
  values: ValuesData | null
): PersonalityPrediction[] {
  const predictions: PersonalityPrediction[] = [];

  // MBTI-based predictions
  if (mbti?.type) {
    const typePredictions = MBTI_PREDICTIONS[mbti.type];
    if (typePredictions) {
      predictions.push(...typePredictions);
    } else {
      // Generic predictions from first two letters
      const tempKey = mbti.type.startsWith('I') ? 'INTJ' : 'ENFP';
      const fallback = MBTI_PREDICTIONS[tempKey] || [];
      predictions.push(...fallback.map(p => ({ ...p, confidence: p.confidence * 0.8 })));
    }
  }

  // Psychological-based predictions
  if (psych) {
    const { bigFive, attachmentStyle, emotionalIntelligence } = psych;

    if (bigFive) {
      const openness = bigFive.openness ?? bigFive.Openness ?? 0;
      const conscientiousness = bigFive.conscientiousness ?? bigFive.Conscientiousness ?? 0;
      const agreeableness = bigFive.agreeableness ?? bigFive.Agreeableness ?? 0;
      const neuroticism = bigFive.neuroticism ?? bigFive.Neuroticism ?? 0;

      if (openness > 70) {
        predictions.push({ category: 'career', source: 'Psychological', prediction: 'High openness suggests creative and exploratory career paths will be most fulfilling. Consider roles involving innovation, travel, or artistic expression.', confidence: 0.76, timeframe: '6-12 months' });
      }
      if (conscientiousness > 75) {
        predictions.push({ category: 'financial', source: 'Psychological', prediction: 'Your disciplined nature supports strong financial planning. Systematic investment strategies will yield steady growth.', confidence: 0.80, timeframe: '12 months' });
      }
      if (agreeableness > 70) {
        predictions.push({ category: 'relationships', source: 'Psychological', prediction: 'Your empathetic and cooperative nature fosters harmonious relationships. Community involvement will expand your social circle meaningfully.', confidence: 0.78, timeframe: '3-6 months' });
      }
      if (neuroticism > 60) {
        predictions.push({ category: 'health', source: 'Psychological', prediction: 'Emotional sensitivity requires proactive stress management. Mindfulness practices and regular exercise will significantly improve well-being.', confidence: 0.74, timeframe: '1-3 months' });
      }
    }

    if (attachmentStyle === 'secure') {
      predictions.push({ category: 'relationships', source: 'Psychological', prediction: 'Your secure attachment style provides a stable foundation for deepening relationships. Trust your ability to navigate intimacy.', confidence: 0.85, timeframe: '6-12 months' });
    } else if (attachmentStyle === 'anxious') {
      predictions.push({ category: 'relationships', source: 'Psychological', prediction: 'Awareness of anxious patterns is the first step to growth. Building self-soothing practices will transform your relationship dynamics.', confidence: 0.77, timeframe: '3-6 months' });
    }

    if (emotionalIntelligence && emotionalIntelligence > 70) {
      predictions.push({ category: 'career', source: 'Psychological', prediction: 'High emotional intelligence positions you well for people-facing leadership roles. Mentoring and team management will come naturally.', confidence: 0.80, timeframe: '6-12 months' });
    }
  }

  // Values-based predictions
  if (values?.topValues && values.topValues.length > 0) {
    const topVal = values.topValues[0];
    const valPredictions: Record<string, PersonalityPrediction> = {
      'Family & Relationships': { category: 'relationships', source: 'Values', prediction: 'Family-centred values indicate upcoming deepening of familial bonds. Prioritising quality time will yield lasting happiness.', confidence: 0.82, timeframe: '3-6 months' },
      'Career & Achievement': { category: 'career', source: 'Values', prediction: 'Achievement-oriented values drive you towards ambitious goals. The next career milestone is within reach with focused effort.', confidence: 0.80, timeframe: '6-12 months' },
      'Personal Growth': { category: 'spiritual', source: 'Values', prediction: 'Your commitment to growth makes this an excellent period for transformative learning. Seek mentors and challenging experiences.', confidence: 0.78, timeframe: '3-6 months' },
      'Financial Security': { category: 'financial', source: 'Values', prediction: 'Financial stability focus will lead to smart decisions. Building an emergency fund and diversifying income streams is favoured.', confidence: 0.80, timeframe: '12 months' },
      'Health & Wellness': { category: 'health', source: 'Values', prediction: 'Your health-first approach will pay dividends. Consistent wellness routines established now will have lasting positive effects.', confidence: 0.82, timeframe: '1-3 months' },
      'Social Impact': { category: 'career', source: 'Values', prediction: 'Desire for social impact aligns with opportunities in purpose-driven organisations. Volunteer work or social enterprise may call you.', confidence: 0.75, timeframe: '6-12 months' },
      'Adventure & Excitement': { category: 'spiritual', source: 'Values', prediction: 'Your adventurous spirit will lead to transformative travel or new experiences that reshape your worldview.', confidence: 0.72, timeframe: '3-6 months' },
      'Creative Expression': { category: 'career', source: 'Values', prediction: 'Creative expression is central to your fulfilment. Artistic or design-oriented projects will bring both joy and recognition.', confidence: 0.76, timeframe: '6-12 months' },
    };

    const match = Object.entries(valPredictions).find(([key]) =>
      topVal.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(topVal.toLowerCase())
    );
    if (match) predictions.push(match[1]);
  }

  // Combined prediction if multiple sources available
  const sourceCount = [mbti, psych, values].filter(Boolean).length;
  if (sourceCount >= 2) {
    predictions.push({
      category: 'relationships',
      source: 'Combined',
      prediction: `Based on your integrated personality profile across ${sourceCount} analysis dimensions, the coming period favours authentic self-expression and meaningful connection. Your unique combination of traits positions you for deep, lasting relationships built on mutual understanding and shared growth.`,
      confidence: 0.85,
      timeframe: '6-12 months',
    });
  }

  return predictions;
}

// ─── Remedies Generator ─────────────────────────────────────────

function generateRemedies(chart: VedicChartData): ComprehensiveJanamPatri['remedies'] {
  const ascLord = VEDIC_SIGNS[chart.ascendant.signIndex].lord;
  const gemstoneMap: Record<string, string> = {
    Sun: 'Ruby (Manik)', Moon: 'Pearl (Moti)', Mars: 'Red Coral (Moonga)',
    Mercury: 'Emerald (Panna)', Jupiter: 'Yellow Sapphire (Pukhraj)',
    Venus: 'Diamond (Heera)', Saturn: 'Blue Sapphire (Neelam)',
    Rahu: 'Hessonite (Gomed)', Ketu: 'Cat\'s Eye (Lehsunia)',
  };
  const mantraMap: Record<string, string> = {
    Sun: 'Om Suryaya Namaha', Moon: 'Om Chandraya Namaha', Mars: 'Om Mangalaya Namaha',
    Mercury: 'Om Budhaya Namaha', Jupiter: 'Om Gurave Namaha', Venus: 'Om Shukraya Namaha',
    Saturn: 'Om Shanishcharaya Namaha', Rahu: 'Om Rahave Namaha', Ketu: 'Om Ketave Namaha',
  };
  const colorMap: Record<string, string> = {
    Sun: 'Saffron/Orange', Moon: 'White/Silver', Mars: 'Red',
    Mercury: 'Green', Jupiter: 'Yellow/Gold', Venus: 'Pink/White',
    Saturn: 'Blue/Black', Rahu: 'Smoky Grey', Ketu: 'Grey/Multi-coloured',
  };

  const gemstones = [gemstoneMap[ascLord], gemstoneMap[chart.currentDasha.mainLord]].filter(Boolean) as string[];
  const mantras = [mantraMap[ascLord], mantraMap[chart.currentDasha.mainLord]].filter(Boolean) as string[];
  const colors = [colorMap[ascLord], colorMap[chart.currentDasha.mainLord]].filter(Boolean) as string[];

  // Auspicious dates based on current dasha lord's day
  const dayMap: Record<string, string> = {
    Sun: 'Sundays', Moon: 'Mondays', Mars: 'Tuesdays', Mercury: 'Wednesdays',
    Jupiter: 'Thursdays', Venus: 'Fridays', Saturn: 'Saturdays', Rahu: 'Saturdays', Ketu: 'Tuesdays',
  };
  const auspiciousDates = [
    `${dayMap[ascLord] || 'Mondays'} — day of your ascendant lord ${ascLord}`,
    `${dayMap[chart.currentDasha.mainLord] || 'Thursdays'} — day of your Dasha lord ${chart.currentDasha.mainLord}`,
    'Ekadashi (11th Tithi) — auspicious for spiritual practices',
    'Purnima (Full Moon) — amplifies positive planetary influences',
  ];

  return { gemstones, mantras, colors, auspiciousDates };
}

// ─── Vedic-Based Predictions ────────────────────────────────────

function generateVedicPredictions(chart: VedicChartData): string[] {
  const predictions: string[] = [];
  const { currentDasha, houses, planets, yogas } = chart;

  predictions.push(`Current Mahadasha of ${currentDasha.mainLord} (${currentDasha.remaining} remaining) — ${getDashaInterpretation(currentDasha.mainLord)}`);
  predictions.push(`Sub-period (Antardasha) of ${currentDasha.subLord} refines the main period's influence with ${getDashaInterpretation(currentDasha.subLord).toLowerCase()}`);

  // House-based predictions
  const h7 = houses[7];
  if (h7 && h7.planets.length > 0) {
    predictions.push(`Planets in the 7th house (${h7.bhavaName}) indicate active relationship energy — ${h7.planets.join(', ')} influence partnership dynamics`);
  }
  const h10 = houses[10];
  if (h10 && h10.planets.length > 0) {
    predictions.push(`Planets in the 10th house (${h10.bhavaName}) bring career focus — ${h10.planets.join(', ')} support professional growth`);
  }

  // Yoga-based
  for (const yoga of yogas) {
    predictions.push(`${yoga.name}: ${yoga.effects.join(', ')}`);
  }

  // Exalted/debilitated planets
  for (const [name, pos] of Object.entries(planets)) {
    if (pos.exalted) predictions.push(`${name} is exalted in ${pos.sign} — brings strong positive results in house ${pos.house} matters`);
    if (pos.debilitated) predictions.push(`${name} is debilitated in ${pos.sign} — remedies recommended for house ${pos.house} challenges`);
  }

  return predictions;
}

function getDashaInterpretation(planet: string): string {
  const interps: Record<string, string> = {
    Ketu: 'Spiritual awakening, detachment, and inner transformation',
    Venus: 'Love, beauty, creativity, and material comfort',
    Sun: 'Authority, self-confidence, and recognition',
    Moon: 'Emotional sensitivity, nurturing, and domestic happiness',
    Mars: 'Energy, courage, and action-oriented results',
    Rahu: 'Ambition, unconventional paths, and material pursuits',
    Jupiter: 'Wisdom, expansion, spiritual growth, and fortune',
    Saturn: 'Discipline, hard work, karmic lessons, and endurance',
    Mercury: 'Communication, intellect, business acumen, and versatility',
  };
  return interps[planet] || 'A period of personal growth and transformation';
}

// ─── Main: Generate Comprehensive Janam Patri ──────────────────

export async function generateJanamPatri(userId: string): Promise<ComprehensiveJanamPatri> {
  // Fetch all data in parallel from primary tables
  const [birthDataRes, assessmentRes, mbtiRes, valuesRes, palmistryRes, numerologyRes, handwritingRes, voiceRes, profileRes, aiAnalysisRes, userProfileRes] = await Promise.all([
    supabase.from('astrology_birthdata').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('assessment_results').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('mbti_results').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('values_results').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('palmistry_submissions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('numerology_profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('handwriting_analysis').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('voice_submissions').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle(),
    supabase.from('user_profiles').select('display_name').eq('user_id', userId).maybeSingle(),
    // Fallback: also fetch from ai_analysis_status (where Edge Functions store results)
    supabase.from('ai_analysis_status').select('*').eq('user_id', userId).eq('status', 'completed').not('result_data', 'is', null),
    // Fallback: get birth date from user_profiles if astrology_birthdata is empty
    supabase.from('user_profiles').select('date_of_birth').eq('user_id', userId).maybeSingle(),
  ]);

  // Build a lookup of AI analysis results by type for fallback
  const aiResults: Record<string, any> = {};
  if (aiAnalysisRes.data) {
    for (const r of aiAnalysisRes.data) {
      aiResults[r.analysis_type] = r.result_data;
    }
  }

  const birthData = birthDataRes.data;
  const name = profileRes.data?.display_name || 'User';

  // Build Vedic chart if birth data exists
  // DB schema: astrology_birthdata has columns dob, tob, pob (NOT date_of_birth/birth_date)
  // No latitude/longitude columns exist — lat/lng may be in context JSONB or chart_data JSONB
  let vedicAnalysis: VedicChartData | null = null;
  const dob = birthData?.dob || birthData?.date_of_birth || birthData?.birth_date;
  const tob = birthData?.tob || birthData?.time_of_birth || birthData?.birth_time || '06:00';
  const pob = birthData?.pob || birthData?.place_of_birth || birthData?.birth_place || birthData?.city || '';
  const contextData = birthData?.context || {};
  const chartDataJson = birthData?.chart_data;
  const lat = contextData?.latitude ?? chartDataJson?.latitude;
  const lng = contextData?.longitude ?? chartDataJson?.longitude;
  if (dob && lat != null && lng != null) {
    vedicAnalysis = buildVedicChart(dob, tob, lat, lng);
  } else if (dob && !vedicAnalysis) {
    // Fallback: use default coordinates for common Indian cities
    const cityCoords: Record<string, { lat: number; lng: number }> = {
      'delhi': { lat: 28.6139, lng: 77.2090 },
      'mumbai': { lat: 19.0760, lng: 72.8777 },
      'bangalore': { lat: 12.9716, lng: 77.5946 },
      'chennai': { lat: 13.0827, lng: 80.2707 },
      'kolkata': { lat: 22.5726, lng: 88.3639 },
      'hyderabad': { lat: 17.3850, lng: 78.4867 },
      'pune': { lat: 18.5204, lng: 73.8567 },
      'jaipur': { lat: 26.9124, lng: 75.7873 },
      'yamunanagar': { lat: 30.1290, lng: 77.2674 },
      'chandigarh': { lat: 30.7333, lng: 76.7794 },
    };
    const pobLower = pob.toLowerCase();
    const match = Object.entries(cityCoords).find(([city]) => pobLower.includes(city));
    if (match) {
      vedicAnalysis = buildVedicChart(dob, tob, match[1].lat, match[1].lng);
    } else if (pob) {
      // Default to Delhi coordinates if city not recognized but place exists
      vedicAnalysis = buildVedicChart(dob, tob, 28.6139, 77.2090);
    }
  }

  // If no Vedic chart from DB birth data, try to reconstruct from ai_analysis_status astrology results
  if (!vedicAnalysis && aiResults['astrology']) {
    const astro = aiResults['astrology'];
    // If the AI analysis stored planetary positions, try building a chart from DOB
    const aiDob = astro.date_of_birth || astro.dob || userProfileRes.data?.date_of_birth || dob;
    if (aiDob) {
      // Use default Indian coordinates if no specific city match
      vedicAnalysis = buildVedicChart(aiDob, tob, 28.6139, 77.2090);
    }
  }

  // Parse MBTI — primary table first, then fallback to ai_analysis_status
  let mbtiData: MBTIData | null = null;
  if (mbtiRes.data) {
    const r = mbtiRes.data;
    mbtiData = {
      type: r.personality_type || r.mbti_type || '',
      cognitiveFunctions: r.cognitive_functions || [],
      strengths: r.strengths || [],
      growthAreas: r.growth_areas || r.weaknesses || [],
    };
  } else if (aiResults['mbti']) {
    const r = aiResults['mbti'];
    mbtiData = {
      type: r.personality_type || r.mbti_type || r.type || '',
      cognitiveFunctions: r.cognitive_functions || [],
      strengths: r.strengths || [],
      growthAreas: r.growth_areas || r.weaknesses || [],
    };
  }

  // Parse psychological assessment — primary table first, then fallback
  let psychData: PsychologicalData | null = null;
  if (assessmentRes.data) {
    const a = assessmentRes.data;
    psychData = {
      bigFive: a.big_five_scores || a.ocean_scores || {},
      attachmentStyle: a.attachment_style || '',
      communicationPattern: a.communication_style || '',
      emotionalIntelligence: a.emotional_intelligence_score || 0,
    };
  } else if (aiResults['psychological']) {
    const a = aiResults['psychological'];
    psychData = {
      bigFive: a.big_five_scores || a.ocean_scores || a.bigFive || {},
      attachmentStyle: a.attachment_style || a.attachmentStyle || '',
      communicationPattern: a.communication_style || a.communicationPattern || '',
      emotionalIntelligence: a.emotional_intelligence_score || a.emotionalIntelligence || 0,
    };
  }

  // Parse values — primary table first, then fallback
  let valuesData: ValuesData | null = null;
  if (valuesRes.data) {
    const v = valuesRes.data;
    valuesData = {
      topValues: v.top_values || [],
      valueScores: v.category_scores || v.value_scores || {},
    };
  } else if (aiResults['values']) {
    const v = aiResults['values'];
    valuesData = {
      topValues: v.top_values || v.topValues || [],
      valueScores: v.category_scores || v.value_scores || v.valueScores || {},
    };
  }

  // Numerology — primary table first, then fallback to ai_analysis_status
  let numData: NumerologyData | null = null;
  if (numerologyRes.data) {
    const n = numerologyRes.data;
    numData = {
      lifePath: n.life_path_number || n.life_path || 0,
      expression: n.expression_number || n.expression || 0,
      soulUrge: n.soul_urge_number || n.soul_urge || 0,
      personality: n.personality_number || 0,
      interpretations: n.interpretations || {},
    };
  } else if (aiResults['numerology']) {
    const n = aiResults['numerology'];
    numData = {
      lifePath: n.life_path_number || n.lifePath || n.life_path || 0,
      expression: n.expression_number || n.expression || 0,
      soulUrge: n.soul_urge_number || n.soulUrge || n.soul_urge || 0,
      personality: n.personality_number || n.personality || 0,
      interpretations: n.interpretations || {},
    };
  }

  // Generate predictions
  const personalityBased = generatePersonalityPredictions(mbtiData, psychData, valuesData);
  const vedicBased = vedicAnalysis ? generateVedicPredictions(vedicAnalysis) : [];
  const combined = generateCombinedInsights(vedicAnalysis, mbtiData, psychData);

  // Remedies
  const remedies = vedicAnalysis
    ? generateRemedies(vedicAnalysis)
    : { gemstones: [], mantras: ['Om Namah Shivaya — universal mantra for spiritual well-being'], colors: [], auspiciousDates: [] };

  // Palmistry — primary table first, then fallback to ai_analysis_status
  // DB schema: palmistry_submissions has column analysis_result (singular, JSONB)
  let palmistryResult = palmistryRes.data
    ? { completed: true, keyFindings: palmistryRes.data.analysis_result?.key_findings || ['Palmistry analysis completed'] }
    : null;
  if (!palmistryResult && aiResults['palmistry']) {
    const p = aiResults['palmistry'];
    palmistryResult = {
      completed: true,
      keyFindings: p.key_findings || p.keyFindings || p.insights?.map((i: any) => i.content || i).filter(Boolean) || ['Palmistry analysis completed'],
    };
  }

  // Handwriting — primary table is handwriting_analysis with detailed columns
  // DB schema: dominant_personality_traits (text[]), emotional_traits (jsonb), etc.
  let handwritingResult = handwritingRes.data
    ? {
        completed: true,
        traits: handwritingRes.data.dominant_personality_traits
          || (handwritingRes.data.emotional_traits ? Object.keys(handwritingRes.data.emotional_traits) : null)
          || ['Handwriting analysis completed']
      }
    : null;
  if (!handwritingResult && aiResults['handwriting']) {
    const h = aiResults['handwriting'];
    handwritingResult = {
      completed: true,
      traits: h.traits || h.key_traits || h.insights?.map((i: any) => i.content || i).filter(Boolean) || ['Handwriting analysis completed'],
    };
  }

  // Voice — primary table first, then fallback
  const voiceResult = voiceRes.data
    ? { completed: true, traits: voiceRes.data.analysis_results?.traits || ['Voice analysis completed'] }
    : null;

  // Personal details — use birth data from astrology_birthdata or fall back to user_profiles
  const userDob = dob || userProfileRes.data?.date_of_birth || '';

  return {
    personalDetails: {
      name,
      dateOfBirth: userDob,
      timeOfBirth: tob !== '06:00' ? tob : '',
      placeOfBirth: pob,
    },
    vedicAnalysis,
    numerology: numData,
    palmistry: palmistryResult,
    mbti: mbtiData,
    psychological: psychData,
    values: valuesData,
    handwriting: handwritingResult,
    voice: voiceResult,
    predictions: { personalityBased, vedicBased, combined },
    remedies,
    generatedAt: new Date().toISOString(),
  };
}

// ─── Combined Insights ──────────────────────────────────────────

function generateCombinedInsights(
  vedic: VedicChartData | null,
  mbti: MBTIData | null,
  psych: PsychologicalData | null
): string[] {
  const insights: string[] = [];

  if (vedic && mbti) {
    const element = VEDIC_SIGNS[vedic.ascendant.signIndex]?.element || 'Fire';
    insights.push(`Your ${mbti.type} personality type combined with a ${element} ascendant (${vedic.ascendant.sign}) creates a unique blend of ${element === 'Fire' ? 'passionate action' : element === 'Earth' ? 'practical stability' : element === 'Air' ? 'intellectual curiosity' : 'emotional depth'} with ${mbti.type.startsWith('I') ? 'introspective' : 'expressive'} energy.`);
  }

  if (vedic && psych) {
    const moonElement = VEDIC_SIGNS[vedic.moonSign?.sign ? VEDIC_SIGNS.findIndex(s => s.name === vedic.moonSign.sign) : 0]?.element || 'Water';
    if (psych.attachmentStyle) {
      insights.push(`Your ${psych.attachmentStyle} attachment style resonates with your ${moonElement} Moon sign (${vedic.moonSign.sign}), suggesting emotional patterns rooted in both psychological conditioning and karmic tendencies.`);
    }
  }

  if (mbti && psych) {
    const eqLabel = (psych.emotionalIntelligence || 0) > 70 ? 'high' : (psych.emotionalIntelligence || 0) > 40 ? 'moderate' : 'developing';
    insights.push(`Your ${mbti.type} type paired with ${eqLabel} emotional intelligence (${psych.emotionalIntelligence || 0}%) suggests ${eqLabel === 'high' ? 'strong natural capacity for empathetic leadership and deep relationships' : 'growing capacity for self-awareness and relational depth'}.`);
  }

  if (insights.length === 0) {
    insights.push('Complete more analysis modalities to unlock powerful integrated insights combining Vedic wisdom with modern psychology.');
  }

  return insights;
}

// ─── Exports for chart component ────────────────────────────────

export { VEDIC_SIGNS, NAKSHATRAS, BHAVA_NAMES, PLANET_ABBREVIATIONS };
