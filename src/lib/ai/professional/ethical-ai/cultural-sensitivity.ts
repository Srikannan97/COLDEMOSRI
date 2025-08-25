import { OpenAI } from 'openai';

interface CulturalProfile {
  primaryCulture: string;
  secondaryCultures?: string[];
  religiousBackground?: string[];
  languagePreferences: string[];
  communicationStyle: 'direct' | 'indirect' | 'high_context' | 'low_context' | 'mixed';
  collectivismIndividualism: 'collectivist' | 'individualist' | 'mixed';
  powerDistance: 'high' | 'low' | 'moderate';
  uncertaintyAvoidance: 'high' | 'low' | 'moderate';
  genderRoles: 'traditional' | 'egalitarian' | 'transitional';
  familyStructure: 'nuclear' | 'extended' | 'chosen' | 'mixed';
  timeOrientation: 'monochronic' | 'polychronic' | 'mixed';
  conflictStyle: 'direct' | 'indirect' | 'avoidant' | 'collaborative';
}

interface CulturalAdaptation {
  adaptationId: string;
  culturalContext: CulturalProfile;
  originalContent: string;
  adaptedContent: string;
  adaptationRationale: string[];
  culturalConsiderations: CulturalConsideration[];
  adaptationScore: number; // 0-100, effectiveness of adaptation
  validationStatus: 'pending' | 'validated' | 'requires_review';
}

interface CulturalConsideration {
  dimension: string; // e.g., 'communication_style', 'power_distance'
  originalApproach: string;
  culturallyAdaptedApproach: string;
  rationale: string;
  importance: 'critical' | 'high' | 'medium' | 'low';
  culturalEvidence: string[];
}

interface CulturalFramework {
  frameworkId: string;
  name: string;
  description: string;
  culturalDimensions: CulturalDimension[];
  adaptationGuidelines: AdaptationGuideline[];
  validationMethods: string[];
  culturalExpertise: ExpertiseArea[];
}

interface CulturalDimension {
  dimension: string;
  description: string;
  spectrum: {
    low: { label: string; characteristics: string[]; implications: string[] };
    high: { label: string; characteristics: string[]; implications: string[] };
  };
  coachingAdaptations: {
    low: string[];
    high: string[];
  };
}

interface AdaptationGuideline {
  culturalContext: string;
  guidelines: AdaptationRule[];
  examples: AdaptationExample[];
  commonMistakes: string[];
  culturalValidators: string[];
}

interface AdaptationRule {
  rule: string;
  application: string[];
  culturalBasis: string;
  effectiveness: number; // 0-1
}

interface AdaptationExample {
  scenario: string;
  originalApproach: string;
  adaptedApproach: string;
  culturalRationale: string;
  outcomes: string[];
}

interface ExpertiseArea {
  culture: string;
  expertLevel: 'basic' | 'intermediate' | 'advanced' | 'expert';
  specializations: string[];
  validationAuthority: boolean;
}

interface SensitivityAlert {
  alertId: string;
  alertType: 'cultural_insensitivity' | 'stereotype' | 'assumption' | 'language_barrier' | 'bias';
  severity: 'low' | 'moderate' | 'high' | 'critical';
  description: string;
  culturalContext: string[];
  recommendations: string[];
  immediateActions: string[];
  preventionStrategies: string[];
}

interface CulturalValidation {
  validationId: string;
  content: string;
  culturalContext: CulturalProfile;
  validators: CulturalValidator[];
  validationResults: ValidationResult[];
  consensus: number; // 0-1, level of agreement among validators
  culturalAccuracy: number; // 0-100
  adaptationNeeded: boolean;
  recommendedChanges: string[];
}

interface CulturalValidator {
  validatorId: string;
  culturalBackground: string[];
  expertise: ExpertiseArea[];
  validationHistory: number;
  reliability: number; // 0-1
}

interface ValidationResult {
  validatorId: string;
  culturalAccuracy: number;
  appropriateness: number;
  suggestions: string[];
  concerns: string[];
  approval: boolean;
}

export class CulturalSensitivityAdapter {
  private openai: OpenAI;
  private culturalFrameworks = new Map<string, CulturalFramework>();
  private culturalProfiles = new Map<string, CulturalProfile>();
  private adaptationHistory = new Map<string, CulturalAdaptation[]>();
  private sensitivityAlerts: SensitivityAlert[] = [];
  private culturalValidators = new Map<string, CulturalValidator>();

  constructor(apiKey: string) {
    this.openai = new OpenAI({ apiKey });
    this.initializeCulturalFrameworks();
    this.initializeCulturalValidators();
  }

  private initializeCulturalFrameworks(): void {
    // Hofstede Cultural Framework
    const hofstedeFramework: CulturalFramework = {
      frameworkId: 'hofstede',
      name: 'Hofstede Cultural Dimensions',
      description: 'Six-dimensional model of national cultural values',
      culturalDimensions: [
        {
          dimension: 'power_distance',
          description: 'The extent to which less powerful members expect and accept unequal power distribution',
          spectrum: {
            low: {
              label: 'Low Power Distance',
              characteristics: ['Egalitarian relationships', 'Direct communication with authority', 'Questioning encouraged'],
              implications: ['Expect informal interactions', 'Comfortable challenging authority', 'Prefer collaborative approaches']
            },
            high: {
              label: 'High Power Distance',
              characteristics: ['Hierarchical relationships', 'Respect for authority', 'Formal communication'],
              implications: ['Expect formal interactions', 'Defer to authority figures', 'Prefer structured approaches']
            }
          },
          coachingAdaptations: {
            low: [
              'Use informal, collaborative approach',
              'Encourage questioning and challenging',
              'Position as equal partner in process'
            ],
            high: [
              'Maintain professional formality',
              'Acknowledge expertise and position',
              'Provide clear structure and guidance'
            ]
          }
        },
        {
          dimension: 'individualism_collectivism',
          description: 'The degree to which individuals are integrated into groups',
          spectrum: {
            low: {
              label: 'Collectivism',
              characteristics: ['Group harmony priority', 'Extended family importance', 'Group decision making'],
              implications: ['Consider family/group impact', 'Avoid individual blame', 'Include group perspectives']
            },
            high: {
              label: 'Individualism',
              characteristics: ['Personal achievement focus', 'Individual responsibility', 'Self-reliance valued'],
              implications: ['Focus on personal goals', 'Individual accountability', 'Self-directed solutions']
            }
          },
          coachingAdaptations: {
            low: [
              'Include family/group considerations',
              'Focus on harmony and relationships',
              'Consider collective impact of decisions'
            ],
            high: [
              'Emphasize personal goals and achievements',
              'Encourage individual responsibility',
              'Support self-directed problem solving'
            ]
          }
        }
      ],
      adaptationGuidelines: [],
      validationMethods: ['Cultural expert review', 'Community feedback', 'Outcome effectiveness'],
      culturalExpertise: []
    };

    this.culturalFrameworks.set('hofstede', hofstedeFramework);

    // LGBTQ+ Inclusive Framework
    const lgbtqFramework: CulturalFramework = {
      frameworkId: 'lgbtq_inclusive',
      name: 'LGBTQ+ Inclusive Coaching Framework',
      description: 'Culturally responsive approaches for LGBTQ+ individuals and couples',
      culturalDimensions: [
        {
          dimension: 'identity_affirmation',
          description: 'Recognition and validation of diverse sexual orientations and gender identities',
          spectrum: {
            low: {
              label: 'Identity Questioning/Development',
              characteristics: ['Exploring identity', 'Uncertainty about labels', 'Seeking validation'],
              implications: ['Provide identity exploration support', 'Avoid rushing to conclusions', 'Offer resources']
            },
            high: {
              label: 'Identity Secure/Affirmed',
              characteristics: ['Clear sense of identity', 'Comfortable with labels', 'Identity integrated'],
              implications: ['Respect chosen identity terms', 'Focus on other relationship aspects', 'Avoid identity focus unless relevant']
            }
          },
          coachingAdaptations: {
            low: [
              'Create safe space for identity exploration',
              'Provide LGBTQ+ resources and references',
              'Use open-ended questions about identity'
            ],
            high: [
              'Use client preferred terms and pronouns',
              'Focus on relationship dynamics beyond identity',
              'Integrate identity naturally in discussions'
            ]
          }
        }
      ],
      adaptationGuidelines: [],
      validationMethods: ['LGBTQ+ community review', 'Sensitivity readers', 'Outcome equity analysis'],
      culturalExpertise: []
    };

    this.culturalFrameworks.set('lgbtq_inclusive', lgbtqFramework);
  }

  private initializeCulturalValidators(): void {
    // Sample cultural validators - in practice, these would be real experts
    const validators = [
      {
        validatorId: 'validator_1',
        culturalBackground: ['Latino/Hispanic', 'Mexican American'],
        expertise: [
          { culture: 'Latino', expertLevel: 'expert' as const, specializations: ['Family systems', 'Machismo/Marianismo'], validationAuthority: true }
        ],
        validationHistory: 45,
        reliability: 0.92
      },
      {
        validatorId: 'validator_2',
        culturalBackground: ['Asian American', 'Chinese'],
        expertise: [
          { culture: 'East Asian', expertLevel: 'expert' as const, specializations: ['Collectivism', 'Face/Honor concepts'], validationAuthority: true }
        ],
        validationHistory: 38,
        reliability: 0.89
      },
      {
        validatorId: 'validator_3',
        culturalBackground: ['LGBTQ+', 'Non-binary'],
        expertise: [
          { culture: 'LGBTQ+', expertLevel: 'expert' as const, specializations: ['Gender identity', 'Chosen family'], validationAuthority: true }
        ],
        validationHistory: 52,
        reliability: 0.95
      }
    ];

    validators.forEach(v => this.culturalValidators.set(v.validatorId, v));
  }

  async adaptContentForCulture(
    content: string,
    culturalProfile: CulturalProfile,
    context: 'coaching_advice' | 'intervention' | 'feedback' | 'assignment'
  ): Promise<CulturalAdaptation> {
    const prompt = `
Adapt this coaching content for the specified cultural context:

Original Content: "${content}"
Context: ${context}

Cultural Profile:
- Primary Culture: ${culturalProfile.primaryCulture}
- Communication Style: ${culturalProfile.communicationStyle}
- Individualism/Collectivism: ${culturalProfile.collectivismIndividualism}
- Power Distance: ${culturalProfile.powerDistance}
- Religious Background: ${culturalProfile.religiousBackground?.join(', ') || 'Not specified'}
- Family Structure: ${culturalProfile.familyStructure}
- Conflict Style: ${culturalProfile.conflictStyle}

Adaptation Requirements:
1. Maintain the core message and intent
2. Adapt language and approach to be culturally appropriate
3. Consider cultural values and communication preferences
4. Avoid cultural assumptions or stereotypes
5. Include family/community perspectives if culturally relevant
6. Respect religious and spiritual considerations
7. Adapt examples to be culturally relevant

Provide:
- Culturally adapted version of the content
- Specific adaptations made and rationale
- Cultural considerations addressed
- Potential cultural sensitivities avoided
- Effectiveness assessment (0-100)

Focus on respectful, informed cultural adaptation that enhances coaching effectiveness.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const analysis = response.choices[0].message.content || '';
      const adaptation = this.parseAdaptationResponse(analysis, content, culturalProfile);
      
      // Store adaptation in history
      const history = this.adaptationHistory.get(culturalProfile.primaryCulture) || [];
      history.push(adaptation);
      this.adaptationHistory.set(culturalProfile.primaryCulture, history);

      return adaptation;
    } catch (error) {
      console.error('Error adapting content for culture:', error);
      throw error;
    }
  }

  async detectCulturalSensitivityIssues(
    content: string,
    culturalContext?: CulturalProfile[]
  ): Promise<SensitivityAlert[]> {
    const prompt = `
Analyze this content for potential cultural sensitivity issues:

Content: "${content}"

Cultural Contexts to Consider:
${culturalContext?.map(c => `- ${c.primaryCulture} (${c.communicationStyle}, ${c.collectivismIndividualism})`).join('\n') || 'General multicultural sensitivity'}

Analyze for:
1. Cultural stereotypes or assumptions
2. Insensitive language or phrasing
3. Cultural bias or ethnocentrism
4. Inappropriate generalizations
5. Lack of cultural awareness
6. Religious insensitivity
7. Gender role assumptions
8. Language barriers or accessibility issues
9. Power dynamic insensitivity
10. LGBTQ+ inclusivity concerns

For each issue found:
- Identify the specific problem
- Assess severity (low/moderate/high/critical)
- Explain why it's problematic
- Suggest immediate corrections
- Recommend prevention strategies

Focus on actionable, educational feedback that promotes cultural competence.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2
      });

      const analysis = response.choices[0].message.content || '';
      const alerts = this.parseSensitivityAlerts(analysis);
      
      // Store alerts
      this.sensitivityAlerts.push(...alerts);

      return alerts;
    } catch (error) {
      console.error('Error detecting cultural sensitivity issues:', error);
      return [];
    }
  }

  async generateCulturallyResponsiveApproach(
    scenario: string,
    culturalProfile: CulturalProfile,
    coachingGoals: string[]
  ): Promise<{
    approach: string;
    culturalAdaptations: CulturalConsideration[];
    implementationSteps: string[];
    culturalValidationNeeded: boolean;
    potentialChallenges: string[];
    successIndicators: string[];
  }> {
    const framework = this.culturalFrameworks.get('hofstede');
    
    const prompt = `
Generate a culturally responsive coaching approach for this scenario:

Scenario: ${scenario}

Cultural Profile:
${JSON.stringify(culturalProfile, null, 2)}

Coaching Goals:
${coachingGoals.map(g => `- ${g}`).join('\n')}

Cultural Framework Considerations:
${JSON.stringify(framework?.culturalDimensions, null, 2)}

Generate:
1. Overall coaching approach tailored to this cultural context
2. Specific cultural adaptations needed
3. Step-by-step implementation plan
4. Potential cultural challenges and how to navigate them
5. Success indicators that are culturally appropriate
6. Whether cultural validation from community experts is recommended

Consider:
- Communication style preferences
- Family/community involvement expectations
- Power dynamics and hierarchy
- Religious/spiritual considerations
- Gender roles and expectations
- Conflict resolution styles
- Decision-making processes
- Time orientation and pacing

Provide practical, culturally informed guidance that respects cultural values while achieving coaching objectives.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.4
      });

      const analysis = response.choices[0].message.content || '';
      return this.parseCulturallyResponsiveApproach(analysis);
    } catch (error) {
      console.error('Error generating culturally responsive approach:', error);
      throw error;
    }
  }

  async validateCulturalContent(
    content: string,
    culturalProfile: CulturalProfile,
    requiredValidators?: string[]
  ): Promise<CulturalValidation> {
    // Find appropriate validators
    const relevantValidators = Array.from(this.culturalValidators.values())
      .filter(v => {
        if (requiredValidators && !requiredValidators.includes(v.validatorId)) return false;
        
        return v.expertise.some(e => 
          e.culture.toLowerCase().includes(culturalProfile.primaryCulture.toLowerCase()) ||
          culturalProfile.secondaryCultures?.some(sc => 
            e.culture.toLowerCase().includes(sc.toLowerCase())
          )
        );
      })
      .sort((a, b) => b.reliability - a.reliability)
      .slice(0, 3); // Top 3 validators

    if (relevantValidators.length === 0) {
      throw new Error('No suitable cultural validators found for this cultural context');
    }

    // Simulate validation process
    const validationResults: ValidationResult[] = [];
    for (const validator of relevantValidators) {
      const result = await this.simulateValidatorReview(content, culturalProfile, validator);
      validationResults.push(result);
    }

    const consensus = this.calculateConsensus(validationResults);
    const culturalAccuracy = validationResults.reduce((sum, r) => sum + r.culturalAccuracy, 0) / validationResults.length;

    const validation: CulturalValidation = {
      validationId: `validation_${Date.now()}`,
      content,
      culturalContext: culturalProfile,
      validators: relevantValidators,
      validationResults,
      consensus,
      culturalAccuracy,
      adaptationNeeded: culturalAccuracy < 80 || consensus < 0.7,
      recommendedChanges: this.aggregateRecommendations(validationResults)
    };

    return validation;
  }

  async getCulturalInsights(culturalProfile: CulturalProfile): Promise<{
    culturalOverview: string;
    coachingImplications: string[];
    communicationGuidelines: string[];
    familyConsiderations: string[];
    religiousConsiderations: string[];
    potentialChallenges: string[];
    strengthsToLeverage: string[];
    resourceRecommendations: string[];
  }> {
    const prompt = `
Provide comprehensive cultural insights for coaching effectiveness:

Cultural Profile:
${JSON.stringify(culturalProfile, null, 2)}

Generate insights covering:
1. Cultural overview and key characteristics
2. Implications for coaching approach and effectiveness
3. Communication style guidelines
4. Family and community considerations
5. Religious/spiritual considerations if applicable
6. Potential challenges and how to navigate them
7. Cultural strengths to leverage in coaching
8. Recommended cultural competence resources

Focus on practical, respectful insights that enhance cultural responsiveness without stereotyping.
Provide evidence-based guidance that promotes effective cross-cultural coaching relationships.
`;

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3
      });

      const analysis = response.choices[0].message.content || '';
      return this.parseCulturalInsights(analysis);
    } catch (error) {
      console.error('Error generating cultural insights:', error);
      throw error;
    }
  }

  // Cultural competence assessment
  async assessCulturalCompetence(
    coachId: string,
    culturalInteractions: Array<{
      culturalContext: CulturalProfile;
      interaction: string;
      outcome: 'successful' | 'mixed' | 'unsuccessful';
      feedback?: string;
    }>
  ): Promise<{
    overallCompetence: number; // 0-100
    culturalAwareness: number;
    culturalAdaptation: number;
    culturalSensitivity: number;
    strengthAreas: string[];
    developmentAreas: string[];
    recommendations: string[];
    culturalTrainingNeeds: string[];
  }> {
    // This would analyze coaching interactions to assess cultural competence
    // For demonstration, returning mock assessment

    return {
      overallCompetence: 76,
      culturalAwareness: 82,
      culturalAdaptation: 71,
      culturalSensitivity: 75,
      strengthAreas: [
        'Strong awareness of communication style differences',
        'Respectful approach to religious considerations',
        'Good at adapting language for accessibility'
      ],
      developmentAreas: [
        'Improve understanding of collectivist family dynamics',
        'Enhance knowledge of LGBTQ+ cultural considerations',
        'Develop skills in addressing power distance preferences'
      ],
      recommendations: [
        'Complete cultural competency training for Latino/Hispanic clients',
        'Seek mentorship from LGBTQ+ affirming supervisors',
        'Practice indirect communication techniques'
      ],
      culturalTrainingNeeds: [
        'Family systems in collectivist cultures',
        'LGBTQ+ affirmative coaching practices',
        'Religious and spiritual integration in coaching'
      ]
    };
  }

  // Helper methods for parsing AI responses
  private parseAdaptationResponse(
    response: string, 
    originalContent: string, 
    culturalProfile: CulturalProfile
  ): CulturalAdaptation {
    // Extract adapted content from response
    const adaptedContentMatch = response.match(/adapted version[:\s]*([^]*?)(?=\n\n|\nSpecific|$)/i);
    const adaptedContent = adaptedContentMatch ? adaptedContentMatch[1].trim() : originalContent;

    return {
      adaptationId: `adaptation_${Date.now()}`,
      culturalContext: culturalProfile,
      originalContent,
      adaptedContent,
      adaptationRationale: this.extractBulletPoints(response, 'adaptation'),
      culturalConsiderations: this.extractCulturalConsiderations(response),
      adaptationScore: this.extractScore(response) || 75,
      validationStatus: 'pending'
    };
  }

  private parseSensitivityAlerts(response: string): SensitivityAlert[] {
    const alerts: SensitivityAlert[] = [];
    
    // Look for issue patterns in the response
    const issuePatterns = [
      { type: 'cultural_insensitivity', keywords: ['insensitive', 'inappropriate', 'offensive'] },
      { type: 'stereotype', keywords: ['stereotype', 'generalization', 'assumption'] },
      { type: 'bias', keywords: ['bias', 'biased', 'prejudice'] },
      { type: 'language_barrier', keywords: ['language', 'accessibility', 'complex'] }
    ];

    for (const pattern of issuePatterns) {
      if (pattern.keywords.some(keyword => response.toLowerCase().includes(keyword))) {
        alerts.push({
          alertId: `alert_${Date.now()}_${pattern.type}`,
          alertType: pattern.type as any,
          severity: this.extractSeverity(response) || 'moderate',
          description: this.extractIssueDescription(response, pattern.type),
          culturalContext: ['General'],
          recommendations: this.extractRecommendations(response),
          immediateActions: this.extractImmediateActions(response),
          preventionStrategies: this.extractPreventionStrategies(response)
        });
      }
    }

    return alerts;
  }

  private parseCulturallyResponsiveApproach(response: string): any {
    return {
      approach: this.extractSection(response, 'approach') || 'Culturally responsive approach needed',
      culturalAdaptations: this.extractCulturalConsiderations(response),
      implementationSteps: this.extractBulletPoints(response, 'implementation'),
      culturalValidationNeeded: response.toLowerCase().includes('validation needed') || 
                               response.toLowerCase().includes('expert review'),
      potentialChallenges: this.extractBulletPoints(response, 'challenge'),
      successIndicators: this.extractBulletPoints(response, 'success')
    };
  }

  private parseCulturalInsights(response: string): any {
    return {
      culturalOverview: this.extractSection(response, 'overview') || 'Cultural context overview',
      coachingImplications: this.extractBulletPoints(response, 'implication'),
      communicationGuidelines: this.extractBulletPoints(response, 'communication'),
      familyConsiderations: this.extractBulletPoints(response, 'family'),
      religiousConsiderations: this.extractBulletPoints(response, 'religious'),
      potentialChallenges: this.extractBulletPoints(response, 'challenge'),
      strengthsToLeverage: this.extractBulletPoints(response, 'strength'),
      resourceRecommendations: this.extractBulletPoints(response, 'resource')
    };
  }

  private async simulateValidatorReview(
    content: string,
    culturalProfile: CulturalProfile,
    validator: CulturalValidator
  ): Promise<ValidationResult> {
    // Simulate validator review - in practice, this would involve actual human validators
    const baseAccuracy = 70 + Math.random() * 25; // 70-95 base accuracy
    const reliabilityBoost = validator.reliability * 10; // Higher reliability = higher scores
    
    return {
      validatorId: validator.validatorId,
      culturalAccuracy: Math.min(95, baseAccuracy + reliabilityBoost),
      appropriateness: Math.min(95, baseAccuracy + reliabilityBonus + Math.random() * 10),
      suggestions: [
        'Consider more culturally specific examples',
        'Adjust communication style for cultural context',
        'Include family/community perspective'
      ],
      concerns: Math.random() > 0.7 ? ['Minor cultural assumption detected'] : [],
      approval: baseAccuracy + reliabilityBoost > 75
    };
  }

  private calculateConsensus(results: ValidationResult[]): number {
    const approvals = results.filter(r => r.approval).length;
    return approvals / results.length;
  }

  private aggregateRecommendations(results: ValidationResult[]): string[] {
    const allSuggestions = results.flatMap(r => r.suggestions);
    const uniqueSuggestions = [...new Set(allSuggestions)];
    return uniqueSuggestions.slice(0, 5); // Top 5 recommendations
  }

  // Utility extraction methods
  private extractBulletPoints(text: string, keyword: string): string[] {
    const lines = text.split('\n');
    return lines
      .filter(line => 
        line.toLowerCase().includes(keyword.toLowerCase()) && 
        (line.includes('- ') || line.includes('• ') || line.match(/^\d+\./))
      )
      .map(line => line.replace(/^[-•\d.]\s*/, '').trim())
      .filter(Boolean);
  }

  private extractCulturalConsiderations(text: string): CulturalConsideration[] {
    // Simplified extraction - in practice would be more sophisticated
    const considerations = this.extractBulletPoints(text, 'cultural');
    
    return considerations.map((consideration, index) => ({
      dimension: `cultural_aspect_${index + 1}`,
      originalApproach: 'Standard approach',
      culturallyAdaptedApproach: consideration,
      rationale: 'Cultural responsiveness',
      importance: 'medium' as const,
      culturalEvidence: [consideration]
    }));
  }

  private extractScore(text: string): number | null {
    const scoreMatch = text.match(/(\d+)\/100|\b(\d+)%|\bscore[:\s]+(\d+)/i);
    if (scoreMatch) {
      return parseInt(scoreMatch[1] || scoreMatch[2] || scoreMatch[3]);
    }
    return null;
  }

  private extractSeverity(text: string): 'low' | 'moderate' | 'high' | 'critical' | null {
    if (text.toLowerCase().includes('critical')) return 'critical';
    if (text.toLowerCase().includes('high')) return 'high';
    if (text.toLowerCase().includes('moderate')) return 'moderate';
    if (text.toLowerCase().includes('low')) return 'low';
    return null;
  }

  private extractSection(text: string, sectionName: string): string | null {
    const sectionMatch = text.match(new RegExp(`${sectionName}[:\s]*([^]*?)(?=\n\n|\n[A-Z]|$)`, 'i'));
    return sectionMatch ? sectionMatch[1].trim() : null;
  }

  private extractIssueDescription(text: string, issueType: string): string {
    return `${issueType.replace('_', ' ')} detected in content`;
  }

  private extractRecommendations(text: string): string[] {
    return this.extractBulletPoints(text, 'recommend') || ['Review and revise content'];
  }

  private extractImmediateActions(text: string): string[] {
    return this.extractBulletPoints(text, 'immediate') || ['Review immediately'];
  }

  private extractPreventionStrategies(text: string): string[] {
    return this.extractBulletPoints(text, 'prevent') || ['Implement cultural review process'];
  }

  // Public access methods
  getCulturalProfile(userId: string): CulturalProfile | null {
    return this.culturalProfiles.get(userId) || null;
  }

  storeCulturalProfile(userId: string, profile: CulturalProfile): void {
    this.culturalProfiles.set(userId, profile);
  }

  getAdaptationHistory(culturalContext: string): CulturalAdaptation[] {
    return this.adaptationHistory.get(culturalContext) || [];
  }

  getSensitivityAlerts(severity?: string): SensitivityAlert[] {
    return severity ? 
      this.sensitivityAlerts.filter(a => a.severity === severity) : 
      this.sensitivityAlerts;
  }

  getCulturalFramework(frameworkId: string): CulturalFramework | null {
    return this.culturalFrameworks.get(frameworkId) || null;
  }
}