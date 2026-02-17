/**
 * Numerology Calculation Engine
 * Implements Pythagorean numerology system for Life Path, Expression,
 * Soul Urge, and Personality number calculations.
 */

const PYTHAGOREAN_MAP: Record<string, number> = {
  a: 1, b: 2, c: 3, d: 4, e: 5, f: 6, g: 7, h: 8, i: 9,
  j: 1, k: 2, l: 3, m: 4, n: 5, o: 6, p: 7, q: 8, r: 9,
  s: 1, t: 2, u: 3, v: 4, w: 5, x: 6, y: 7, z: 8
};

const VOWELS = new Set(['a', 'e', 'i', 'o', 'u']);

const MASTER_NUMBERS = new Set([11, 22, 33]);

/**
 * Reduce a number to a single digit (or master number 11, 22, 33)
 */
function reduceToSingle(num: number): number {
  while (num > 9 && !MASTER_NUMBERS.has(num)) {
    num = String(num).split('').reduce((sum, d) => sum + parseInt(d, 10), 0);
  }
  return num;
}

/**
 * Calculate Life Path Number from birth date.
 * Sum month + day + year digits, reducing each component first.
 * @param birthDate ISO date string (YYYY-MM-DD)
 */
export function calculateLifePathNumber(birthDate: string): number {
  const date = new Date(birthDate);
  if (isNaN(date.getTime())) throw new Error('Invalid birth date');

  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = date.getFullYear();

  const reducedMonth = reduceToSingle(month);
  const reducedDay = reduceToSingle(day);
  const reducedYear = reduceToSingle(
    String(year).split('').reduce((s, d) => s + parseInt(d, 10), 0)
  );

  return reduceToSingle(reducedMonth + reducedDay + reducedYear);
}

/**
 * Calculate Expression Number (Destiny Number) from full birth name.
 * Sum all letters' Pythagorean values.
 */
export function calculateExpressionNumber(fullName: string): number {
  const sum = fullName
    .toLowerCase()
    .split('')
    .filter(ch => PYTHAGOREAN_MAP[ch] !== undefined)
    .reduce((total, ch) => total + PYTHAGOREAN_MAP[ch], 0);
  return reduceToSingle(sum);
}

/**
 * Calculate Soul Urge Number (Heart's Desire) from vowels in name.
 */
export function calculateSoulUrgeNumber(fullName: string): number {
  const sum = fullName
    .toLowerCase()
    .split('')
    .filter(ch => VOWELS.has(ch) && PYTHAGOREAN_MAP[ch] !== undefined)
    .reduce((total, ch) => total + PYTHAGOREAN_MAP[ch], 0);
  return reduceToSingle(sum);
}

/**
 * Calculate Personality Number from consonants in name.
 */
export function calculatePersonalityNumber(fullName: string): number {
  const sum = fullName
    .toLowerCase()
    .split('')
    .filter(ch => !VOWELS.has(ch) && PYTHAGOREAN_MAP[ch] !== undefined)
    .reduce((total, ch) => total + PYTHAGOREAN_MAP[ch], 0);
  return reduceToSingle(sum);
}

/**
 * Calculate Personal Year Number.
 * Based on birth month + birth day + current year.
 */
export function calculatePersonalYear(birthDate: string, currentYear?: number): number {
  const date = new Date(birthDate);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const year = currentYear || new Date().getFullYear();

  return reduceToSingle(
    reduceToSingle(month) + reduceToSingle(day) + reduceToSingle(
      String(year).split('').reduce((s, d) => s + parseInt(d, 10), 0)
    )
  );
}

export interface NumerologyProfile {
  lifePathNumber: number;
  expressionNumber: number;
  soulUrgeNumber: number;
  personalityNumber: number;
  personalYear: number;
}

/**
 * Calculate complete numerology profile.
 */
export function calculateNumerologyProfile(
  birthDate: string,
  fullBirthName: string
): NumerologyProfile {
  return {
    lifePathNumber: calculateLifePathNumber(birthDate),
    expressionNumber: calculateExpressionNumber(fullBirthName),
    soulUrgeNumber: calculateSoulUrgeNumber(fullBirthName),
    personalityNumber: calculatePersonalityNumber(fullBirthName),
    personalYear: calculatePersonalYear(birthDate)
  };
}

/**
 * Get basic meaning for a Life Path number (template-based, no AI needed).
 */
export function getLifePathMeaning(number: number): string {
  const meanings: Record<number, string> = {
    1: 'The Leader — Independent, ambitious, pioneering. You forge your own path and inspire others through action.',
    2: 'The Mediator — Diplomatic, sensitive, cooperative. You bring harmony and excel at partnerships.',
    3: 'The Communicator — Creative, expressive, social. You uplift others through art, words, and joy.',
    4: 'The Builder — Practical, disciplined, reliable. You create lasting foundations and value stability.',
    5: 'The Explorer — Adventurous, versatile, freedom-loving. You thrive on change and new experiences.',
    6: 'The Nurturer — Responsible, caring, family-oriented. You find purpose in service and love.',
    7: 'The Seeker — Analytical, spiritual, introspective. You pursue truth and deeper understanding.',
    8: 'The Achiever — Authoritative, ambitious, material mastery. You manifest abundance and lead with power.',
    9: 'The Humanitarian — Compassionate, wise, selfless. You serve the greater good with universal love.',
    11: 'Master Number 11 — The Intuitive. Visionary spiritual insight combined with practical inspiration.',
    22: 'Master Number 22 — The Master Builder. Turns dreams into reality on a grand scale.',
    33: 'Master Number 33 — The Master Teacher. Embodies compassion, healing, and spiritual upliftment.'
  };
  return meanings[number] || 'A unique numerological vibration with special significance.';
}

/**
 * Get compatibility assessment between two Life Path numbers.
 */
export function getNumerologyCompatibility(num1: number, num2: number): {
  score: number;
  description: string;
} {
  // Reduce master numbers for compatibility lookup
  const n1 = num1 > 9 ? reduceToSingle(num1 % 10 + Math.floor(num1 / 10)) : num1;
  const n2 = num2 > 9 ? reduceToSingle(num2 % 10 + Math.floor(num2 / 10)) : num2;

  // Compatibility matrix (simplified: same or complementary numbers score higher)
  const diff = Math.abs(n1 - n2);
  const sum = reduceToSingle(n1 + n2);

  let score: number;
  if (n1 === n2) {
    score = 85; // Same number: strong understanding but potential echo chamber
  } else if (diff <= 2 || sum <= 3) {
    score = 78;
  } else if ([1, 5, 7].includes(n1) && [1, 5, 7].includes(n2)) {
    score = 72; // Independent numbers together
  } else if ([2, 4, 6].includes(n1) && [2, 4, 6].includes(n2)) {
    score = 80; // Nurturing numbers together
  } else if ([3, 6, 9].includes(n1) && [3, 6, 9].includes(n2)) {
    score = 75; // Creative/humanitarian numbers
  } else {
    score = 60 + Math.floor(Math.random() * 15); // Moderate base with variation
  }

  const description = score >= 80
    ? 'Strong natural alignment — your core vibrations complement each other well.'
    : score >= 70
    ? 'Good compatibility — some areas of natural harmony with growth opportunities.'
    : 'Complementary differences — requires awareness but can lead to balanced partnership.';

  return { score, description };
}
