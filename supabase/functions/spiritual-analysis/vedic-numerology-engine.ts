// Enhanced Vedic Numerology Engine with Authentic Calculations
// Following traditional Vedic (Sankhya Shastra) and Pythagorean methods

export interface NumerologyBirthData {
  dateOfBirth: string;
  fullName: string;
  preferredName?: string;
  motherName?: string;
  fatherName?: string;
  birthPlace?: {
    city: string;
    country: string;
  };
}

export interface VedicNumerologyChart {
  // Core Numbers
  lifePathNumber: {
    number: number;
    calculation: string;
    meaning: string;
    characteristics: string[];
    challenges: string[];
    lifePurpose: string;
    compatibleNumbers: number[];
  };

  destinyNumber: {
    number: number;
    calculation: string;
    meaning: string;
    talents: string[];
    careerPath: string[];
    lifeGoals: string[];
  };

  soulUrgeNumber: {
    number: number;
    calculation: string;
    meaning: string;
    innerDesires: string[];
    motivations: string[];
    spiritualPath: string[];
  };

  personalityNumber: {
    number: number;
    calculation: string;
    meaning: string;
    externalTraits: string[];
    firstImpressions: string[];
    publicImage: string[];
  };

  maturityNumber: {
    number: number;
    calculation: string;
    meaning: string;
    laterLifeGoals: string[];
    wisdomAchieved: string[];
  };

  // Vedic Specific Numbers
  birthDayNumber: {
    number: number;
    meaning: string;
    planetaryInfluence: string;
    characteristics: string[];
    luckyDays: number[];
    favorableColors: string[];
  };

  nameMandala: {
    vowelTotal: number;
    consonantTotal: number;
    totalValue: number;
    harmonyIndex: number;
    powerNumbers: number[];
  };

  // Karmic Numbers
  karmicNumbers: Array<{
    number: number;
    meaning: string;
    pastLifeLessons: string[];
    currentLifeChallenges: string[];
    resolutionPath: string[];
  }>;

  // Life Cycles and Peaks
  lifecyclePeriods: {
    formativeYears: { period: string; influence: number; themes: string[] };
    productiveYears: { period: string; influence: number; themes: string[] };
    harvestYears: { period: string; influence: number; themes: string[] };
  };

  pinnacles: Array<{
    ageRange: string;
    pinnacleNumber: number;
    opportunities: string[];
    challenges: string[];
    guidance: string[];
  }>;

  // Personal Year and Month Cycles
  currentCycles: {
    personalYear: {
      number: number;
      theme: string;
      opportunities: string[];
      challenges: string[];
      advice: string[];
    };
    personalMonth: {
      number: number;
      theme: string;
      focus: string[];
    };
  };
}

export interface NumerologyReport {
  personalProfile: {
    corePersonality: string[];
    strengthsAndTalents: string[];
    lifeSkills: string[];
    innerMotivations: string[];
    publicPersona: string[];
    lifeChallenges: string[];
  };

  relationshipAnalysis: {
    loveAndRomance: {
      idealPartnerTraits: string[];
      relationshipStyle: string[];
      compatibilityFactors: string[];
      romanticNumbers: number[];
      relationshipChallenges: string[];
    };
    friendship: {
      friendshipStyle: string[];
      idealFriendTypes: string[];
      socialStrengths: string[];
    };
    family: {
      familyRole: string[];
      parentingStyle: string[];
      familyDynamics: string[];
    };
  };

  careerAndMoney: {
    careerPath: {
      idealProfessions: string[];
      workStyle: string[];
      leadershipQualities: string[];
      careerChallenges: string[];
    };
    financialPattern: {
      moneyAttitude: string[];
      wealthPotential: string[];
      spendingTendencies: string[];
      investmentAdvice: string[];
    };
    businessPotential: {
      entrepreneurialTraits: string[];
      businessNumbers: number[];
      partnershipCompatibility: string[];
    };
  };

  healthAndWellness: {
    physicalHealth: {
      healthTendencies: string[];
      vulnerableAreas: string[];
      healingMethods: string[];
      exercisePreferences: string[];
    };
    mentalHealth: {
      mentalStrengths: string[];
      stressPatterns: string[];
      relaxationMethods: string[];
      mindfulnessPractices: string[];
    };
  };

  spiritualPath: {
    spiritualPurpose: string[];
    karmicLessons: string[];
    pastLifeInfluences: string[];
    meditationStyles: string[];
    spiritualPractices: string[];
    enlightenmentPath: string[];
  };

  futurePredictions: {
    nextYear: {
      overallTheme: string;
      monthlyForecasts: Array<{
        month: string;
        focus: string;
        opportunities: string[];
        challenges: string[];
      }>;
    };
    next5Years: Array<{
      year: number;
      theme: string;
      majorInfluences: string[];
      opportunities: string[];
      challenges: string[];
    }>;
    lifePhases: {
      [phase: string]: {
        ageRange: string;
        themes: string[];
        opportunities: string[];
        challenges: string[];
      };
    };
  };

  remediesAndEnhancements: {
    luckyNumbers: number[];
    favorableColors: string[];
    gemstones: string[];
    metals: string[];
    directions: string[];
    days: string[];
    mantras: string[];
    yantraRecommendations: string[];
  };
}

// Vedic Number Meanings with Planetary Associations
const VEDIC_NUMBER_MEANINGS = {
  1: {
    planet: 'Sun',
    element: 'Fire',
    characteristics: ['Leadership', 'Independence', 'Pioneer', 'Ambitious', 'Creative'],
    challenges: ['Ego', 'Stubbornness', 'Loneliness', 'Domination'],
    colors: ['Orange', 'Gold', 'Yellow'],
    gemstones: ['Ruby', 'Garnet', 'Amber'],
    career: ['CEO', 'Entrepreneur', 'Leader', 'Designer', 'Inventor']
  },
  2: {
    planet: 'Moon',
    element: 'Water',
    characteristics: ['Cooperation', 'Diplomacy', 'Sensitivity', 'Intuition', 'Peace-making'],
    challenges: ['Over-sensitivity', 'Indecision', 'Dependency', 'Moodiness'],
    colors: ['White', 'Silver', 'Light blue'],
    gemstones: ['Pearl', 'Moonstone', 'Opal'],
    career: ['Counselor', 'Diplomat', 'Artist', 'Healer', 'Teacher']
  },
  3: {
    planet: 'Jupiter',
    element: 'Fire',
    characteristics: ['Communication', 'Creativity', 'Optimism', 'Expression', 'Joy'],
    challenges: ['Scattered energy', 'Superficiality', 'Gossip', 'Mood swings'],
    colors: ['Yellow', 'Orange', 'Purple'],
    gemstones: ['Yellow Sapphire', 'Topaz', 'Citrine'],
    career: ['Writer', 'Speaker', 'Artist', 'Teacher', 'Entertainer']
  },
  4: {
    planet: 'Rahu (North Node)',
    element: 'Earth',
    characteristics: ['Stability', 'Hard work', 'Organization', 'Reliability', 'Discipline'],
    challenges: ['Rigidity', 'Stubbornness', 'Narrow-mindedness', 'Pessimism'],
    colors: ['Blue', 'Grey', 'Brown'],
    gemstones: ['Hessonite', 'Sapphire', 'Gomed'],
    career: ['Manager', 'Engineer', 'Accountant', 'Builder', 'Organizer']
  },
  5: {
    planet: 'Mercury',
    element: 'Earth',
    characteristics: ['Freedom', 'Adventure', 'Versatility', 'Communication', 'Quick-thinking'],
    challenges: ['Restlessness', 'Impatience', 'Irresponsibility', 'Addiction'],
    colors: ['Green', 'Silver', 'Light colors'],
    gemstones: ['Emerald', 'Peridot', 'Green Tourmaline'],
    career: ['Writer', 'Travel agent', 'Salesperson', 'Journalist', 'Consultant']
  },
  6: {
    planet: 'Venus',
    element: 'Water',
    characteristics: ['Nurturing', 'Responsibility', 'Harmony', 'Beauty', 'Healing'],
    challenges: ['Perfectionism', 'Self-sacrifice', 'Interference', 'Anxiety'],
    colors: ['Pink', 'Blue', 'Green'],
    gemstones: ['Diamond', 'White Sapphire', 'Zircon'],
    career: ['Healer', 'Teacher', 'Artist', 'Counselor', 'Interior designer']
  },
  7: {
    planet: 'Ketu (South Node)',
    element: 'Water',
    characteristics: ['Spirituality', 'Analysis', 'Mystery', 'Intuition', 'Wisdom'],
    challenges: ['Isolation', 'Pessimism', 'Secretiveness', 'Depression'],
    colors: ['Violet', 'Purple', 'Sea green'],
    gemstones: ["Cat's Eye", 'Amethyst', 'Aquamarine'],
    career: ['Researcher', 'Mystic', 'Analyst', 'Scientist', 'Spiritual teacher']
  },
  8: {
    planet: 'Saturn',
    element: 'Earth',
    characteristics: ['Ambition', 'Material success', 'Authority', 'Discipline', 'Karma'],
    challenges: ['Materialism', 'Harshness', 'Impatience', 'Stress'],
    colors: ['Black', 'Dark blue', 'Brown'],
    gemstones: ['Blue Sapphire', 'Black Onyx', 'Amethyst'],
    career: ['Executive', 'Businessman', 'Politician', 'Judge', 'Real estate']
  },
  9: {
    planet: 'Mars',
    element: 'Fire',
    characteristics: ['Humanitarianism', 'Compassion', 'Generosity', 'Completion', 'Wisdom'],
    challenges: ['Emotional extremes', 'Possessiveness', 'Moodiness', 'Impulsiveness'],
    colors: ['Red', 'Orange', 'Pink'],
    gemstones: ['Red Coral', 'Ruby', 'Garnet'],
    career: ['Humanitarian', 'Healer', 'Artist', 'Teacher', 'Philanthropist']
  }
};

export class VedicNumerologyEngine {
  static analyzeNumerology(birthData: NumerologyBirthData): VedicNumerologyChart {
    const lifePathNumber = this.calculateLifePath(birthData.dateOfBirth);
    const destinyNumber = this.calculateDestinyNumber(birthData.fullName);
    const soulUrgeNumber = this.calculateSoulUrge(birthData.fullName);
    const personalityNumber = this.calculatePersonality(birthData.fullName);
    const maturityNumber = this.calculateMaturity(lifePathNumber.number, destinyNumber.number);
    const birthDayNumber = this.calculateBirthDay(birthData.dateOfBirth);
    const nameMandala = this.calculateNameMandala(birthData.fullName);
    const karmicNumbers = this.identifyKarmicNumbers(birthData.dateOfBirth, birthData.fullName);
    const lifecyclePeriods = this.calculateLifecyclePeriods(birthData.dateOfBirth, birthData.fullName);
    const pinnacles = this.calculatePinnacles(birthData.dateOfBirth);
    const currentCycles = this.calculateCurrentCycles(birthData.dateOfBirth);

    return {
      lifePathNumber,
      destinyNumber,
      soulUrgeNumber,
      personalityNumber,
      maturityNumber,
      birthDayNumber,
      nameMandala,
      karmicNumbers,
      lifecyclePeriods,
      pinnacles,
      currentCycles
    };
  }

  static generateNumerologyReport(chart: VedicNumerologyChart, birthData: NumerologyBirthData): NumerologyReport {
    return {
      personalProfile: this.generatePersonalProfile(chart),
      relationshipAnalysis: this.generateRelationshipAnalysis(chart),
      careerAndMoney: this.generateCareerAnalysis(chart),
      healthAndWellness: this.generateHealthAnalysis(chart),
      spiritualPath: this.generateSpiritualAnalysis(chart),
      futurePredictions: this.generateFuturePredictions(chart, birthData),
      remediesAndEnhancements: this.generateRemedies(chart)
    };
  }

  // Core number calculations
  private static calculateLifePath(dateOfBirth: string): any {
    const date = new Date(dateOfBirth);
    const day = date.getDate();
    const month = date.getMonth() + 1;
    const year = date.getFullYear();

    // Add all digits
    let sum = day + month + year;
    const calculation = `${day} + ${month} + ${year} = ${sum}`;

    // Reduce to single digit (except master numbers)
    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      const digits = sum.toString().split('').map(Number);
      sum = digits.reduce((acc, digit) => acc + digit, 0);
    }

    const meaning = VEDIC_NUMBER_MEANINGS[sum] || VEDIC_NUMBER_MEANINGS[1];

    return {
      number: sum,
      calculation: calculation,
      meaning: `Life Path ${sum} - The ${this.getLifePathTitle(sum)}`,
      characteristics: meaning.characteristics,
      challenges: meaning.challenges,
      lifePurpose: this.getLifePurpose(sum),
      compatibleNumbers: this.getCompatibleNumbers(sum)
    };
  }

  private static calculateDestinyNumber(fullName: string): any {
    const letterValues = {
      A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, I: 9,
      J: 1, K: 2, L: 3, M: 4, N: 5, O: 6, P: 7, Q: 8, R: 9,
      S: 1, T: 2, U: 3, V: 4, W: 5, X: 6, Y: 7, Z: 8
    };

    let sum = 0;
    const nameUpper = fullName.toUpperCase().replace(/[^A-Z]/g, '');

    for (let char of nameUpper) {
      sum += letterValues[char] || 0;
    }

    const calculation = `${fullName} = ${sum}`;

    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }

    return {
      number: sum,
      calculation: calculation,
      meaning: `Destiny ${sum} - Your Life Mission`,
      talents: this.getDestinyTalents(sum),
      careerPath: VEDIC_NUMBER_MEANINGS[sum]?.career || [],
      lifeGoals: this.getLifeGoals(sum)
    };
  }

  private static calculateSoulUrge(fullName: string): any {
    const vowelValues = { A: 1, E: 5, I: 9, O: 6, U: 3, Y: 7 };

    let sum = 0;
    const nameUpper = fullName.toUpperCase().replace(/[^A-Z]/g, '');

    for (let char of nameUpper) {
      if (vowelValues[char]) {
        sum += vowelValues[char];
      }
    }

    while (sum > 9 && sum !== 11 && sum !== 22 && sum !== 33) {
      sum = sum.toString().split('').map(Number).reduce((acc, digit) => acc + digit, 0);
    }

    return {
      number: sum,
      calculation: `Vowels in ${fullName} = ${sum}`,
      meaning: `Soul Urge ${sum} - Your Inner Desires`,
      innerDesires: this.getSoulUrgeDesires(sum),
      motivations: this.getMotivations(sum),
      spiritualPath: this.getSpiritualPath(sum)
    };
  }

  // Enhanced analysis methods
  private static generatePersonalProfile(chart: VedicNumerologyChart): any {
    const lifePathTraits = VEDIC_NUMBER_MEANINGS[chart.lifePathNumber.number];
    const destinyTraits = VEDIC_NUMBER_MEANINGS[chart.destinyNumber.number];

    return {
      corePersonality: [
        ...lifePathTraits?.characteristics || [],
        `Driven by ${chart.soulUrgeNumber.meaning.toLowerCase()}`,
        `Natural ${chart.personalityNumber.meaning.toLowerCase()} qualities`
      ],
      strengthsAndTalents: [
        ...chart.destinyNumber.talents,
        `Strong in ${lifePathTraits?.planet} influenced areas`,
        `Excels in ${destinyTraits?.element} element activities`
      ],
      lifeSkills: this.combineSkills(chart),
      innerMotivations: chart.soulUrgeNumber.motivations,
      publicPersona: chart.personalityNumber.externalTraits,
      lifeChallenges: [
        ...lifePathTraits?.challenges || [],
        ...chart.karmicNumbers.flatMap(k => k.currentLifeChallenges)
      ]
    };
  }

  private static generateRelationshipAnalysis(chart: VedicNumerologyChart): any {
    return {
      loveAndRomance: {
        idealPartnerTraits: this.getIdealPartnerTraits(chart),
        relationshipStyle: this.getRelationshipStyle(chart),
        compatibilityFactors: this.getCompatibilityFactors(chart),
        romanticNumbers: this.getRomanticNumbers(chart),
        relationshipChallenges: this.getRelationshipChallenges(chart)
      },
      friendship: {
        friendshipStyle: this.getFriendshipStyle(chart),
        idealFriendTypes: this.getIdealFriendTypes(chart),
        socialStrengths: this.getSocialStrengths(chart)
      },
      family: {
        familyRole: this.getFamilyRole(chart),
        parentingStyle: this.getParentingStyle(chart),
        familyDynamics: this.getFamilyDynamics(chart)
      }
    };
  }

  private static generateFuturePredictions(chart: VedicNumerologyChart, birthData: NumerologyBirthData): any {
    const currentYear = new Date().getFullYear();
    const birthYear = new Date(birthData.dateOfBirth).getFullYear();

    return {
      nextYear: this.predictNextYear(chart, currentYear),
      next5Years: this.predict5Years(chart, currentYear),
      lifePhases: this.predictLifePhases(chart, birthYear)
    };
  }

  // Helper methods for detailed calculations
  private static getLifePathTitle(number: number): string {
    const titles = {
      1: 'Leader', 2: 'Peacemaker', 3: 'Creative Communicator',
      4: 'Master Builder', 5: 'Freedom Seeker', 6: 'Nurturer',
      7: 'Seeker of Truth', 8: 'Material Master', 9: 'Universal Humanitarian',
      11: 'Illuminator', 22: 'Master Builder', 33: 'Master Teacher'
    };
    return titles[number] || 'Seeker';
  }

  private static getLifePurpose(number: number): string {
    const purposes = {
      1: 'To lead and inspire others through innovative ideas and independent action',
      2: 'To create harmony and cooperation, serving as a mediator and diplomat',
      3: 'To inspire and uplift others through creative expression and communication',
      4: 'To build lasting foundations and bring order to chaos through hard work',
      5: 'To experience and teach freedom, adventure, and positive change',
      6: 'To nurture and heal others, creating beauty and harmony in the world',
      7: 'To seek spiritual truth and share wisdom gained through deep contemplation',
      8: 'To master material success while maintaining spiritual values',
      9: 'To serve humanity with compassion and universal love'
    };
    return purposes[number] || 'To grow spiritually through life experiences';
  }

  private static getCompatibleNumbers(number: number): number[] {
    const compatibility = {
      1: [3, 5, 9], 2: [2, 4, 6, 8], 3: [1, 3, 5],
      4: [2, 4, 6, 8], 5: [1, 3, 5, 7], 6: [2, 4, 6, 8],
      7: [5, 7, 9], 8: [2, 4, 6, 8], 9: [1, 7, 9]
    };
    return compatibility[number] || [1, 5, 7];
  }

  // ... Additional helper methods would continue here for complete functionality
}