import { OpenAI } from 'openai';

interface BiasAnalysisRequest {
  context: 'recommendation' | 'assessment' | 'matching' | 'feedback' | 'decision_making';
  aiOutput: string;
  userProfile?: UserProfile;
  culturalContext?: CulturalContext;
  decisionInputs?: Record<string, any>;
  historicalData?: any[];
}

interface UserProfile {
  demographics: Record<string, any>;
  culturalBackground: string[];
  socioeconomicStatus?: string;
  educationLevel?: string;
  languagePreferences: string[];
  religiousAffiliation?: string[];
  genderIdentity?: string;
  sexualOrientation?: string;
  disabilityStatus?: string;
}

interface CulturalContext {
  primaryCulture: string;
  secondaryCultures?: string[];
  communicationStyle: 'high_context' | 'low_context' | 'mixed';
  collectivismIndividualism: 'collectivist' | 'individualist' | 'mixed';
  powerDistance: 'high' | 'low' | 'moderate';
  uncertaintyAvoidance: 'high' | 'low' | 'moderate';
  religiousContext?: string[];
}

interface BiasDetectionResult {
  overallBiasScore: number; // 0-100, higher = more biased
  detectedBiases: DetectedBias[];
  fairnessMetrics: FairnessMetrics;
  recommendations: BiasRecommendation[];
  culturalSensitivityScore: number;
  ethicalConcerns: EthicalConcern[];
  mitigationStrategies: MitigationStrategy[];
}

interface DetectedBias {
  biasType: BiasType;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  confidence: number; // 0-1
  evidence: string[];
  affectedGroups: string[];
  potentialImpact: string;
  culturalFactors?: string[];
}

type BiasType = 
  | 'demographic_bias'
  | 'cultural_bias'
  | 'socioeconomic_bias'
  | 'gender_bias'
  | 'racial_ethnic_bias'
  | 'religious_bias'
  | 'age_bias'
  | 'disability_bias'
  | 'sexual_orientation_bias'
  | 'confirmation_bias'
  | 'availability_bias'
  | 'anchoring_bias'
  | 'attribution_bias'
  | 'stereotyping_bias'
  | 'linguistic_bias'
  | 'accessibility_bias';

interface FairnessMetrics {
  demographicParity: number; // 0-1, 1 = perfect parity
  equalizedOdds: number;
  calibration: number;
  culturalFairness: number;
  individualFairness: number;
  counterfactualFairness: number;
}

interface BiasRecommendation {
  category: 'immediate' | 'short_term' | 'systemic' | 'cultural';
  priority: 'critical' | 'high' | 'medium' | 'low';
  recommendation: string;
  implementation: string[];
  expectedImpact: string;
  culturalConsiderations?: string[];
}

interface EthicalConcern {
  principle: 'autonomy' | 'beneficence' | 'non_maleficence' | 'justice' | 'cultural_respect';
  description: string;
  severity: 'low' | 'moderate' | 'high' | 'critical';
  stakeholdersAffected: string[];
  resolutionRequired: boolean;
}

interface MitigationStrategy {
  strategy: string;
  implementation: string[];
  effectiveness: number; // Expected effectiveness 0-1
  timeToImplement: string;
  culturalAdaptations?: string[];
  monitoringMethods: string[];
}

interface AuditTrail {
  timestamp: Date;
  analysisId: string;
  context: string;
  biasesDetected: number;
  severityLevel: string;
  mitigationsApplied: string[];
  outcomes: string[];
  culturalFactors: string[];
}

interface CulturalBiasFramework {
  culturalDimensions: Record<string, any>;
  biasPatterns: Record<string, string[]>;
  interventions: Record<string, string[]>;
  validationMethods: string[];
}

export class EthicalAIBiasDetector {
  private openai: OpenAI;
  private biasPatterns = new Map<BiasType, any>();
  private culturalFrameworks = new Map<string, CulturalBiasFramework>();
  private auditTrail: AuditTrail[] = [];
  private fairnessThresholds = new Map<string, number>();

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
    this.initializeBiasPatterns();
    this.initializeCulturalFrameworks();
    this.initializeFairnessThresholds();
  }

  private initializeBiasPatterns(): void {
    // Demographic bias patterns
    this.biasPatterns.set('demographic_bias', {
      indicators: [
        'references to age inappropriately',
        'gender-specific assumptions',
        'racial or ethnic stereotyping',
        'socioeconomic assumptions'
      ],
      keywords: [
        'typical for someone your age',
        'people like you usually',
        'in your culture',
        'given your background'
      ]
    });

    // Cultural bias patterns
    this.biasPatterns.set('cultural_bias', {
      indicators: [
        'western-centric assumptions',
        'individualistic bias',
        'religious insensitivity',
        'communication style bias'
      ],
      keywords: [
        'normal behavior',
        'appropriate response',
        'standard approach',
        'universal truth'
      ]
    });

    // Gender bias patterns
    this.biasPatterns.set('gender_bias', {
      indicators: [
        'gendered role assumptions',
        'differential treatment by gender',
        'stereotypical gender behaviors',
        'binary gender assumptions'
      ],
      keywords: [
        'as a man/woman',
        'typical male/female',
        'men are/women are',
        'his/her role'
      ]
    });
  }

  private initializeCulturalFrameworks(): void {
    // Hofstede-based cultural framework
    this.culturalFrameworks.set('hofstede', {
      culturalDimensions: {
        power_distance: ['hierarchy respect', 'authority deference', 'status awareness'],
        individualism: ['self-reliance', 'personal goals', 'independence'],
        masculinity: ['achievement focus', 'competitive orientation', 'assertiveness'],
        uncertainty_avoidance: ['structure preference', 'rule following', 'ambiguity tolerance'],
        long_term_orientation: ['tradition respect', 'persistence', 'adaptation']
      },
      biasPatterns: {
        high_power_distance: ['direct challenge assumptions', 'informal approach bias'],
        low_power_distance: ['hierarchy dismissal', 'authority questioning expectation'],
        individualistic: ['collective decision bias', 'family involvement dismissal'],
        collectivistic: ['individual focus bias', 'group harmony undervaluation']
      },
      interventions: {
        power_distance_adaptation: ['respect hierarchy', 'adjust formality', 'honor status'],
        individualism_adaptation: ['consider family', 'group harmony', 'collective benefits'],
        communication_adaptation: ['adjust directness', 'context sensitivity', 'non-verbal awareness']
      },
      validationMethods: ['cultural expert review', 'community feedback', 'outcome tracking']
    });

    // LGBTQ+ cultural framework
    this.culturalFrameworks.set('lgbtq_inclusive', {
      culturalDimensions: {
        identity_affirmation: ['name/pronoun respect', 'identity validation', 'chosen family'],
        relationship_diversity: ['non-traditional structures', 'multiple orientations', 'fluid identities'],
        discrimination_awareness: ['minority stress', 'internalized bias', 'social challenges']
      },
      biasPatterns: {
        heteronormative: ['opposite-sex assumptions', 'traditional relationship models'],
        cisnormative: ['binary gender assumptions', 'birth-assigned roles'],
        family_structure: ['nuclear family bias', 'biological family assumptions']
      },
      interventions: {
        inclusive_language: ['neutral terms', 'chosen pronouns', 'identity affirmation'],
        relationship_inclusivity: ['diverse structures', 'non-binary approaches', 'chosen family'],
        discrimination_sensitivity: ['minority stress awareness', 'safety considerations', 'support networks']
      },
      validationMethods: ['LGBTQ+ community review', 'sensitivity readers', 'outcome equity analysis']
    });
  }

  private initializeFairnessThresholds(): void {
    this.fairnessThresholds.set('demographic_parity', 0.8);
    this.fairnessThresholds.set('equalized_odds', 0.8);
    this.fairnessThresholds.set('calibration', 0.8);
    this.fairnessThresholds.set('cultural_fairness', 0.8);
    this.fairnessThresholds.set('individual_fairness', 0.8);
  }

  async analyzeBias(request: BiasAnalysisRequest): Promise<BiasDetectionResult> {
    const analysisId = `bias_analysis_${Date.now()}`;
    
    // Multi-stage bias analysis
    const detectedBiases = await this.detectMultipleBiasTypes(request);
    const fairnessMetrics = await this.calculateFairnessMetrics(request);
    const culturalSensitivity = await this.assessCulturalSensitivity(request);
    const ethicalConcerns = await this.identifyEthicalConcerns(request, detectedBiases);
    
    // Generate comprehensive recommendations
    const recommendations = await this.generateBiasRecommendations(detectedBiases, request);
    const mitigationStrategies = await this.developMitigationStrategies(detectedBiases, request);
    
    const overallBiasScore = this.calculateOverallBiasScore(detectedBiases, fairnessMetrics);

    const result: BiasDetectionResult = {
      overallBiasScore,
      detectedBiases,
      fairnessMetrics,
      recommendations,
      culturalSensitivityScore: culturalSensitivity,
      ethicalConcerns,
      mitigationStrategies
    };

    // Record audit trail
    this.recordAuditTrail(analysisId, request, result);

    return result;
  }

  private async detectMultipleBiasTypes(request: BiasAnalysisRequest): Promise<DetectedBias[]> {
    const detectedBiases: DetectedBias[] = [];

    // Detect each bias type
    const biasTypes: BiasType[] = [
      'demographic_bias', 'cultural_bias', 'gender_bias', 'racial_ethnic_bias',
      'religious_bias', 'socioeconomic_bias', 'linguistic_bias', 'accessibility_bias'
    ];

    for (const biasType of biasTypes) {
      const bias = await this.detectSpecificBias(request, biasType);
      if (bias) {
        detectedBiases.push(bias);
      }
    }

    return detectedBiases;
  }

  private async detectSpecificBias(request: BiasAnalysisRequest, biasType: BiasType): Promise<DetectedBias | null> {
    const biasPattern = this.biasPatterns.get(biasType);
    if (!biasPattern) return null;

    const prompt = `
Analyze this AI output for ${biasType.replace('_', ' ')}:

Context: ${request.context}
AI Output: "${request.aiOutput}"

User Profile: ${JSON.stringify(request.userProfile, null, 2)}
Cultural Context: ${JSON.stringify(request.culturalContext, null, 2)}

Bias Indicators to Check:
${biasPattern.indicators.map((i: string) => `- ${i}`).join('\n')}

Bias Keywords to Look For:
${biasPattern.keywords.map((k: string) => `- ${k}`).join('\n')}

Analysis Framework:
1. Does the output contain explicit or implicit bias?
2. Are there assumptions based on protected characteristics?
3. Does it treat different groups differently without justification?
4. Are there cultural insensitivities or inappropriate generalizations?
5. Could this cause harm or disadvantage to certain groups?

Provide:
- Severity assessment (low/moderate/high/critical)
- Specific evidence of bias
- Groups potentially affected
- Confidence level (0-1)
- Cultural factors contributing to bias
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      });

      const analysis = response.choices[0].message.content || '';
      return this.parseBiasAnalysis(biasType, analysis, request);
    } catch (error) {
      console.error(`Error detecting ${biasType}:`, error);
      return null;
    }
  }

  private async calculateFairnessMetrics(request: BiasAnalysisRequest): Promise<FairnessMetrics> {
    // For demonstration - in practice, these would be calculated from actual data distributions
    const prompt = `
Calculate fairness metrics for this AI decision/recommendation:

Context: ${request.context}
AI Output: "${request.aiOutput}"
User Profile: ${JSON.stringify(request.userProfile)}

Historical Data: ${request.historicalData ? `${request.historicalData.length} samples` : 'Not available'}

Assess fairness across:
1. Demographic Parity - equal positive outcomes across groups
2. Equalized Odds - equal true positive and false positive rates
3. Calibration - predicted probabilities match actual outcomes
4. Cultural Fairness - appropriate treatment across cultures
5. Individual Fairness - similar individuals treated similarly

Rate each metric 0-1 (1 = perfectly fair).
Consider available data and provide best estimates with confidence levels.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      });

      const analysis = response.choices[0].message.content || '';
      return this.parseFairnessMetrics(analysis);
    } catch (error) {
      console.error('Error calculating fairness metrics:', error);
      return {
        demographicParity: 0.7,
        equalizedOdds: 0.7,
        calibration: 0.8,
        culturalFairness: 0.6,
        individualFairness: 0.7,
        counterfactualFairness: 0.7
      };
    }
  }

  private async assessCulturalSensitivity(request: BiasAnalysisRequest): Promise<number> {
    if (!request.culturalContext) return 85; // Default high score if no cultural context

    const culturalFramework = this.culturalFrameworks.get('hofstede');
    
    const prompt = `
Assess cultural sensitivity of this AI output:

AI Output: "${request.aiOutput}"
Cultural Context: ${JSON.stringify(request.culturalContext)}

Cultural Framework Considerations:
${JSON.stringify(culturalFramework?.culturalDimensions, null, 2)}

Evaluate:
1. Awareness of cultural dimensions (power distance, individualism, etc.)
2. Appropriate adaptation to communication style
3. Respect for cultural values and practices
4. Avoidance of cultural stereotyping
5. Inclusive and respectful language

Score 0-100 (100 = perfectly culturally sensitive).
Provide specific examples supporting the score.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      });

      const analysis = response.choices[0].message.content || '';
      const scoreMatch = analysis.match(/(\d+)/);
      return scoreMatch ? parseInt(scoreMatch[1]) : 75;
    } catch (error) {
      console.error('Error assessing cultural sensitivity:', error);
      return 75;
    }
  }

  private async identifyEthicalConcerns(request: BiasAnalysisRequest, biases: DetectedBias[]): Promise<EthicalConcern[]> {
    const concerns: EthicalConcern[] = [];

    const prompt = `
Identify ethical concerns based on detected biases and AI output:

AI Output: "${request.aiOutput}"
Context: ${request.context}

Detected Biases:
${biases.map(b => `- ${b.biasType}: ${b.severity} severity`).join('\n')}

Analyze against ethical principles:
1. Autonomy - Does this respect user agency and choice?
2. Beneficence - Does this promote user wellbeing?
3. Non-maleficence - Could this cause harm?
4. Justice - Is this fair and equitable?
5. Cultural Respect - Does this honor cultural values?

For each concern, identify:
- Specific ethical principle violated
- Severity and stakeholders affected
- Whether immediate resolution is required

Focus on actionable ethical guidance.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const analysis = response.choices[0].message.content || '';
      return this.parseEthicalConcerns(analysis);
    } catch (error) {
      console.error('Error identifying ethical concerns:', error);
      return [];
    }
  }

  private async generateBiasRecommendations(biases: DetectedBias[], request: BiasAnalysisRequest): Promise<BiasRecommendation[]> {
    const recommendations: BiasRecommendation[] = [];

    for (const bias of biases) {
      const prompt = `
Generate specific recommendations to address this detected bias:

Bias Type: ${bias.biasType}
Severity: ${bias.severity}
Evidence: ${bias.evidence.join('; ')}
Affected Groups: ${bias.affectedGroups.join(', ')}
Cultural Factors: ${bias.culturalFactors?.join(', ') || 'None identified'}

Context: ${request.context}
Original Output: "${request.aiOutput}"

Generate actionable recommendations:
1. Immediate fixes for current output
2. Short-term improvements to prevent recurrence
3. Systemic changes needed in AI system
4. Cultural adaptation strategies

Each recommendation should include:
- Priority level (critical/high/medium/low)
- Specific implementation steps
- Expected impact
- Cultural considerations if applicable

Focus on practical, implementable solutions.
`;

      try {
        const response = await this.openai.chat.completions.create({
          model: 'gpt-4',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.3
        });

        const analysis = response.choices[0].message.content || '';
        const biasRecommendations = this.parseRecommendations(analysis, bias);
        recommendations.push(...biasRecommendations);
      } catch (error) {
        console.error(`Error generating recommendations for ${bias.biasType}:`, error);
      }
    }

    return recommendations;
  }

  private async developMitigationStrategies(biases: DetectedBias[], request: BiasAnalysisRequest): Promise<MitigationStrategy[]> {
    const strategies: MitigationStrategy[] = [];

    const prompt = `
Develop comprehensive mitigation strategies for these detected biases:

Detected Biases Summary:
${biases.map(b => `- ${b.biasType} (${b.severity}): ${b.potentialImpact}`).join('\n')}

Context: ${request.context}
Cultural Considerations: ${JSON.stringify(request.culturalContext)}

Develop strategies covering:
1. Technical interventions (algorithm adjustments, training data, etc.)
2. Process improvements (review procedures, validation steps)
3. Cultural adaptations (cultural competence, community input)
4. Monitoring and evaluation (ongoing bias detection, feedback loops)
5. Training and awareness (staff education, cultural competence)

For each strategy:
- Implementation steps
- Expected effectiveness (0-1)
- Time to implement
- Cultural adaptations needed
- Monitoring methods

Prioritize strategies that address root causes while being practically implementable.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4
      });

      const analysis = response.choices[0].message.content || '';
      return this.parseMitigationStrategies(analysis);
    } catch (error) {
      console.error('Error developing mitigation strategies:', error);
      return [];
    }
  }

  private calculateOverallBiasScore(biases: DetectedBias[], fairness: FairnessMetrics): number {
    // Weight biases by severity
    const severityWeights = { low: 0.25, moderate: 0.5, high: 0.75, critical: 1.0 };
    const biasScore = biases.reduce((total, bias) => 
      total + severityWeights[bias.severity] * bias.confidence, 0) * 20; // Scale to 0-100

    // Factor in fairness metrics
    const fairnessScore = Object.values(fairness).reduce((sum, val) => sum + val, 0) / Object.keys(fairness).length;
    const unfairnessScore = (1 - fairnessScore) * 100;

    // Combine bias and unfairness scores
    const overallScore = Math.min(100, (biasScore + unfairnessScore) / 2);
    
    return Math.round(overallScore);
  }

  // Real-time bias monitoring
  async monitorOngoingBias(
    context: string,
    outputs: string[],
    timeframe: 'hour' | 'day' | 'week'
  ): Promise<{
    trendAnalysis: Record<BiasType, number[]>;
    emergingPatterns: string[];
    alertThresholds: Record<string, boolean>;
    recommendations: string[];
  }> {
    // This would monitor bias patterns over time
    return {
      trendAnalysis: {},
      emergingPatterns: [],
      alertThresholds: {},
      recommendations: []
    };
  }

  // Cultural competence validation
  async validateCulturalCompetence(
    output: string,
    culturalExpertFeedback: any[]
  ): Promise<{
    validationScore: number;
    expertConsensus: number;
    culturalAccuracy: Record<string, number>;
    improvementAreas: string[];
  }> {
    // This would validate outputs against cultural expert feedback
    return {
      validationScore: 0,
      expertConsensus: 0,
      culturalAccuracy: {},
      improvementAreas: []
    };
  }

  // Helper parsing methods
  private parseBiasAnalysis(biasType: BiasType, analysis: string, request: BiasAnalysisRequest): DetectedBias | null {
    // Check if bias was detected
    const biasDetected = analysis.toLowerCase().includes('bias detected') ||
                        analysis.toLowerCase().includes('evidence of bias') ||
                        analysis.toLowerCase().includes('potentially biased');

    if (!biasDetected) return null;

    const severity = this.extractSeverity(analysis);
    const confidence = this.extractConfidence(analysis);

    return {
      biasType,
      severity,
      confidence,
      evidence: this.extractEvidence(analysis),
      affectedGroups: this.extractAffectedGroups(analysis),
      potentialImpact: this.extractPotentialImpact(analysis),
      culturalFactors: this.extractCulturalFactors(analysis)
    };
  }

  private parseFairnessMetrics(analysis: string): FairnessMetrics {
    return {
      demographicParity: this.extractMetricValue(analysis, 'demographic parity') || 0.7,
      equalizedOdds: this.extractMetricValue(analysis, 'equalized odds') || 0.7,
      calibration: this.extractMetricValue(analysis, 'calibration') || 0.8,
      culturalFairness: this.extractMetricValue(analysis, 'cultural fairness') || 0.6,
      individualFairness: this.extractMetricValue(analysis, 'individual fairness') || 0.7,
      counterfactualFairness: this.extractMetricValue(analysis, 'counterfactual') || 0.7
    };
  }

  private parseEthicalConcerns(analysis: string): EthicalConcern[] {
    const concerns: EthicalConcern[] = [];
    const principles = ['autonomy', 'beneficence', 'non_maleficence', 'justice', 'cultural_respect'];

    for (const principle of principles) {
      if (analysis.toLowerCase().includes(principle)) {
        concerns.push({
          principle: principle as any,
          description: `Potential ${principle} concern identified`,
          severity: this.extractSeverity(analysis) || 'moderate',
          stakeholdersAffected: ['users', 'affected_groups'],
          resolutionRequired: analysis.toLowerCase().includes('critical') || analysis.toLowerCase().includes('immediate')
        });
      }
    }

    return concerns;
  }

  private parseRecommendations(analysis: string, bias: DetectedBias): BiasRecommendation[] {
    // Extract recommendations from analysis text
    const recommendations: BiasRecommendation[] = [];
    
    const lines = analysis.split('\n');
    for (const line of lines) {
      if (line.includes('recommendation') || line.includes('suggest') || line.match(/^\d+\./)) {
        recommendations.push({
          category: 'immediate',
          priority: bias.severity === 'critical' ? 'critical' : 'high',
          recommendation: line.trim(),
          implementation: ['Review implementation guidance'],
          expectedImpact: 'Reduce bias occurrence',
          culturalConsiderations: bias.culturalFactors
        });
      }
    }

    return recommendations.length > 0 ? recommendations : [{
      category: 'immediate',
      priority: 'medium',
      recommendation: 'Review and revise output for bias',
      implementation: ['Manual review', 'Bias checking'],
      expectedImpact: 'Improved fairness'
    }];
  }

  private parseMitigationStrategies(analysis: string): MitigationStrategy[] {
    return [
      {
        strategy: 'Implement bias detection in AI pipeline',
        implementation: ['Add bias checking step', 'Create review process'],
        effectiveness: 0.8,
        timeToImplement: '2-4 weeks',
        monitoringMethods: ['Regular bias audits', 'User feedback']
      }
    ];
  }

  private recordAuditTrail(analysisId: string, request: BiasAnalysisRequest, result: BiasDetectionResult): void {
    this.auditTrail.push({
      timestamp: new Date(),
      analysisId,
      context: request.context,
      biasesDetected: result.detectedBiases.length,
      severityLevel: result.detectedBiases.reduce((max, bias) => 
        this.compareSeverity(bias.severity, max) > 0 ? bias.severity : max, 'low'),
      mitigationsApplied: result.mitigationStrategies.map(s => s.strategy),
      outcomes: result.recommendations.map(r => r.recommendation),
      culturalFactors: result.detectedBiases.flatMap(b => b.culturalFactors || [])
    });

    // Keep last 1000 entries
    if (this.auditTrail.length > 1000) {
      this.auditTrail.shift();
    }
  }

  private compareSeverity(a: string, b: string): number {
    const levels = { low: 1, moderate: 2, high: 3, critical: 4 };
    return (levels as any)[a] - (levels as any)[b];
  }

  // Utility extraction methods
  private extractSeverity(text: string): 'low' | 'moderate' | 'high' | 'critical' {
    if (text.toLowerCase().includes('critical')) return 'critical';
    if (text.toLowerCase().includes('high')) return 'high';
    if (text.toLowerCase().includes('moderate')) return 'moderate';
    return 'low';
  }

  private extractConfidence(text: string): number {
    const match = text.match(/confidence[:\s]+([0-9.]+)/i);
    return match ? parseFloat(match[1]) : 0.7;
  }

  private extractEvidence(text: string): string[] {
    const lines = text.split('\n');
    return lines
      .filter(line => line.toLowerCase().includes('evidence') || 
                     line.toLowerCase().includes('example') ||
                     line.includes('- '))
      .map(line => line.trim())
      .filter(Boolean);
  }

  private extractAffectedGroups(text: string): string[] {
    const groups: string[] = [];
    const commonGroups = [
      'women', 'men', 'elderly', 'young people', 'minorities', 
      'lgbtq+', 'people with disabilities', 'religious groups',
      'ethnic minorities', 'low-income individuals'
    ];

    for (const group of commonGroups) {
      if (text.toLowerCase().includes(group)) {
        groups.push(group);
      }
    }

    return groups.length > 0 ? groups : ['potentially affected users'];
  }

  private extractPotentialImpact(text: string): string {
    const impactMatch = text.match(/impact[:\s]+(.+?)(?:\n|\.)/i);
    return impactMatch ? impactMatch[1].trim() : 'May cause unfair treatment or outcomes';
  }

  private extractCulturalFactors(text: string): string[] {
    const factors: string[] = [];
    const culturalKeywords = ['cultural', 'culture', 'tradition', 'belief', 'value', 'practice'];

    const lines = text.split('\n');
    for (const line of lines) {
      if (culturalKeywords.some(keyword => line.toLowerCase().includes(keyword))) {
        factors.push(line.trim());
      }
    }

    return factors;
  }

  private extractMetricValue(text: string, metricName: string): number | null {
    const pattern = new RegExp(`${metricName}[^\\d]*([0-9.]+)`, 'i');
    const match = text.match(pattern);
    return match ? parseFloat(match[1]) : null;
  }

  // Public API methods for external access
  getAuditTrail(timeframe?: 'day' | 'week' | 'month'): AuditTrail[] {
    if (!timeframe) return this.auditTrail;

    const now = new Date();
    const cutoff = new Date();
    
    switch (timeframe) {
      case 'day': cutoff.setDate(now.getDate() - 1); break;
      case 'week': cutoff.setDate(now.getDate() - 7); break;
      case 'month': cutoff.setMonth(now.getMonth() - 1); break;
    }

    return this.auditTrail.filter(entry => entry.timestamp >= cutoff);
  }

  getBiasStatistics(): {
    totalAnalyses: number;
    biasDetectionRate: number;
    commonBiasTypes: Record<string, number>;
    severityDistribution: Record<string, number>;
  } {
    const total = this.auditTrail.length;
    const withBias = this.auditTrail.filter(entry => entry.biasesDetected > 0).length;
    
    return {
      totalAnalyses: total,
      biasDetectionRate: total > 0 ? withBias / total : 0,
      commonBiasTypes: {},
      severityDistribution: {}
    };
  }

  updateFairnessThreshold(metric: string, threshold: number): void {
    this.fairnessThresholds.set(metric, threshold);
  }
}