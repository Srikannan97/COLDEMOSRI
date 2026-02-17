/**
 * Vimshottari Dasha Calculator
 * Calculates Dasha periods, transit predictions, and auspicious dates
 * based on Vedic astrology principles.
 */

// ─── Types ──────────────────────────────────────────────────────

export interface DashaPeriod {
  planet: string;
  startDate: Date;
  endDate: Date;
  durationYears: number;
  interpretation: string;
  subPeriods: SubPeriod[];
}

export interface SubPeriod {
  planet: string;
  startDate: Date;
  endDate: Date;
  durationDays: number;
  interpretation: string;
}

export interface TransitPrediction {
  planet: string;
  transitType: string;
  description: string;
  startDate: Date;
  endDate: Date;
  impact: 'positive' | 'neutral' | 'challenging';
  areas: string[];
}

export interface AuspiciousDate {
  date: Date;
  type: string;
  description: string;
  favorableFor: string[];
  strength: 'strong' | 'moderate' | 'mild';
}

// ─── Constants ──────────────────────────────────────────────────

// Vimshottari Dasha: 9 planetary periods totaling 120 years
const DASHA_SEQUENCE = [
  { planet: 'Ketu',    years: 7 },
  { planet: 'Venus',   years: 20 },
  { planet: 'Sun',     years: 6 },
  { planet: 'Moon',    years: 10 },
  { planet: 'Mars',    years: 7 },
  { planet: 'Rahu',    years: 18 },
  { planet: 'Jupiter', years: 16 },
  { planet: 'Saturn',  years: 19 },
  { planet: 'Mercury', years: 17 },
];

const TOTAL_DASHA_YEARS = 120;

// Nakshatra to ruling planet mapping (27 Nakshatras)
const NAKSHATRA_RULERS: Record<string, string> = {
  'Ashwini': 'Ketu', 'Bharani': 'Venus', 'Krittika': 'Sun',
  'Rohini': 'Moon', 'Mrigashira': 'Mars', 'Ardra': 'Rahu',
  'Punarvasu': 'Jupiter', 'Pushya': 'Saturn', 'Ashlesha': 'Mercury',
  'Magha': 'Ketu', 'Purva Phalguni': 'Venus', 'Uttara Phalguni': 'Sun',
  'Hasta': 'Moon', 'Chitra': 'Mars', 'Swati': 'Rahu',
  'Vishakha': 'Jupiter', 'Anuradha': 'Saturn', 'Jyeshtha': 'Mercury',
  'Mula': 'Ketu', 'Purva Ashadha': 'Venus', 'Uttara Ashadha': 'Sun',
  'Shravana': 'Moon', 'Dhanishta': 'Mars', 'Shatabhisha': 'Rahu',
  'Purva Bhadrapada': 'Jupiter', 'Uttara Bhadrapada': 'Saturn', 'Revati': 'Mercury',
};

// Planet interpretations for Mahadasha
const MAHADASHA_INTERPRETATIONS: Record<string, string> = {
  'Ketu': 'A period of spiritual awakening, detachment, and inner transformation. Focus on letting go of material attachments and developing intuition.',
  'Venus': 'A period of love, beauty, creativity, and material comfort. Relationships flourish, artistic pursuits thrive, and luxury may increase.',
  'Sun': 'A period of authority, self-confidence, and recognition. Leadership qualities emerge, career advancement is likely, and vitality increases.',
  'Moon': 'A period of emotional sensitivity, nurturing, and domestic happiness. Relationships deepen, intuition strengthens, and travel may feature prominently.',
  'Mars': 'A period of energy, courage, and action. Physical vitality is high, competitive spirit increases, and property matters may arise.',
  'Rahu': 'A period of worldly ambition, unconventional pursuits, and material gains through innovation. Foreign connections and technology may play important roles.',
  'Jupiter': 'A period of wisdom, expansion, prosperity, and spiritual growth. Education, children, and dharmic activities are favoured.',
  'Saturn': 'A period of discipline, hard work, and karmic lessons. Slow but steady progress, responsibility, and maturity define this time.',
  'Mercury': 'A period of intellect, communication, and commerce. Business, learning, writing, and social connections are emphasised.',
};

// Sub-period interpretations (brief)
const ANTARDASHA_INTERPRETATIONS: Record<string, string> = {
  'Ketu': 'Spiritual insights and possible confusion',
  'Venus': 'Romance, comfort, and artistic expression',
  'Sun': 'Confidence, authority, and recognition',
  'Moon': 'Emotional depth and nurturing energy',
  'Mars': 'Energy, drive, and decisive action',
  'Rahu': 'Ambition, worldly growth, and innovation',
  'Jupiter': 'Wisdom, expansion, and good fortune',
  'Saturn': 'Discipline, hard work, and patience',
  'Mercury': 'Communication, intellect, and business',
};

// ─── Core Calculations ──────────────────────────────────────────

/**
 * Calculate all Vimshottari Dasha periods from birth.
 * The starting Dasha is determined by the birth Nakshatra's ruling planet.
 * The balance of the first Dasha depends on Moon's position within the Nakshatra.
 */
export function calculateDashaPeriods(
  birthDate: Date,
  birthNakshatra: string,
  moonDegreeInNakshatra?: number // 0-1 representing progress through nakshatra
): DashaPeriod[] {
  const ruler = NAKSHATRA_RULERS[birthNakshatra];
  if (!ruler) {
    // Fallback: estimate from birth month/day
    return calculateDashaPeriodsFromDate(birthDate);
  }

  // Find starting index in the Dasha sequence
  const startIndex = DASHA_SEQUENCE.findIndex(d => d.planet === ruler);
  if (startIndex === -1) return calculateDashaPeriodsFromDate(birthDate);

  // Balance of first Dasha: how much of the ruling planet's Dasha remains at birth
  // moonDegreeInNakshatra = 0 means just entered nakshatra (full Dasha remaining)
  // moonDegreeInNakshatra = 1 means about to leave (almost no Dasha remaining)
  const progress = moonDegreeInNakshatra ?? 0.5; // Default to middle
  const firstDashaTotal = DASHA_SEQUENCE[startIndex].years;
  const remainingYears = firstDashaTotal * (1 - progress);

  const periods: DashaPeriod[] = [];
  let currentDate = new Date(birthDate);

  // Generate all Dasha periods (cycle through 120 years from birth)
  for (let cycle = 0; cycle < 2; cycle++) { // 2 cycles = 240 years covers any lifespan
    for (let i = 0; i < DASHA_SEQUENCE.length; i++) {
      const seqIndex = (startIndex + i) % DASHA_SEQUENCE.length;
      const entry = DASHA_SEQUENCE[seqIndex];

      // First period uses remaining balance
      const years = (cycle === 0 && i === 0) ? remainingYears : entry.years;
      if (years <= 0) continue;

      const startMs = currentDate.getTime();
      const endMs = startMs + years * 365.25 * 24 * 60 * 60 * 1000;
      const endDate = new Date(endMs);

      // Only include periods that are relevant (within reasonable lifespan)
      if (currentDate.getFullYear() - birthDate.getFullYear() > 120) break;

      const subPeriods = calculateSubPeriods(
        entry.planet,
        currentDate,
        endDate,
        seqIndex
      );

      periods.push({
        planet: entry.planet,
        startDate: new Date(currentDate),
        endDate,
        durationYears: years,
        interpretation: MAHADASHA_INTERPRETATIONS[entry.planet] || '',
        subPeriods,
      });

      currentDate = endDate;
    }
  }

  return periods;
}

/**
 * Fallback: calculate Dasha from birth date alone (simplified).
 * Uses a deterministic method based on day of year to estimate starting Nakshatra.
 */
function calculateDashaPeriodsFromDate(birthDate: Date): DashaPeriod[] {
  const dayOfYear = Math.floor(
    (birthDate.getTime() - new Date(birthDate.getFullYear(), 0, 0).getTime()) / (24 * 60 * 60 * 1000)
  );
  // Map day of year to approximate Nakshatra index (27 Nakshatras over ~365 days)
  const nakshatraIndex = Math.floor((dayOfYear / 365.25) * 27) % 27;
  const nakshatraNames = Object.keys(NAKSHATRA_RULERS);
  const nakshatra = nakshatraNames[nakshatraIndex];
  const progress = (dayOfYear % (365.25 / 27)) / (365.25 / 27);

  return calculateDashaPeriods(birthDate, nakshatra, progress);
}

/**
 * Calculate Antardasha (sub-periods) within a Mahadasha.
 */
function calculateSubPeriods(
  mahadashaPlanet: string,
  startDate: Date,
  endDate: Date,
  startIndex: number
): SubPeriod[] {
  const totalMs = endDate.getTime() - startDate.getTime();
  const mahadashaTotalYears = DASHA_SEQUENCE.find(d => d.planet === mahadashaPlanet)?.years || 1;
  const subPeriods: SubPeriod[] = [];
  let currentMs = startDate.getTime();

  // Sub-periods follow same sequence starting from Mahadasha lord
  const mahaIndex = DASHA_SEQUENCE.findIndex(d => d.planet === mahadashaPlanet);
  if (mahaIndex === -1) return [];

  for (let i = 0; i < DASHA_SEQUENCE.length; i++) {
    const subIndex = (mahaIndex + i) % DASHA_SEQUENCE.length;
    const subEntry = DASHA_SEQUENCE[subIndex];

    // Proportion of sub-period = (sub planet years / total 120) * Mahadasha duration
    const subDurationMs = (subEntry.years / TOTAL_DASHA_YEARS) * totalMs;
    const subEndMs = currentMs + subDurationMs;

    subPeriods.push({
      planet: subEntry.planet,
      startDate: new Date(currentMs),
      endDate: new Date(subEndMs),
      durationDays: Math.round(subDurationMs / (24 * 60 * 60 * 1000)),
      interpretation: `${mahadashaPlanet}-${subEntry.planet}: ${ANTARDASHA_INTERPRETATIONS[subEntry.planet] || 'Mixed influences'}`,
    });

    currentMs = subEndMs;
  }

  return subPeriods;
}

/**
 * Get the current Mahadasha and Antardasha periods for a given date.
 */
export function getCurrentDashaPeriod(
  periods: DashaPeriod[],
  currentDate: Date = new Date()
): { mahadasha: DashaPeriod | null; antardasha: SubPeriod | null } {
  const now = currentDate.getTime();

  for (const period of periods) {
    if (now >= period.startDate.getTime() && now < period.endDate.getTime()) {
      // Found current Mahadasha — find current Antardasha
      let currentSub: SubPeriod | null = null;
      for (const sub of period.subPeriods) {
        if (now >= sub.startDate.getTime() && now < sub.endDate.getTime()) {
          currentSub = sub;
          break;
        }
      }
      return { mahadasha: period, antardasha: currentSub };
    }
  }

  return { mahadasha: null, antardasha: null };
}

/**
 * Calculate simplified transit predictions.
 * Focuses on major transits: Saturn (Sade Sati), Jupiter, Rahu/Ketu.
 */
export function calculateTransitPredictions(
  birthData: { birthDate: string; nakshatra?: string; rashi?: string },
  currentDate: Date = new Date()
): TransitPrediction[] {
  const predictions: TransitPrediction[] = [];
  const now = currentDate.getTime();

  // Saturn transit (Sade Sati approximation — ~7.5 year cycle)
  const birthYear = new Date(birthData.birthDate).getFullYear();
  const yearsSinceBirth = currentDate.getFullYear() - birthYear;
  // Saturn takes ~29.5 years to orbit; Sade Sati starts when Saturn enters sign before Moon sign
  const saturnCyclePosition = (yearsSinceBirth % 29.5) / 29.5;

  if (saturnCyclePosition > 0.35 && saturnCyclePosition < 0.6) {
    // Approximate Sade Sati period
    const startDate = new Date(now - 365 * 24 * 60 * 60 * 1000);
    const endDate = new Date(now + 2 * 365 * 24 * 60 * 60 * 1000);
    predictions.push({
      planet: 'Saturn',
      transitType: 'Sade Sati',
      description: 'Saturn is transiting near your natal Moon, bringing a period of karmic lessons, discipline, and transformation. This is a time for patience and inner strength.',
      startDate,
      endDate,
      impact: 'challenging',
      areas: ['Career', 'Health', 'Relationships', 'Self-discipline'],
    });
  }

  // Jupiter transit (moves through each sign in ~1 year)
  const jupiterCycle = (yearsSinceBirth % 12) / 12;
  if (jupiterCycle > 0.3 && jupiterCycle < 0.5) {
    predictions.push({
      planet: 'Jupiter',
      transitType: 'Jupiter Return',
      description: 'Jupiter is approaching a favourable position, bringing expansion, opportunities, and wisdom. A period of growth in learning and relationships.',
      startDate: new Date(now),
      endDate: new Date(now + 6 * 30 * 24 * 60 * 60 * 1000),
      impact: 'positive',
      areas: ['Education', 'Spirituality', 'Wealth', 'Children'],
    });
  }

  // Rahu/Ketu transit (18 year cycle)
  const rahuCycle = (yearsSinceBirth % 18) / 18;
  if (rahuCycle > 0.45 && rahuCycle < 0.55) {
    predictions.push({
      planet: 'Rahu',
      transitType: 'Rahu Transit',
      description: 'Rahu is influencing your chart, encouraging bold moves, unconventional thinking, and material ambition. Be mindful of over-reaching.',
      startDate: new Date(now - 3 * 30 * 24 * 60 * 60 * 1000),
      endDate: new Date(now + 9 * 30 * 24 * 60 * 60 * 1000),
      impact: 'neutral',
      areas: ['Career Ambition', 'Technology', 'Foreign Connections', 'Innovation'],
    });
  }

  // Always include a general beneficial period
  if (predictions.length === 0) {
    predictions.push({
      planet: 'Jupiter',
      transitType: 'Benefic Period',
      description: 'Current planetary positions support steady progress. Focus on your goals with consistency and patience.',
      startDate: currentDate,
      endDate: new Date(now + 3 * 30 * 24 * 60 * 60 * 1000),
      impact: 'positive',
      areas: ['General Well-being', 'Relationships', 'Personal Growth'],
    });
  }

  return predictions;
}

/**
 * Calculate auspicious dates for the next N days.
 * Simplified Muhurta calculation based on Tithi and Nakshatra cycles.
 */
export function calculateAuspiciousDates(
  birthData: { birthDate: string; nakshatra?: string },
  range: { start: Date; end: Date }
): AuspiciousDate[] {
  const dates: AuspiciousDate[] = [];
  const startMs = range.start.getTime();
  const endMs = range.end.getTime();
  const dayMs = 24 * 60 * 60 * 1000;

  // Determine birth Nakshatra ruler for personal favorable days
  const birthRuler = birthData.nakshatra
    ? NAKSHATRA_RULERS[birthData.nakshatra]
    : null;

  for (let ms = startMs; ms <= endMs; ms += dayMs) {
    const date = new Date(ms);
    const dayOfWeek = date.getDay();
    const dayOfMonth = date.getDate();

    // Tithi-based auspiciousness (simplified: certain lunar days are favorable)
    const lunarDay = dayOfMonth % 15;
    const isFullMoon = dayOfMonth === 15;
    const isNewMoon = dayOfMonth === 30 || dayOfMonth === 1;

    // Favorable Tithis: 2, 3, 5, 7, 10, 11, 13
    const favorableTithis = [2, 3, 5, 7, 10, 11, 13];
    const isFavorableTithi = favorableTithis.includes(lunarDay);

    // Day-planet correlations
    const dayPlanet: Record<number, string> = {
      0: 'Sun', 1: 'Moon', 2: 'Mars', 3: 'Mercury', 4: 'Jupiter', 5: 'Venus', 6: 'Saturn'
    };
    const todayPlanet = dayPlanet[dayOfWeek];
    const isPersonalDay = birthRuler && todayPlanet === birthRuler;

    // Thursday (Jupiter) is universally auspicious
    const isThursday = dayOfWeek === 4;
    // Friday (Venus) is good for relationships
    const isFriday = dayOfWeek === 5;

    if (isFullMoon) {
      dates.push({
        date,
        type: 'Purnima',
        description: 'Full Moon — excellent for spiritual practices, meditation, and new beginnings.',
        favorableFor: ['Spiritual Practices', 'Meditation', 'Relationships', 'New Ventures'],
        strength: 'strong',
      });
    } else if (isPersonalDay && isFavorableTithi) {
      dates.push({
        date,
        type: 'Personal Auspicious Day',
        description: `Your birth Nakshatra ruler ${birthRuler} governs this day on a favorable Tithi.`,
        favorableFor: ['Personal Goals', 'Important Decisions', 'Relationships'],
        strength: 'strong',
      });
    } else if (isThursday && isFavorableTithi) {
      dates.push({
        date,
        type: 'Guru Day',
        description: 'Jupiter-ruled day with favorable lunar energy — ideal for learning, wisdom, and growth.',
        favorableFor: ['Education', 'Spiritual Growth', 'Business Expansion'],
        strength: 'moderate',
      });
    } else if (isFriday && isFavorableTithi) {
      dates.push({
        date,
        type: 'Shukra Day',
        description: 'Venus-ruled day with harmonious energy — perfect for love, beauty, and partnerships.',
        favorableFor: ['Relationships', 'Marriage', 'Creative Projects', 'Social Events'],
        strength: 'moderate',
      });
    } else if (isFavorableTithi && !isNewMoon) {
      dates.push({
        date,
        type: 'Favorable Tithi',
        description: 'Positive lunar phase supporting constructive activities.',
        favorableFor: ['General Activities', 'Travel', 'Health'],
        strength: 'mild',
      });
    }
  }

  return dates;
}
