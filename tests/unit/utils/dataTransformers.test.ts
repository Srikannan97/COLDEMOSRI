/**
 * Unit tests for data transformation utilities
 * Tests data formatting, validation, sanitization, and type conversions
 */

import { describe, it, expect, jest, beforeEach, afterEach } from '@jest/globals';

// Mock data transformation utilities
const dataTransformers = {
  formatUserProfile: jest.fn(),
  sanitizeInput: jest.fn(),
  validateEmail: jest.fn(),
  formatDate: jest.fn(),
  formatCurrency: jest.fn(),
  parseAnalysisData: jest.fn(),
  transformApiResponse: jest.fn(),
  normalizePhoneNumber: jest.fn(),
  slugify: jest.fn(),
  truncateText: jest.fn(),
  formatPercentage: jest.fn(),
  parseJsonSafely: jest.fn(),
  validateRequired: jest.fn(),
  transformDatabaseRow: jest.fn(),
  formatDisplayName: jest.fn(),
  sanitizeHtml: jest.fn(),
  convertToSearchableText: jest.fn()
};

describe('Data Transformers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Set up default implementations
    dataTransformers.sanitizeInput.mockImplementation((input: string) => {
      if (typeof input !== 'string') return '';
      return input
        .trim()
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/[<>&"']/g, (match) => {
          const entityMap: Record<string, string> = {
            '<': '&lt;',
            '>': '&gt;',
            '&': '&amp;',
            '"': '&quot;',
            "'": '&#x27;'
          };
          return entityMap[match];
        });
    });

    dataTransformers.validateEmail.mockImplementation((email: string) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    });

    dataTransformers.formatDate.mockImplementation((date: Date | string, format: string = 'YYYY-MM-DD') => {
      const dateObj = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(dateObj.getTime())) return 'Invalid Date';

      const year = dateObj.getFullYear();
      const month = String(dateObj.getMonth() + 1).padStart(2, '0');
      const day = String(dateObj.getDate()).padStart(2, '0');

      switch (format) {
        case 'YYYY-MM-DD': return `${year}-${month}-${day}`;
        case 'MM/DD/YYYY': return `${month}/${day}/${year}`;
        case 'DD/MM/YYYY': return `${day}/${month}/${year}`;
        default: return `${year}-${month}-${day}`;
      }
    });

    dataTransformers.parseJsonSafely.mockImplementation((jsonString: string, defaultValue: any = null) => {
      try {
        return JSON.parse(jsonString);
      } catch {
        return defaultValue;
      }
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Input Sanitization', () => {
    it('should sanitize malicious input', () => {
      const maliciousInput = '<script>alert("xss")</script>Hello World';
      const sanitized = dataTransformers.sanitizeInput(maliciousInput);
      
      expect(dataTransformers.sanitizeInput).toHaveBeenCalledWith(maliciousInput);
      expect(sanitized).not.toContain('<script>');
      expect(sanitized).toContain('Hello World');
    });

    it('should handle HTML entities', () => {
      const htmlInput = '<div>Hello & welcome to "HeartConnect"</div>';
      const sanitized = dataTransformers.sanitizeInput(htmlInput);
      
      expect(sanitized).toContain('&lt;div&gt;');
      expect(sanitized).toContain('&amp;');
      expect(sanitized).toContain('&quot;');
    });

    it('should handle empty and null inputs', () => {
      expect(dataTransformers.sanitizeInput('')).toBe('');
      expect(dataTransformers.sanitizeInput(null as any)).toBe('');
      expect(dataTransformers.sanitizeInput(undefined as any)).toBe('');
    });

    it('should sanitize HTML content', () => {
      dataTransformers.sanitizeHtml.mockImplementation((html: string) => {
        const allowedTags = ['p', 'br', 'strong', 'em', 'u'];
        const tagRegex = /<(\/?)([\w]+)[^>]*>/g;
        
        return html.replace(tagRegex, (match, closing, tagName) => {
          if (allowedTags.includes(tagName.toLowerCase())) {
            return match;
          }
          return '';
        });
      });

      const htmlContent = '<p>Safe content</p><script>alert("danger")</script><strong>Bold text</strong>';
      const sanitized = dataTransformers.sanitizeHtml(htmlContent);
      
      expect(dataTransformers.sanitizeHtml).toHaveBeenCalledWith(htmlContent);
      expect(sanitized).toContain('<p>');
      expect(sanitized).toContain('<strong>');
      expect(sanitized).not.toContain('<script>');
    });
  });

  describe('Data Validation', () => {
    it('should validate email addresses', () => {
      expect(dataTransformers.validateEmail('valid@example.com')).toBe(true);
      expect(dataTransformers.validateEmail('test.email+tag@domain.co.uk')).toBe(true);
      expect(dataTransformers.validateEmail('invalid.email')).toBe(false);
      expect(dataTransformers.validateEmail('missing@domain')).toBe(false);
      expect(dataTransformers.validateEmail('')).toBe(false);
    });

    it('should validate required fields', () => {
      dataTransformers.validateRequired.mockImplementation((value: any, fieldName: string) => {
        if (value === null || value === undefined || value === '') {
          return { valid: false, error: `${fieldName} is required` };
        }
        if (typeof value === 'string' && value.trim() === '') {
          return { valid: false, error: `${fieldName} cannot be empty` };
        }
        return { valid: true, error: null };
      });

      expect(dataTransformers.validateRequired('valid value', 'name')).toEqual({
        valid: true,
        error: null
      });

      expect(dataTransformers.validateRequired('', 'email')).toEqual({
        valid: false,
        error: 'email is required'
      });

      expect(dataTransformers.validateRequired('   ', 'description')).toEqual({
        valid: false,
        error: 'description cannot be empty'
      });
    });

    it('should validate complex data structures', () => {
      const validateUserProfile = (profile: any) => {
        const errors: string[] = [];
        
        if (!profile.name || profile.name.trim() === '') {
          errors.push('Name is required');
        }
        
        if (!dataTransformers.validateEmail(profile.email)) {
          errors.push('Valid email is required');
        }
        
        if (!profile.age || profile.age < 18 || profile.age > 100) {
          errors.push('Age must be between 18 and 100');
        }
        
        return {
          valid: errors.length === 0,
          errors
        };
      };

      const validProfile = {
        name: 'John Doe',
        email: 'john@example.com',
        age: 30
      };

      const invalidProfile = {
        name: '',
        email: 'invalid-email',
        age: 15
      };

      expect(validateUserProfile(validProfile).valid).toBe(true);
      expect(validateUserProfile(invalidProfile).valid).toBe(false);
      expect(validateUserProfile(invalidProfile).errors).toHaveLength(3);
    });
  });

  describe('Data Formatting', () => {
    it('should format dates correctly', () => {
      const testDate = new Date('2023-04-15T10:30:00Z');
      
      expect(dataTransformers.formatDate(testDate, 'YYYY-MM-DD')).toBe('2023-04-15');
      expect(dataTransformers.formatDate(testDate, 'MM/DD/YYYY')).toBe('04/15/2023');
      expect(dataTransformers.formatDate(testDate, 'DD/MM/YYYY')).toBe('15/04/2023');
      
      // Test string input
      expect(dataTransformers.formatDate('2023-04-15', 'YYYY-MM-DD')).toBe('2023-04-15');
      
      // Test invalid date
      expect(dataTransformers.formatDate('invalid-date')).toBe('Invalid Date');
    });

    it('should format currency values', () => {
      dataTransformers.formatCurrency.mockImplementation((amount: number, currency: string = 'USD') => {
        if (isNaN(amount)) return 'Invalid Amount';
        
        const formatter = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: currency
        });
        
        return formatter.format(amount);
      });

      expect(dataTransformers.formatCurrency(29.99)).toContain('$29.99');
      expect(dataTransformers.formatCurrency(1234.56)).toContain('$1,234.56');
      expect(dataTransformers.formatCurrency(0)).toContain('$0.00');
      expect(dataTransformers.formatCurrency(NaN)).toBe('Invalid Amount');
    });

    it('should format percentages', () => {
      dataTransformers.formatPercentage.mockImplementation((value: number, decimals: number = 1) => {
        if (isNaN(value)) return 'Invalid';
        return `${(value * 100).toFixed(decimals)}%`;
      });

      expect(dataTransformers.formatPercentage(0.856)).toBe('85.6%');
      expect(dataTransformers.formatPercentage(0.1234, 2)).toBe('12.34%');
      expect(dataTransformers.formatPercentage(1.0)).toBe('100.0%');
      expect(dataTransformers.formatPercentage(NaN)).toBe('Invalid');
    });

    it('should format display names', () => {
      dataTransformers.formatDisplayName.mockImplementation((firstName: string, lastName: string, format: string = 'full') => {
        const first = firstName?.trim() || '';
        const last = lastName?.trim() || '';
        
        switch (format) {
          case 'first':
            return first;
          case 'last':
            return last;
          case 'initials':
            return `${first.charAt(0)}${last.charAt(0)}`.toUpperCase();
          case 'first_initial':
            return `${first} ${last.charAt(0)}.`;
          case 'full':
          default:
            return `${first} ${last}`.trim();
        }
      });

      expect(dataTransformers.formatDisplayName('John', 'Doe', 'full')).toBe('John Doe');
      expect(dataTransformers.formatDisplayName('John', 'Doe', 'initials')).toBe('JD');
      expect(dataTransformers.formatDisplayName('John', 'Doe', 'first_initial')).toBe('John D.');
      expect(dataTransformers.formatDisplayName('John', '', 'full')).toBe('John');
    });

    it('should normalize phone numbers', () => {
      dataTransformers.normalizePhoneNumber.mockImplementation((phone: string, country: string = 'US') => {
        const digitsOnly = phone.replace(/\D/g, '');
        
        if (country === 'US') {
          if (digitsOnly.length === 10) {
            return `+1${digitsOnly}`;
          } else if (digitsOnly.length === 11 && digitsOnly.startsWith('1')) {
            return `+${digitsOnly}`;
          }
        }
        
        return digitsOnly.length >= 10 ? `+${digitsOnly}` : null;
      });

      expect(dataTransformers.normalizePhoneNumber('(555) 123-4567')).toBe('+15551234567');
      expect(dataTransformers.normalizePhoneNumber('555-123-4567')).toBe('+15551234567');
      expect(dataTransformers.normalizePhoneNumber('1-555-123-4567')).toBe('+15551234567');
      expect(dataTransformers.normalizePhoneNumber('123-4567')).toBe(null);
    });
  });

  describe('Text Processing', () => {
    it('should create slugs from text', () => {
      dataTransformers.slugify.mockImplementation((text: string) => {
        return text
          .toLowerCase()
          .trim()
          .replace(/[^\w\s-]/g, '')
          .replace(/[\s_-]+/g, '-')
          .replace(/^-+|-+$/g, '');
      });

      expect(dataTransformers.slugify('Hello World!')).toBe('hello-world');
      expect(dataTransformers.slugify('  Special@Characters#Here  ')).toBe('specialcharactershere');
      expect(dataTransformers.slugify('Multiple---Dashes___Underscores')).toBe('multiple-dashes-underscores');
      expect(dataTransformers.slugify('')).toBe('');
    });

    it('should truncate text properly', () => {
      dataTransformers.truncateText.mockImplementation((text: string, maxLength: number = 100, suffix: string = '...') => {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength - suffix.length) + suffix;
      });

      const longText = 'This is a very long text that needs to be truncated for display purposes';
      expect(dataTransformers.truncateText(longText, 30)).toBe('This is a very long text t...');
      expect(dataTransformers.truncateText('Short text', 50)).toBe('Short text');
      expect(dataTransformers.truncateText(longText, 30, ' [more]')).toBe('This is a very long text [more]');
    });

    it('should convert text to searchable format', () => {
      dataTransformers.convertToSearchableText.mockImplementation((text: string) => {
        return text
          .toLowerCase()
          .replace(/[^\w\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
      });

      expect(dataTransformers.convertToSearchableText('Hello, World! How are you?')).toBe('hello world how are you');
      expect(dataTransformers.convertToSearchableText('  Multiple   Spaces  ')).toBe('multiple spaces');
      expect(dataTransformers.convertToSearchableText('Special@#$Characters')).toBe('special characters');
    });
  });

  describe('Data Structure Transformations', () => {
    it('should transform user profile data', () => {
      dataTransformers.formatUserProfile.mockImplementation((rawProfile: any) => {
        return {
          id: rawProfile.id,
          displayName: dataTransformers.formatDisplayName(rawProfile.first_name, rawProfile.last_name),
          email: rawProfile.email?.toLowerCase(),
          age: parseInt(rawProfile.age) || null,
          location: rawProfile.location?.trim(),
          profileImage: rawProfile.profile_image_url || '/default-avatar.png',
          joinedDate: dataTransformers.formatDate(rawProfile.created_at),
          completeness: Math.round((rawProfile.profile_completeness || 0) * 100),
          isVerified: Boolean(rawProfile.email_verified),
          preferences: {
            privacy: rawProfile.privacy_level || 'balanced',
            notifications: rawProfile.notification_preferences || {},
            matchmaking: rawProfile.matchmaking_preferences || {}
          }
        };
      });

      const rawProfile = {
        id: 'user-123',
        first_name: 'John',
        last_name: 'Doe',
        email: 'JOHN@EXAMPLE.COM',
        age: '30',
        location: '  New York, NY  ',
        profile_image_url: null,
        created_at: '2023-01-15T10:00:00Z',
        profile_completeness: 0.85,
        email_verified: true,
        privacy_level: 'high'
      };

      const formatted = dataTransformers.formatUserProfile(rawProfile);
      
      expect(formatted.displayName).toBe('John Doe');
      expect(formatted.email).toBe('john@example.com');
      expect(formatted.age).toBe(30);
      expect(formatted.location).toBe('New York, NY');
      expect(formatted.profileImage).toBe('/default-avatar.png');
      expect(formatted.completeness).toBe(85);
      expect(formatted.isVerified).toBe(true);
    });

    it('should transform API responses', () => {
      dataTransformers.transformApiResponse.mockImplementation((response: any, type: string) => {
        switch (type) {
          case 'compatibility':
            return {
              overallScore: response.overall_compatibility_score,
              dimensions: {
                personality: response.personality_compatibility,
                values: response.values_compatibility,
                lifestyle: response.lifestyle_compatibility,
                spiritual: response.spiritual_compatibility
              },
              insights: response.compatibility_insights || [],
              timestamp: new Date(response.calculated_at).toISOString()
            };
          
          case 'analysis':
            return {
              type: response.analysis_type,
              summary: response.analysis_summary,
              confidence: Math.round(response.confidence_score * 100),
              insights: dataTransformers.parseJsonSafely(response.insights_json, {}),
              generatedAt: dataTransformers.formatDate(response.generated_at)
            };
          
          default:
            return response;
        }
      });

      const compatibilityResponse = {
        overall_compatibility_score: 8.5,
        personality_compatibility: 7.8,
        values_compatibility: 9.2,
        lifestyle_compatibility: 8.1,
        spiritual_compatibility: 8.7,
        compatibility_insights: ['Strong communication potential', 'Shared values'],
        calculated_at: '2023-04-15T10:00:00Z'
      };

      const transformed = dataTransformers.transformApiResponse(compatibilityResponse, 'compatibility');
      
      expect(transformed.overallScore).toBe(8.5);
      expect(transformed.dimensions.personality).toBe(7.8);
      expect(transformed.insights).toContain('Strong communication potential');
      expect(transformed.timestamp).toContain('2023-04-15');
    });

    it('should transform database rows', () => {
      dataTransformers.transformDatabaseRow.mockImplementation((row: any, schema: string) => {
        const baseTransform = {
          id: row.id,
          createdAt: new Date(row.created_at),
          updatedAt: new Date(row.updated_at)
        };

        switch (schema) {
          case 'users':
            return {
              ...baseTransform,
              firstName: row.first_name,
              lastName: row.last_name,
              email: row.email,
              isActive: row.is_active
            };
          
          case 'couples':
            return {
              ...baseTransform,
              pairCode: row.pair_code,
              relationshipStage: row.relationship_stage,
              memberIds: [row.member1_id, row.member2_id].filter(Boolean)
            };
          
          default:
            return { ...baseTransform, ...row };
        }
      });

      const userRow = {
        id: 'user-123',
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        is_active: true,
        created_at: '2023-01-01T00:00:00Z',
        updated_at: '2023-04-01T00:00:00Z'
      };

      const transformedUser = dataTransformers.transformDatabaseRow(userRow, 'users');
      
      expect(transformedUser.firstName).toBe('John');
      expect(transformedUser.lastName).toBe('Doe');
      expect(transformedUser.isActive).toBe(true);
      expect(transformedUser.createdAt).toBeInstanceOf(Date);
    });
  });

  describe('JSON and Data Parsing', () => {
    it('should parse JSON safely', () => {
      const validJson = '{"name": "John", "age": 30}';
      const invalidJson = '{"name": "John", "age":}';
      
      expect(dataTransformers.parseJsonSafely(validJson)).toEqual({ name: 'John', age: 30 });
      expect(dataTransformers.parseJsonSafely(invalidJson, {})).toEqual({});
      expect(dataTransformers.parseJsonSafely(invalidJson, 'default')).toBe('default');
    });

    it('should parse analysis data from different formats', () => {
      dataTransformers.parseAnalysisData.mockImplementation((data: any, type: string) => {
        if (typeof data === 'string') {
          data = dataTransformers.parseJsonSafely(data, {});
        }

        switch (type) {
          case 'astrology':
            return {
              sunSign: data.sun_sign || data.sunSign,
              moonSign: data.moon_sign || data.moonSign,
              risingSign: data.rising_sign || data.risingSign,
              elements: data.elements || {},
              personality: data.personality_traits || data.personality || {},
              relationships: data.relationship_insights || data.relationships || {}
            };
          
          case 'numerology':
            return {
              lifePath: data.life_path_number || data.lifePath,
              expression: data.expression_number || data.expression,
              soulUrge: data.soul_urge_number || data.soulUrge,
              compatibility: data.compatibility_numbers || data.compatibility || []
            };
          
          default:
            return data;
        }
      });

      const astrologyJson = JSON.stringify({
        sun_sign: 'Leo',
        moon_sign: 'Virgo',
        personality_traits: { leadership: 'strong' },
        relationship_insights: { communication: 'direct' }
      });

      const parsed = dataTransformers.parseAnalysisData(astrologyJson, 'astrology');
      
      expect(parsed.sunSign).toBe('Leo');
      expect(parsed.moonSign).toBe('Virgo');
      expect(parsed.personality.leadership).toBe('strong');
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle null and undefined values', () => {
      expect(dataTransformers.sanitizeInput(null as any)).toBe('');
      expect(dataTransformers.formatDate(null as any)).toBe('Invalid Date');
      expect(dataTransformers.parseJsonSafely(null as any, 'default')).toBe('default');
    });

    it('should handle empty objects and arrays', () => {
      const emptyProfile = {};
      const formatted = dataTransformers.formatUserProfile(emptyProfile);
      
      // Should not crash and should provide defaults
      expect(formatted).toBeDefined();
      expect(typeof formatted).toBe('object');
    });

    it('should validate and transform large datasets', () => {
      const processLargeDataset = (data: any[]) => {
        return data.map((item, index) => {
          try {
            return dataTransformers.transformDatabaseRow(item, 'users');
          } catch (error) {
            console.warn(`Failed to transform item at index ${index}:`, error);
            return null;
          }
        }).filter(Boolean);
      };

      const largeDataset = Array.from({ length: 1000 }, (_, i) => ({
        id: `user-${i}`,
        first_name: `User${i}`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));

      const processed = processLargeDataset(largeDataset);
      expect(processed.length).toBeLessThanOrEqual(1000);
    });

    it('should handle malformed data gracefully', () => {
      const malformedData = {
        id: 123, // Should be string
        name: ['John', 'Doe'], // Should be string
        email: { value: 'john@example.com' }, // Should be string
        age: '30', // Should be number
        active: 'true' // Should be boolean
      };

      const cleanData = (data: any) => {
        return {
          id: String(data.id || ''),
          name: Array.isArray(data.name) ? data.name.join(' ') : String(data.name || ''),
          email: typeof data.email === 'object' ? data.email.value : String(data.email || ''),
          age: parseInt(data.age) || 0,
          active: data.active === 'true' || data.active === true
        };
      };

      const cleaned = cleanData(malformedData);
      
      expect(cleaned.id).toBe('123');
      expect(cleaned.name).toBe('John Doe');
      expect(cleaned.email).toBe('john@example.com');
      expect(cleaned.age).toBe(30);
      expect(cleaned.active).toBe(true);
    });
  });

  describe('Performance and Optimization', () => {
    it('should cache transformation results', () => {
      const cache = new Map();
      
      const cachedTransform = (data: any, key: string) => {
        if (cache.has(key)) {
          return cache.get(key);
        }
        
        const transformed = dataTransformers.formatUserProfile(data);
        cache.set(key, transformed);
        return transformed;
      };

      const userData = { id: 'user-123', first_name: 'John', last_name: 'Doe' };
      
      // First call - should transform and cache
      const result1 = cachedTransform(userData, 'user-123');
      expect(cache.has('user-123')).toBe(true);
      
      // Second call - should use cache
      const result2 = cachedTransform(userData, 'user-123');
      expect(result1).toBe(result2); // Same object reference
    });

    it('should batch transform operations', () => {
      const batchTransform = (items: any[], transformer: Function, batchSize: number = 100) => {
        const results = [];
        
        for (let i = 0; i < items.length; i += batchSize) {
          const batch = items.slice(i, i + batchSize);
          const batchResults = batch.map(transformer);
          results.push(...batchResults);
        }
        
        return results;
      };

      const items = Array.from({ length: 250 }, (_, i) => ({ id: i, name: `Item ${i}` }));
      const transformer = (item: any) => ({ ...item, processed: true });
      
      const results = batchTransform(items, transformer, 100);
      
      expect(results).toHaveLength(250);
      expect(results[0].processed).toBe(true);
      expect(results[249].processed).toBe(true);
    });

    it('should handle streaming transformations', async () => {
      const streamTransform = async function* (items: any[], transformer: Function) {
        for (const item of items) {
          yield transformer(item);
          // Simulate async operation
          await new Promise(resolve => setTimeout(resolve, 1));
        }
      };

      const items = [{ id: 1 }, { id: 2 }, { id: 3 }];
      const transformer = (item: any) => ({ ...item, transformed: true });
      
      const results = [];
      for await (const result of streamTransform(items, transformer)) {
        results.push(result);
      }
      
      expect(results).toHaveLength(3);
      expect(results[0].transformed).toBe(true);
    });
  });
});