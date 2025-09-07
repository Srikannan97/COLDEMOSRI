/**
 * Alternative Text Validator Utility
 * Validates quality of alt text, labels, and descriptions
 */

export interface ValidationResult {
  isGood: boolean;
  issues: string[];
  suggestions: string[];
}

export class AlternativeTextValidator {
  private commonIssues = {
    generic: ['image', 'photo', 'picture', 'graphic', 'icon'],
    redundant: ['image of', 'photo of', 'picture of', 'graphic of', 'icon of'],
    vague: ['click here', 'here', 'more', 'link', 'button', 'this'],
    filename: /\.(jpg|jpeg|png|gif|svg|webp|bmp)/i
  };

  async initialize(): Promise<void> {
    // Alternative text validator is ready to use
  }

  /**
   * Validate image alt text quality
   */
  async validateImageAltText(altText: string, imageSrc?: string): Promise<ValidationResult> {
    const result: ValidationResult = {
      isGood: true,
      issues: [],
      suggestions: []
    };

    const text = altText.trim().toLowerCase();

    // Check for empty alt text
    if (!text) {
      result.isGood = false;
      result.issues.push('Alt text is empty');
      result.suggestions.push('Provide descriptive alt text or use alt="" for decorative images');
      return result;
    }

    // Check for generic terms
    if (this.commonIssues.generic.some(term => text === term)) {
      result.isGood = false;
      result.issues.push('Alt text is too generic');
      result.suggestions.push('Describe what the image shows or its purpose');
    }

    // Check for redundant phrases
    if (this.commonIssues.redundant.some(phrase => text.startsWith(phrase))) {
      result.issues.push('Alt text contains redundant phrase');
      result.suggestions.push('Remove "image of", "photo of", etc. - screen readers already announce it\'s an image');
    }

    // Check for filename as alt text
    if (this.commonIssues.filename.test(text)) {
      result.isGood = false;
      result.issues.push('Alt text appears to be a filename');
      result.suggestions.push('Replace filename with descriptive text');
    }

    // Check length
    if (text.length > 125) {
      result.issues.push('Alt text is very long');
      result.suggestions.push('Consider using aria-describedby for detailed descriptions, keep alt text concise');
    }

    if (text.length < 3) {
      result.issues.push('Alt text is very short');
      result.suggestions.push('Provide more descriptive alt text');
    }

    // Check for proper sentence structure
    if (text.length > 20 && !text.match(/[.!?]$/)) {
      result.suggestions.push('Consider ending with punctuation for better screen reader pronunciation');
    }

    // Check for ALL CAPS
    if (text === text.toUpperCase() && text.length > 10) {
      result.issues.push('Alt text is in ALL CAPS');
      result.suggestions.push('Use normal capitalization - ALL CAPS can be hard to read');
    }

    // Positive validation
    if (result.issues.length === 0) {
      result.suggestions.push('Alt text looks good!');
    }

    return result;
  }

  /**
   * Validate label text quality
   */
  async validateLabelText(labelText: string): Promise<ValidationResult> {
    const result: ValidationResult = {
      isGood: true,
      issues: [],
      suggestions: []
    };

    const text = labelText.trim().toLowerCase();

    if (!text) {
      result.isGood = false;
      result.issues.push('Label text is empty');
      result.suggestions.push('Provide descriptive label text');
      return result;
    }

    // Check for vague terms
    if (this.commonIssues.vague.some(term => text === term)) {
      result.isGood = false;
      result.issues.push('Label text is too vague');
      result.suggestions.push('Use specific, descriptive label text');
    }

    // Check length
    if (text.length < 2) {
      result.isGood = false;
      result.issues.push('Label text is too short');
      result.suggestions.push('Provide more descriptive label text');
    }

    if (text.length > 50) {
      result.issues.push('Label text is quite long');
      result.suggestions.push('Consider shorter, more concise labels');
    }

    // Check for instructions in labels
    if (text.includes('required') || text.includes('optional')) {
      result.suggestions.push('Consider using aria-describedby for instructions, keep labels concise');
    }

    // Check for question format
    if (text.endsWith('?')) {
      result.suggestions.push('Consider statement format instead of question for labels');
    }

    return result;
  }

  /**
   * Validate button text quality
   */
  async validateButtonText(buttonText: string): Promise<ValidationResult> {
    const result: ValidationResult = {
      isGood: true,
      issues: [],
      suggestions: []
    };

    const text = buttonText.trim().toLowerCase();

    if (!text) {
      result.isGood = false;
      result.issues.push('Button text is empty');
      result.suggestions.push('Provide descriptive button text');
      return result;
    }

    // Check for generic terms
    const genericButtonTerms = ['click', 'here', 'button', 'link', 'submit'];
    if (genericButtonTerms.includes(text)) {
      result.isGood = false;
      result.issues.push('Button text is too generic');
      result.suggestions.push('Use action-oriented text that describes what the button does');
    }

    // Check for action verbs
    const actionVerbs = ['save', 'submit', 'send', 'create', 'edit', 'delete', 'cancel', 'close', 'open', 'view', 'download', 'upload'];
    const hasActionVerb = actionVerbs.some(verb => text.includes(verb));
    
    if (!hasActionVerb && text.length > 5) {
      result.suggestions.push('Consider starting with an action verb (save, submit, create, etc.)');
    }

    // Check length
    if (text.length < 2) {
      result.isGood = false;
      result.issues.push('Button text is too short');
    }

    if (text.length > 30) {
      result.issues.push('Button text is quite long');
      result.suggestions.push('Consider shorter, more concise button text');
    }

    return result;
  }

  /**
   * Validate link text quality
   */
  async validateLinkText(linkText: string, href?: string): Promise<ValidationResult> {
    const result: ValidationResult = {
      isGood: true,
      issues: [],
      suggestions: []
    };

    const text = linkText.trim().toLowerCase();

    if (!text) {
      result.isGood = false;
      result.issues.push('Link text is empty');
      result.suggestions.push('Provide descriptive link text');
      return result;
    }

    // Check for generic terms
    if (this.commonIssues.vague.some(term => text.includes(term))) {
      result.isGood = false;
      result.issues.push('Link text is too vague');
      result.suggestions.push('Use descriptive text that indicates the link destination or purpose');
    }

    // Check for URL as link text
    if (text.startsWith('http') || text.includes('www.')) {
      result.issues.push('Link text is a URL');
      result.suggestions.push('Use descriptive text instead of the raw URL');
    }

    // Check for context clues
    if (href) {
      if (href.includes('pdf') && !text.includes('pdf')) {
        result.suggestions.push('Consider indicating PDF file type in link text');
      }
      
      if (href.startsWith('mailto:') && !text.includes('email') && !text.includes('@')) {
        result.suggestions.push('Consider indicating this is an email link');
      }
      
      if (href.startsWith('tel:') && !text.includes('phone') && !text.includes('call')) {
        result.suggestions.push('Consider indicating this is a phone link');
      }
      
      if (href.includes('#') && href !== '#') {
        result.suggestions.push('Link appears to be an anchor link - ensure text describes the destination section');
      }
    }

    // Check for "read more" patterns
    if (text.includes('read more') || text.includes('learn more')) {
      result.issues.push('Generic "read more" text');
      result.suggestions.push('Be more specific: "Read more about [topic]" or "Learn more about [subject]"');
    }

    return result;
  }

  /**
   * Validate error message quality
   */
  async validateErrorMessage(errorText: string): Promise<ValidationResult> {
    const result: ValidationResult = {
      isGood: true,
      issues: [],
      suggestions: []
    };

    const text = errorText.trim().toLowerCase();

    if (!text) {
      result.isGood = false;
      result.issues.push('Error message is empty');
      return result;
    }

    // Check for helpful content
    const hasHelpfulContent = text.includes('please') || 
                             text.includes('try') || 
                             text.includes('must') ||
                             text.includes('should') ||
                             text.includes('required');

    if (!hasHelpfulContent && text !== 'error') {
      result.suggestions.push('Consider providing helpful guidance on how to fix the error');
    }

    // Check for generic error messages
    if (text === 'error' || text === 'invalid' || text === 'wrong') {
      result.isGood = false;
      result.issues.push('Error message is too generic');
      result.suggestions.push('Provide specific information about what went wrong and how to fix it');
    }

    // Check for technical jargon
    const technicalTerms = ['null', 'undefined', '404', '500', 'exception', 'stack trace'];
    if (technicalTerms.some(term => text.includes(term))) {
      result.issues.push('Error message contains technical jargon');
      result.suggestions.push('Use plain language that users can understand');
    }

    // Check for politeness
    if (!text.includes('please') && text.length > 20) {
      result.suggestions.push('Consider adding "please" to make the message more polite');
    }

    return result;
  }

  /**
   * Validate spiritual/metaphysical image alt text
   */
  async validateSpiritualImageAlt(altText: string): Promise<ValidationResult> {
    const baseResult = await this.validateImageAltText(altText);
    
    const spiritualTerms = ['chakra', 'aura', 'palm', 'astrology', 'tarot', 'crystal', 'energy', 'spiritual', 'meditation', 'yoga'];
    const text = altText.trim().toLowerCase();
    
    // Check for spiritual context
    const hasSpiritualContext = spiritualTerms.some(term => text.includes(term));
    
    if (hasSpiritualContext) {
      baseResult.suggestions.push('Good use of spiritual terminology in alt text');
    } else if (text.length > 10) {
      baseResult.suggestions.push('Consider adding spiritual context to help users understand the image purpose');
    }

    // Check for detailed description needs
    if (text.length < 30 && (text.includes('chart') || text.includes('reading') || text.includes('analysis'))) {
      baseResult.suggestions.push('Complex spiritual imagery may benefit from longer descriptions or aria-describedby');
    }

    return baseResult;
  }

  /**
   * Validate person/profile image alt text
   */
  async validatePersonImageAlt(altText: string): Promise<ValidationResult> {
    const baseResult = await this.validateImageAltText(altText);
    
    const text = altText.trim().toLowerCase();
    
    // Check for appropriate person description
    if (text.includes('headshot') || text.includes('portrait')) {
      baseResult.suggestions.push('Good use of portrait terminology');
    }

    // Avoid physical descriptions that might be inappropriate
    const inappropriateTerms = ['beautiful', 'ugly', 'fat', 'thin', 'attractive'];
    if (inappropriateTerms.some(term => text.includes(term))) {
      baseResult.issues.push('Avoid subjective physical descriptions');
      baseResult.suggestions.push('Focus on professional context rather than physical appearance');
    }

    // Check for professional context
    const professionalTerms = ['coach', 'therapist', 'counselor', 'expert', 'advisor', 'professional'];
    if (professionalTerms.some(term => text.includes(term))) {
      baseResult.suggestions.push('Good use of professional context');
    }

    return baseResult;
  }

  /**
   * Generate comprehensive alt text report
   */
  async generateAltTextReport(elements: Array<{
    type: 'image' | 'button' | 'link' | 'label' | 'error';
    text: string;
    context?: string;
  }>): Promise<{
    summary: {
      total: number;
      good: number;
      hasIssues: number;
      criticalIssues: number;
    };
    details: Array<{
      type: string;
      text: string;
      validation: ValidationResult;
    }>;
    recommendations: string[];
  }> {
    const details: Array<{
      type: string;
      text: string;
      validation: ValidationResult;
    }> = [];

    let good = 0;
    let hasIssues = 0;
    let criticalIssues = 0;

    for (const element of elements) {
      let validation: ValidationResult;

      switch (element.type) {
        case 'image':
          validation = await this.validateImageAltText(element.text, element.context);
          break;
        case 'button':
          validation = await this.validateButtonText(element.text);
          break;
        case 'link':
          validation = await this.validateLinkText(element.text, element.context);
          break;
        case 'label':
          validation = await this.validateLabelText(element.text);
          break;
        case 'error':
          validation = await this.validateErrorMessage(element.text);
          break;
        default:
          validation = { isGood: true, issues: [], suggestions: [] };
      }

      details.push({
        type: element.type,
        text: element.text,
        validation
      });

      if (validation.isGood) {
        good++;
      } else {
        criticalIssues++;
      }

      if (validation.issues.length > 0 || validation.suggestions.length > 0) {
        hasIssues++;
      }
    }

    const allSuggestions = details.flatMap(d => d.validation.suggestions);
    const uniqueRecommendations = [...new Set(allSuggestions)];

    const generalRecommendations = [
      'Test alt text by having it read aloud - does it make sense?',
      'Consider the context - what would you tell someone over the phone?',
      'Keep essential information in alt text, details in descriptions',
      'Use empty alt="" only for purely decorative images',
      'Be specific and descriptive, but concise',
      'Test with actual screen reader users when possible'
    ];

    return {
      summary: {
        total: elements.length,
        good,
        hasIssues,
        criticalIssues
      },
      details,
      recommendations: [...uniqueRecommendations, ...generalRecommendations]
    };
  }
}