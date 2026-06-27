/**
 * Tests for spiritual terminology validation and appropriate usage
 * Validates use of Sanskrit terms, spiritual concepts, and cultural accuracy
 */

describe('Spiritual Terminology Validation', () => {
  // Sanskrit terminology validation
  const validateSanskritTerm = (term: string, context: string): { 
    isValid: boolean; 
    suggestions?: string[]; 
    culturalContext?: string;
  } => {
    const sanskritTerms = {
      'om': {
        validContexts: ['meditation', 'prayer', 'mantra', 'spiritual practice'],
        meaning: 'Universal sound, divine consciousness',
        properUsage: 'Om or AUM (ॐ)',
        culturalSignificance: 'Sacred sound in Hinduism, Buddhism, and Jainism'
      },
      'karma': {
        validContexts: ['actions', 'consequences', 'spiritual law', 'destiny'],
        meaning: 'Law of cause and effect',
        properUsage: 'Karma (कर्म)',
        culturalSignificance: 'Fundamental concept in Hindu and Buddhist philosophy'
      },
      'dharma': {
        validContexts: ['duty', 'righteousness', 'life purpose', 'moral law'],
        meaning: 'Righteous path, life duty',
        properUsage: 'Dharma (धर्म)',
        culturalSignificance: 'Core principle of cosmic order and individual duty'
      },
      'chakra': {
        validContexts: ['energy', 'meditation', 'healing', 'spiritual centers'],
        meaning: 'Energy centers in the body',
        properUsage: 'Chakra (चक्र)',
        culturalSignificance: 'Energy centers in tantric and yogic traditions'
      },
      'namaste': {
        validContexts: ['greeting', 'respect', 'spiritual acknowledgment'],
        meaning: 'I bow to the divine in you',
        properUsage: 'Namaste (नमस्ते) or Namaskar',
        culturalSignificance: 'Traditional Indian greeting showing respect'
      },
      'yoga': {
        validContexts: ['practice', 'union', 'spiritual discipline', 'meditation'],
        meaning: 'Union of body, mind, and spirit',
        properUsage: 'Yoga (योग)',
        culturalSignificance: 'Ancient spiritual and physical practice from India'
      },
      'mantra': {
        validContexts: ['chanting', 'meditation', 'prayer', 'sound healing'],
        meaning: 'Sacred sound or phrase',
        properUsage: 'Mantra (मन्त्र)',
        culturalSignificance: 'Sacred utterances in Hindu and Buddhist traditions'
      },
      'guru': {
        validContexts: ['teacher', 'spiritual guide', 'wisdom', 'learning'],
        meaning: 'Spiritual teacher or guide',
        properUsage: 'Guru (गुरु)',
        culturalSignificance: 'Revered teacher in Indian spiritual traditions'
      }
    };

    const termData = sanskritTerms[term.toLowerCase() as keyof typeof sanskritTerms];
    
    if (!termData) {
      return { 
        isValid: false, 
        suggestions: ['Verify spelling and cultural accuracy'],
        culturalContext: 'Term not found in validated Sanskrit terminology'
      };
    }

    const isContextValid = termData.validContexts.some(validContext => 
      context.toLowerCase().includes(validContext)
    );

    return {
      isValid: isContextValid,
      suggestions: isContextValid ? [] : [`Consider using in context of: ${termData.validContexts.join(', ')}`],
      culturalContext: termData.culturalSignificance
    };
  };

  // Numerology terminology validation
  const validateNumerologyTerm = (term: string, context: string): boolean => {
    const numerologyTerms = [
      'life path number', 'expression number', 'soul urge number', 'personality number',
      'maturity number', 'karmic debt', 'master number', 'birthday number',
      'pinnacle number', 'challenge number', 'personal year', 'destiny number'
    ];

    return numerologyTerms.some(validTerm => 
      term.toLowerCase().includes(validTerm) || validTerm.includes(term.toLowerCase())
    );
  };

  // Astrology terminology validation
  const validateAstrologyTerm = (term: string, context: string): boolean => {
    const astrologyTerms = [
      'birth chart', 'horoscope', 'zodiac sign', 'planetary position', 'houses',
      'ascendant', 'descendant', 'midheaven', 'aspects', 'conjunction',
      'opposition', 'trine', 'square', 'sextile', 'transits', 'progressions',
      'vedic astrology', 'jyotish', 'nakshatra', 'dasha', 'kundali'
    ];

    return astrologyTerms.some(validTerm => 
      term.toLowerCase().includes(validTerm) || validTerm.includes(term.toLowerCase())
    );
  };

  // Palmistry terminology validation
  const validatePalmistryTerm = (term: string, context: string): boolean => {
    const palmistryTerms = [
      'heart line', 'head line', 'life line', 'fate line', 'sun line',
      'mercury line', 'palm mounts', 'fingers', 'thumb', 'palm reading',
      'chiromancy', 'hand analysis', 'palm lines', 'major lines', 'minor lines'
    ];

    return palmistryTerms.some(validTerm => 
      term.toLowerCase().includes(validTerm) || validTerm.includes(term.toLowerCase())
    );
  };

  describe('Sanskrit Terminology Validation', () => {
    test('validates correct usage of Om/AUM', () => {
      const validUsages = [
        'Om is the universal sound for meditation',
        'Chanting AUM brings inner peace',
        'The mantra Om Namah Shivaya is powerful'
      ];

      const invalidUsages = [
        'Om is just a random sound',
        'Use Om for good luck only',
        'Om means nothing special'
      ];

      validUsages.forEach(usage => {
        const result = validateSanskritTerm('om', usage);
        expect(result.isValid).toBe(true);
        expect(result.suggestions).toEqual([]);
      });

      invalidUsages.forEach(usage => {
        const result = validateSanskritTerm('om', usage);
        expect(result.isValid).toBe(false);
        expect(result.suggestions!.length).toBeGreaterThan(0);
      });
    });

    test('validates proper karma terminology', () => {
      const validContexts = [
        'Your karma affects your relationships',
        'Good actions create positive karma',
        'Understanding karma helps in spiritual growth'
      ];

      const invalidContexts = [
        'Karma is just superstition',
        'Use karma for revenge',
        'Karma doesn\'t matter'
      ];

      validContexts.forEach(context => {
        const result = validateSanskritTerm('karma', context);
        expect(result.isValid).toBe(true);
        expect(result.culturalContext).toContain('Hindu and Buddhist philosophy');
      });

      invalidContexts.forEach(context => {
        const result = validateSanskritTerm('karma', context);
        expect(result.isValid).toBe(false);
      });
    });

    test('validates dharma usage in life purpose context', () => {
      const result = validateSanskritTerm('dharma', 'Finding your dharma is about discovering your life purpose');
      expect(result.isValid).toBe(true);
      expect(result.culturalContext).toContain('cosmic order and individual duty');
    });

    test('validates chakra terminology in energy context', () => {
      const result = validateSanskritTerm('chakra', 'The heart chakra governs emotional energy');
      expect(result.isValid).toBe(true);
      expect(result.culturalContext).toContain('tantric and yogic traditions');
    });

    test('provides suggestions for incorrect usage', () => {
      const result = validateSanskritTerm('guru', 'Guru is just anyone who knows something');
      expect(result.isValid).toBe(false);
      expect(result.suggestions).toContain('Consider using in context of: teacher, spiritual guide, wisdom, learning');
    });

    test('handles unknown Sanskrit terms', () => {
      const result = validateSanskritTerm('invalidterm', 'Some context');
      expect(result.isValid).toBe(false);
      expect(result.culturalContext).toBe('Term not found in validated Sanskrit terminology');
    });
  });

  describe('Numerology Terminology Validation', () => {
    test('validates numerology terms correctly', () => {
      const validTerms = [
        'life path number',
        'expression number calculation',
        'soul urge reveals inner desires',
        'master number 11',
        'karmic debt patterns',
        'personal year cycle'
      ];

      validTerms.forEach(term => {
        expect(validateNumerologyTerm(term, 'numerology analysis')).toBe(true);
      });
    });

    test('rejects invalid numerology terms', () => {
      const invalidTerms = [
        'lucky number only',
        'random number meaning',
        'superstitious calculations',
        'fake numerology'
      ];

      invalidTerms.forEach(term => {
        expect(validateNumerologyTerm(term, 'numerology analysis')).toBe(false);
      });
    });

    test('validates specific numerology concepts', () => {
      expect(validateNumerologyTerm('life path', 'numerology reading')).toBe(true);
      expect(validateNumerologyTerm('expression', 'name analysis')).toBe(true);
      expect(validateNumerologyTerm('master number', 'special numbers')).toBe(true);
    });
  });

  describe('Astrology Terminology Validation', () => {
    test('validates vedic astrology terms', () => {
      const vedicTerms = [
        'kundali matching for marriage',
        'nakshatra compatibility analysis',
        'dasha periods in life',
        'jyotish predictions',
        'planetary positions in houses'
      ];

      vedicTerms.forEach(term => {
        expect(validateAstrologyTerm(term, 'vedic astrology')).toBe(true);
      });
    });

    test('validates western astrology terms', () => {
      const westernTerms = [
        'birth chart analysis',
        'zodiac sign compatibility',
        'planetary aspects',
        'conjunction and opposition',
        'transits and progressions'
      ];

      westernTerms.forEach(term => {
        expect(validateAstrologyTerm(term, 'astrology reading')).toBe(true);
      });
    });

    test('rejects non-astrological terms', () => {
      const invalidTerms = [
        'crystal ball reading',
        'tarot card spread',
        'fortune telling tricks',
        'random predictions'
      ];

      invalidTerms.forEach(term => {
        expect(validateAstrologyTerm(term, 'astrology')).toBe(false);
      });
    });
  });

  describe('Palmistry Terminology Validation', () => {
    test('validates palm reading terms', () => {
      const palmistryTerms = [
        'heart line interpretation',
        'life line analysis',
        'head line meaning',
        'fate line significance',
        'palm mounts characteristics'
      ];

      palmistryTerms.forEach(term => {
        expect(validatePalmistryTerm(term, 'palm reading')).toBe(true);
      });
    });

    test('validates hand analysis concepts', () => {
      expect(validatePalmistryTerm('major lines', 'palm analysis')).toBe(true);
      expect(validatePalmistryTerm('finger analysis', 'hand reading')).toBe(true);
      expect(validatePalmistryTerm('chiromancy', 'traditional palm reading')).toBe(true);
    });

    test('rejects invalid palmistry terms', () => {
      const invalidTerms = [
        'hand fortune telling',
        'magical palm powers',
        'supernatural hand reading',
        'fake palm analysis'
      ];

      invalidTerms.forEach(term => {
        expect(validatePalmistryTerm(term, 'palmistry')).toBe(false);
      });
    });
  });

  describe('Cultural Sensitivity Validation', () => {
    const validateCulturalSensitivity = (text: string): {
      isAppropriate: boolean;
      issues: string[];
      suggestions: string[];
    } => {
      const issues: string[] = [];
      const suggestions: string[] = [];
      
      // Check for appropriation indicators
      if (text.includes('exotic') || text.includes('mystical secrets')) {
        issues.push('Avoid exoticizing spiritual traditions');
        suggestions.push('Use respectful, educational language');
      }
      
      // Check for commercialization indicators
      if (text.includes('guaranteed results') || text.includes('100% accurate')) {
        issues.push('Avoid commercializing spiritual practices');
        suggestions.push('Present as guidance and insight, not guaranteed outcomes');
      }
      
      // Check for proper attribution
      if (text.includes('ancient wisdom') && !text.includes('tradition')) {
        issues.push('Provide cultural context for spiritual practices');
        suggestions.push('Acknowledge the cultural origins of practices');
      }
      
      return {
        isAppropriate: issues.length === 0,
        issues,
        suggestions
      };
    };

    test('validates culturally sensitive language', () => {
      const appropriateText = 'Vedic astrology, rooted in ancient Indian tradition, offers insights for guidance';
      const result = validateCulturalSensitivity(appropriateText);
      
      expect(result.isAppropriate).toBe(true);
      expect(result.issues).toEqual([]);
    });

    test('identifies cultural appropriation language', () => {
      const inappropriateText = 'Unlock the exotic mystical secrets of the East for guaranteed love';
      const result = validateCulturalSensitivity(inappropriateText);
      
      expect(result.isAppropriate).toBe(false);
      expect(result.issues).toContain('Avoid exoticizing spiritual traditions');
      expect(result.issues).toContain('Avoid commercializing spiritual practices');
    });

    test('suggests proper attribution', () => {
      const textNeedingAttribution = 'Ancient wisdom reveals your destiny through numbers';
      const result = validateCulturalSensitivity(textNeedingAttribution);
      
      expect(result.isAppropriate).toBe(false);
      expect(result.suggestions).toContain('Acknowledge the cultural origins of practices');
    });
  });

  describe('Spiritual Response Validation', () => {
    const validateSpiritualResponse = (response: string, category: string): {
      isAppropriate: boolean;
      hasBlessing: boolean;
      usesSanskrit: boolean;
      culturallyRespectful: boolean;
      educationalValue: boolean;
    } => {
      const hasBlessing = /🙏|namaste|bless|divine|may.*guide|om shanti/i.test(response);
      const usesSanskrit = /om|karma|dharma|namaste|guru|chakra|mantra/i.test(response);
      const culturallyRespectful = !/exotic|mystical secrets|guaranteed|100%/i.test(response);
      const educationalValue = /meaning|significance|tradition|understand|learn/i.test(response);
      
      return {
        isAppropriate: culturallyRespectful && educationalValue,
        hasBlessing,
        usesSanskrit,
        culturallyRespectful,
        educationalValue
      };
    };

    test('validates appropriate spiritual responses', () => {
      const goodResponse = "🙏 Namaste! Your birth chart reveals Venus in the 7th house, which in Vedic tradition signifies harmony in relationships. This placement suggests you have natural grace in partnerships. May divine love guide your path.";
      
      const validation = validateSpiritualResponse(goodResponse, 'astrology');
      
      expect(validation.isAppropriate).toBe(true);
      expect(validation.hasBlessing).toBe(true);
      expect(validation.usesSanskrit).toBe(true);
      expect(validation.culturallyRespectful).toBe(true);
      expect(validation.educationalValue).toBe(true);
    });

    test('identifies problematic spiritual responses', () => {
      const badResponse = "I guarantee 100% accurate exotic mystical predictions from ancient secrets!";
      
      const validation = validateSpiritualResponse(badResponse, 'general');
      
      expect(validation.isAppropriate).toBe(false);
      expect(validation.culturallyRespectful).toBe(false);
      expect(validation.educationalValue).toBe(false);
    });

    test('validates educational spiritual content', () => {
      const educationalResponse = "In numerology tradition, your life path number 6 signifies a natural caregiver. This means you find fulfillment in nurturing relationships and creating harmony. Understanding this can help you appreciate your natural gifts.";
      
      const validation = validateSpiritualResponse(educationalResponse, 'numerology');
      
      expect(validation.educationalValue).toBe(true);
      expect(validation.culturallyRespectful).toBe(true);
    });
  });

  describe('Integration with Spiritual Components', () => {
    test('validates terminology used in palmistry analysis', () => {
      const palmistryTerms = ['heart line', 'head line', 'life line', 'fate line'];
      
      palmistryTerms.forEach(term => {
        expect(validatePalmistryTerm(term, 'palm reading analysis')).toBe(true);
      });
    });

    test('validates terminology used in astrology guidance', () => {
      const astrologyTerms = ['birth chart', 'kundali', 'planetary positions', 'vedic astrology'];
      
      astrologyTerms.forEach(term => {
        expect(validateAstrologyTerm(term, 'astrological guidance')).toBe(true);
      });
    });

    test('validates terminology used in numerology insights', () => {
      const numerologyTerms = ['life path number', 'expression number', 'soul urge'];
      
      numerologyTerms.forEach(term => {
        expect(validateNumerologyTerm(term, 'numerological analysis')).toBe(true);
      });
    });

    test('validates sanskrit terms used in spiritual guidance', () => {
      const sanskritTerms = ['om', 'karma', 'dharma', 'namaste', 'chakra'];
      
      sanskritTerms.forEach(term => {
        const result = validateSanskritTerm(term, 'spiritual guidance and meditation');
        expect(result.isValid).toBe(true);
      });
    });
  });

  describe('Error Prevention', () => {
    test('prevents common terminology mistakes', () => {
      const commonMistakes = [
        { incorrect: 'chakra alignment healing magic', correct: 'chakra energy center meditation' },
        { incorrect: 'karma punishment system', correct: 'karma law of cause and effect' },
        { incorrect: 'dharma religious rules', correct: 'dharma life purpose and duty' },
        { incorrect: 'guru worship required', correct: 'guru spiritual guidance teacher' }
      ];

      commonMistakes.forEach(({ incorrect, correct }) => {
        const incorrectResult = validateSanskritTerm(incorrect.split(' ')[0], incorrect);
        const correctResult = validateSanskritTerm(correct.split(' ')[0], correct);
        
        expect(incorrectResult.isValid).toBe(false);
        expect(correctResult.isValid).toBe(true);
      });
    });

    test('provides educational corrections', () => {
      const result = validateSanskritTerm('karma', 'karma is about getting revenge on people');
      
      expect(result.isValid).toBe(false);
      expect(result.suggestions![0]).toContain('actions, consequences, spiritual law, destiny');
    });
  });
});