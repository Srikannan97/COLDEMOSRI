// Spiritual Compatibility Analyzer
// HeartConnect Phase 2: Enhanced AI Integration

import { supabase } from '../config';

export interface SpiritualAnalysis {
  palmistryCompatibility: number;
  astrologicalCompatibility: number;
  numerologicalCompatibility: number;
  handwritingCompatibility: number;
  overallSpiritualCompatibility: number;
  spiritualInsights: string[];
}

export interface PalmistryData {
  handShape: string;
  fingerLength: string;
  palmLines: {
    heartLine: string;
    headLine: string;
    lifeLine: string;
    fateLine?: string;
  };
  mounts: string[];
  palmTexture: string;
}

export interface AstrologicalData {
  sunSign: string;
  moonSign: string;
  ascendant: string;
  venus: string;
  mars: string;
  birthChart: any;
}

export interface NumerologicalData {
  lifePath: number;
  expression: number;
  soulUrge: number;
  personality: number;
  birthDay: number;
}

export interface HandwritingData {
  size: string;
  slant: string;
  pressure: string;
  spacing: string;
  baseline: string;
  letterForms: string[];
}

export class SpiritualCompatibilityAnalyzer {
  async analyzeSpiritualCompatibility(
    userId1: string, 
    userId2: string
  ): Promise<SpiritualAnalysis> {
    try {
      // Get spiritual data for both users
      const [spiritual1, spiritual2] = await Promise.all([
        this.getSpiritualData(userId1),
        this.getSpiritualData(userId2)
      ]);

      if (!spiritual1 || !spiritual2) {
        throw new Error('Unable to retrieve spiritual data for compatibility analysis');
      }

      // Perform individual analyses
      const palmistryCompatibility = await this.analyzePalmistryCompatibility(
        spiritual1.palmistry, 
        spiritual2.palmistry
      );
      
      const astrologicalCompatibility = await this.analyzeAstrologicalCompatibility(
        spiritual1.astrology, 
        spiritual2.astrology
      );
      
      const numerologicalCompatibility = await this.analyzeNumerologicalCompatibility(
        spiritual1.numerology, 
        spiritual2.numerology
      );
      
      const handwritingCompatibility = await this.analyzeHandwritingCompatibility(
        spiritual1.handwriting, 
        spiritual2.handwriting
      );

      // Calculate overall spiritual compatibility
      const overallSpiritualCompatibility = (
        palmistryCompatibility * 0.3 +
        astrologicalCompatibility * 0.3 +
        numerologicalCompatibility * 0.2 +
        handwritingCompatibility * 0.2
      );

      // Generate spiritual insights
      const spiritualInsights = await this.generateSpiritualInsights({
        palmistryCompatibility,
        astrologicalCompatibility,
        numerologicalCompatibility,
        handwritingCompatibility,
        overallSpiritualCompatibility
      }, spiritual1, spiritual2);

      return {
        palmistryCompatibility: Math.round(palmistryCompatibility * 100) / 100,
        astrologicalCompatibility: Math.round(astrologicalCompatibility * 100) / 100,
        numerologicalCompatibility: Math.round(numerologicalCompatibility * 100) / 100,
        handwritingCompatibility: Math.round(handwritingCompatibility * 100) / 100,
        overallSpiritualCompatibility: Math.round(overallSpiritualCompatibility * 100) / 100,
        spiritualInsights
      };

    } catch (error) {
      console.error('Error analyzing spiritual compatibility:', error);
      throw error;
    }
  }

  private async getSpiritualData(userId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('individual_spiritual_insights')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) {
        console.error('Error fetching spiritual data:', error);
        return null;
      }

      return {
        palmistry: this.parsePalmistryData(data.palmistry_analysis),
        astrology: this.parseAstrologicalData(data.astrological_data),
        numerology: this.parseNumerologicalData(data.numerological_analysis),
        handwriting: this.parseHandwritingData(data.handwriting_analysis)
      };

    } catch (error) {
      console.error('Error retrieving spiritual data:', error);
      return null;
    }
  }

  private parsePalmistryData(data: any): PalmistryData | null {
    if (!data) return null;
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      return {
        handShape: parsed.handShape || 'unknown',
        fingerLength: parsed.fingerLength || 'medium',
        palmLines: {
          heartLine: parsed.palmLines?.heartLine || 'normal',
          headLine: parsed.palmLines?.headLine || 'normal',
          lifeLine: parsed.palmLines?.lifeLine || 'normal',
          fateLine: parsed.palmLines?.fateLine
        },
        mounts: parsed.mounts || [],
        palmTexture: parsed.palmTexture || 'medium'
      };
    } catch {
      return null;
    }
  }

  private parseAstrologicalData(data: any): AstrologicalData | null {
    if (!data) return null;
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      return {
        sunSign: parsed.sunSign || 'unknown',
        moonSign: parsed.moonSign || 'unknown',
        ascendant: parsed.ascendant || 'unknown',
        venus: parsed.venus || 'unknown',
        mars: parsed.mars || 'unknown',
        birthChart: parsed.birthChart || {}
      };
    } catch {
      return null;
    }
  }

  private parseNumerologicalData(data: any): NumerologicalData | null {
    if (!data) return null;
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      return {
        lifePath: parsed.lifePath || 0,
        expression: parsed.expression || 0,
        soulUrge: parsed.soulUrge || 0,
        personality: parsed.personality || 0,
        birthDay: parsed.birthDay || 0
      };
    } catch {
      return null;
    }
  }

  private parseHandwritingData(data: any): HandwritingData | null {
    if (!data) return null;
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      return {
        size: parsed.size || 'medium',
        slant: parsed.slant || 'upright',
        pressure: parsed.pressure || 'medium',
        spacing: parsed.spacing || 'normal',
        baseline: parsed.baseline || 'straight',
        letterForms: parsed.letterForms || []
      };
    } catch {
      return null;
    }
  }

  private async analyzePalmistryCompatibility(
    palmistry1: PalmistryData | null, 
    palmistry2: PalmistryData | null
  ): Promise<number> {
    if (!palmistry1 || !palmistry2) return 0.5; // Neutral if no data

    let compatibility = 0;
    let factors = 0;

    // Hand shape compatibility
    if (palmistry1.handShape && palmistry2.handShape) {
      const handShapeMatch = this.getHandShapeCompatibility(palmistry1.handShape, palmistry2.handShape);
      compatibility += handShapeMatch;
      factors++;
    }

    // Heart line compatibility (emotional compatibility)
    if (palmistry1.palmLines.heartLine && palmistry2.palmLines.heartLine) {
      const heartLineMatch = this.getHeartLineCompatibility(
        palmistry1.palmLines.heartLine, 
        palmistry2.palmLines.heartLine
      );
      compatibility += heartLineMatch * 2; // Double weight for emotional compatibility
      factors += 2;
    }

    // Head line compatibility (intellectual compatibility)
    if (palmistry1.palmLines.headLine && palmistry2.palmLines.headLine) {
      const headLineMatch = this.getHeadLineCompatibility(
        palmistry1.palmLines.headLine, 
        palmistry2.palmLines.headLine
      );
      compatibility += headLineMatch;
      factors++;
    }

    // Mount compatibility
    const mountMatch = this.getMountCompatibility(palmistry1.mounts, palmistry2.mounts);
    compatibility += mountMatch;
    factors++;

    return factors > 0 ? compatibility / factors : 0.5;
  }

  private getHandShapeCompatibility(shape1: string, shape2: string): number {
    const compatibilityMatrix: { [key: string]: { [key: string]: number } } = {
      'earth': { 'earth': 0.9, 'fire': 0.6, 'air': 0.4, 'water': 0.7 },
      'fire': { 'earth': 0.6, 'fire': 0.8, 'air': 0.9, 'water': 0.3 },
      'air': { 'earth': 0.4, 'fire': 0.9, 'air': 0.8, 'water': 0.6 },
      'water': { 'earth': 0.7, 'fire': 0.3, 'air': 0.6, 'water': 0.9 }
    };

    return compatibilityMatrix[shape1]?.[shape2] || 0.5;
  }

  private getHeartLineCompatibility(line1: string, line2: string): number {
    const emotionalTypes: { [key: string]: number } = {
      'curved': 0.8, // Emotional, expressive
      'straight': 0.6, // Practical, reserved
      'broken': 0.4, // Complex emotional patterns
      'chained': 0.3 // Emotional challenges
    };

    const score1 = emotionalTypes[line1] || 0.5;
    const score2 = emotionalTypes[line2] || 0.5;
    
    // Compatibility based on complementary emotional styles
    return 1 - Math.abs(score1 - score2);
  }

  private getHeadLineCompatibility(line1: string, line2: string): number {
    const intellectualTypes: { [key: string]: number } = {
      'long': 0.8, // Analytical, detailed thinking
      'short': 0.6, // Intuitive, practical
      'curved': 0.7, // Creative, imaginative
      'straight': 0.7 // Logical, systematic
    };

    const score1 = intellectualTypes[line1] || 0.5;
    const score2 = intellectualTypes[line2] || 0.5;
    
    return 1 - Math.abs(score1 - score2);
  }

  private getMountCompatibility(mounts1: string[], mounts2: string[]): number {
    if (mounts1.length === 0 || mounts2.length === 0) return 0.5;
    
    const intersection = mounts1.filter(mount => mounts2.includes(mount));
    const union = [...new Set([...mounts1, ...mounts2])];
    
    return intersection.length / union.length;
  }

  private async analyzeAstrologicalCompatibility(
    astrology1: AstrologicalData | null, 
    astrology2: AstrologicalData | null
  ): Promise<number> {
    if (!astrology1 || !astrology2) return 0.5;

    let compatibility = 0;
    let factors = 0;

    // Sun sign compatibility
    const sunCompatibility = this.getSunSignCompatibility(astrology1.sunSign, astrology2.sunSign);
    compatibility += sunCompatibility * 2; // Double weight
    factors += 2;

    // Moon sign compatibility (emotional)
    const moonCompatibility = this.getMoonSignCompatibility(astrology1.moonSign, astrology2.moonSign);
    compatibility += moonCompatibility * 1.5;
    factors += 1.5;

    // Venus compatibility (love style)
    const venusCompatibility = this.getVenusCompatibility(astrology1.venus, astrology2.venus);
    compatibility += venusCompatibility * 1.5;
    factors += 1.5;

    // Mars compatibility (passion/energy)
    const marsCompatibility = this.getMarsCompatibility(astrology1.mars, astrology2.mars);
    compatibility += marsCompatibility;
    factors++;

    return factors > 0 ? compatibility / factors : 0.5;
  }

  private getSunSignCompatibility(sign1: string, sign2: string): number {
    // Simplified astrological compatibility matrix
    const compatibilityMatrix: { [key: string]: { [key: string]: number } } = {
      'aries': { 'leo': 0.9, 'sagittarius': 0.9, 'gemini': 0.7, 'aquarius': 0.7, 'cancer': 0.3, 'capricorn': 0.3 },
      'taurus': { 'virgo': 0.9, 'capricorn': 0.9, 'cancer': 0.7, 'pisces': 0.7, 'leo': 0.3, 'aquarius': 0.3 },
      'gemini': { 'libra': 0.9, 'aquarius': 0.9, 'aries': 0.7, 'leo': 0.7, 'virgo': 0.3, 'pisces': 0.3 },
      'cancer': { 'scorpio': 0.9, 'pisces': 0.9, 'taurus': 0.7, 'virgo': 0.7, 'aries': 0.3, 'libra': 0.3 },
      'leo': { 'aries': 0.9, 'sagittarius': 0.9, 'gemini': 0.7, 'libra': 0.7, 'taurus': 0.3, 'scorpio': 0.3 },
      'virgo': { 'taurus': 0.9, 'capricorn': 0.9, 'cancer': 0.7, 'scorpio': 0.7, 'gemini': 0.3, 'sagittarius': 0.3 },
      'libra': { 'gemini': 0.9, 'aquarius': 0.9, 'leo': 0.7, 'sagittarius': 0.7, 'cancer': 0.3, 'capricorn': 0.3 },
      'scorpio': { 'cancer': 0.9, 'pisces': 0.9, 'virgo': 0.7, 'capricorn': 0.7, 'leo': 0.3, 'aquarius': 0.3 },
      'sagittarius': { 'aries': 0.9, 'leo': 0.9, 'libra': 0.7, 'aquarius': 0.7, 'virgo': 0.3, 'pisces': 0.3 },
      'capricorn': { 'taurus': 0.9, 'virgo': 0.9, 'scorpio': 0.7, 'pisces': 0.7, 'aries': 0.3, 'libra': 0.3 },
      'aquarius': { 'gemini': 0.9, 'libra': 0.9, 'aries': 0.7, 'sagittarius': 0.7, 'taurus': 0.3, 'scorpio': 0.3 },
      'pisces': { 'cancer': 0.9, 'scorpio': 0.9, 'taurus': 0.7, 'capricorn': 0.7, 'gemini': 0.3, 'sagittarius': 0.3 }
    };

    return compatibilityMatrix[sign1.toLowerCase()]?.[sign2.toLowerCase()] || 0.5;
  }

  private getMoonSignCompatibility(sign1: string, sign2: string): number {
    // Moon sign compatibility (emotional connection)
    return this.getSunSignCompatibility(sign1, sign2) * 0.9; // Slightly lower than sun compatibility
  }

  private getVenusCompatibility(venus1: string, venus2: string): number {
    // Venus compatibility (love styles)
    return this.getSunSignCompatibility(venus1, venus2) * 1.1; // Slightly higher for love compatibility
  }

  private getMarsCompatibility(mars1: string, mars2: string): number {
    // Mars compatibility (passion and energy)
    return this.getSunSignCompatibility(mars1, mars2) * 0.8;
  }

  private async analyzeNumerologicalCompatibility(
    numerology1: NumerologicalData | null, 
    numerology2: NumerologicalData | null
  ): Promise<number> {
    if (!numerology1 || !numerology2) return 0.5;

    let compatibility = 0;
    let factors = 0;

    // Life path compatibility (most important)
    if (numerology1.lifePath && numerology2.lifePath) {
      const lifePathCompatibility = this.getLifePathCompatibility(numerology1.lifePath, numerology2.lifePath);
      compatibility += lifePathCompatibility * 3;
      factors += 3;
    }

    // Expression compatibility
    if (numerology1.expression && numerology2.expression) {
      const expressionCompatibility = this.getNumberCompatibility(numerology1.expression, numerology2.expression);
      compatibility += expressionCompatibility * 2;
      factors += 2;
    }

    // Soul urge compatibility
    if (numerology1.soulUrge && numerology2.soulUrge) {
      const soulUrgeCompatibility = this.getNumberCompatibility(numerology1.soulUrge, numerology2.soulUrge);
      compatibility += soulUrgeCompatibility;
      factors++;
    }

    return factors > 0 ? compatibility / factors : 0.5;
  }

  private getLifePathCompatibility(path1: number, path2: number): number {
    const compatibilityMatrix: { [key: number]: number[] } = {
      1: [1, 3, 5, 9], // High compatibility numbers for life path 1
      2: [2, 4, 6, 8],
      3: [1, 3, 5, 7, 9],
      4: [2, 4, 6, 8],
      5: [1, 3, 5, 7, 9],
      6: [2, 4, 6, 8, 9],
      7: [3, 5, 7],
      8: [2, 4, 6, 8],
      9: [1, 3, 5, 6, 9]
    };

    const compatible = compatibilityMatrix[path1]?.includes(path2);
    return compatible ? 0.8 : 0.4;
  }

  private getNumberCompatibility(num1: number, num2: number): number {
    const difference = Math.abs(num1 - num2);
    return Math.max(0.2, 1 - (difference / 9));
  }

  private async analyzeHandwritingCompatibility(
    handwriting1: HandwritingData | null, 
    handwriting2: HandwritingData | null
  ): Promise<number> {
    if (!handwriting1 || !handwriting2) return 0.5;

    let compatibility = 0;
    let factors = 0;

    // Slant compatibility (personality openness)
    const slantCompatibility = this.getSlantCompatibility(handwriting1.slant, handwriting2.slant);
    compatibility += slantCompatibility;
    factors++;

    // Pressure compatibility (emotional intensity)
    const pressureCompatibility = this.getPressureCompatibility(handwriting1.pressure, handwriting2.pressure);
    compatibility += pressureCompatibility;
    factors++;

    // Size compatibility (confidence levels)
    const sizeCompatibility = this.getSizeCompatibility(handwriting1.size, handwriting2.size);
    compatibility += sizeCompatibility;
    factors++;

    // Spacing compatibility (social preferences)
    const spacingCompatibility = this.getSpacingCompatibility(handwriting1.spacing, handwriting2.spacing);
    compatibility += spacingCompatibility;
    factors++;

    return factors > 0 ? compatibility / factors : 0.5;
  }

  private getSlantCompatibility(slant1: string, slant2: string): number {
    const slantTypes: { [key: string]: number } = {
      'forward': 0.8, // Expressive, outgoing
      'upright': 0.6, // Balanced, controlled
      'backward': 0.4 // Reserved, introverted
    };

    const score1 = slantTypes[slant1] || 0.5;
    const score2 = slantTypes[slant2] || 0.5;
    
    return 1 - Math.abs(score1 - score2);
  }

  private getPressureCompatibility(pressure1: string, pressure2: string): number {
    const pressureTypes: { [key: string]: number } = {
      'heavy': 0.8, // Intense, passionate
      'medium': 0.6, // Balanced
      'light': 0.4 // Gentle, sensitive
    };

    const score1 = pressureTypes[pressure1] || 0.5;
    const score2 = pressureTypes[pressure2] || 0.5;
    
    return 1 - Math.abs(score1 - score2);
  }

  private getSizeCompatibility(size1: string, size2: string): number {
    const sizeTypes: { [key: string]: number } = {
      'large': 0.8, // Confident, outgoing
      'medium': 0.6, // Balanced
      'small': 0.4 // Detail-oriented, reserved
    };

    const score1 = sizeTypes[size1] || 0.5;
    const score2 = sizeTypes[size2] || 0.5;
    
    return 1 - Math.abs(score1 - score2);
  }

  private getSpacingCompatibility(spacing1: string, spacing2: string): number {
    const spacingTypes: { [key: string]: number } = {
      'wide': 0.7, // Needs space, independent
      'normal': 0.6, // Balanced social needs
      'narrow': 0.5 // Close, intimate
    };

    const score1 = spacingTypes[spacing1] || 0.5;
    const score2 = spacingTypes[spacing2] || 0.5;
    
    return 1 - Math.abs(score1 - score2);
  }

  private async generateSpiritualInsights(
    analysis: SpiritualAnalysis, 
    spiritual1: any, 
    spiritual2: any
  ): Promise<string[]> {
    const insights: string[] = [];

    // Palmistry insights
    if (analysis.palmistryCompatibility > 0.7) {
      insights.push("Your palm readings indicate strong emotional and intellectual harmony");
    } else if (analysis.palmistryCompatibility < 0.4) {
      insights.push("Palm analysis suggests different approaches to emotion and thinking - communication will be key");
    }

    // Astrological insights
    if (analysis.astrologicalCompatibility > 0.8) {
      insights.push("Excellent astrological compatibility with harmonious planetary influences");
    } else if (analysis.astrologicalCompatibility < 0.3) {
      insights.push("Challenging astrological aspects may require patience and understanding");
    }

    // Numerological insights
    if (analysis.numerologicalCompatibility > 0.7) {
      insights.push("Your life path numbers indicate aligned destinies and shared purposes");
    } else if (analysis.numerologicalCompatibility < 0.4) {
      insights.push("Different numerological patterns suggest complementary strengths to explore");
    }

    // Handwriting insights
    if (analysis.handwritingCompatibility > 0.7) {
      insights.push("Handwriting analysis reveals compatible personality expressions and communication styles");
    } else if (analysis.handwritingCompatibility < 0.4) {
      insights.push("Different handwriting patterns indicate varied personality approaches that can be mutually enriching");
    }

    // Overall spiritual insight
    if (analysis.overallSpiritualCompatibility > 0.7) {
      insights.push("Strong overall spiritual connection with multiple areas of divine alignment");
    } else if (analysis.overallSpiritualCompatibility < 0.4) {
      insights.push("Spiritual compatibility challenges present opportunities for growth and deeper understanding");
    }

    return insights;
  }
}

export const spiritualCompatibilityAnalyzer = new SpiritualCompatibilityAnalyzer();
