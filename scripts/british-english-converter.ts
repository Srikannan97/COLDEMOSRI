#!/usr/bin/env ts-node
/**
 * British English Conversion Script for HeartConnect Platform
 * 
 * This script systematically converts American English to British English
 * in user-facing content while preserving technical functionality.
 */

import * as fs from 'fs';
import * as path from 'path';
import { glob } from 'glob';

interface ConversionRule {
  american: string;
  british: string;
  context: 'user-facing' | 'all' | 'exclude-technical';
  fileTypes: string[];
  caseSensitive?: boolean;
  description: string;
}

interface ConversionConfig {
  rules: ConversionRule[];
  excludePatterns: string[];
  includePatterns: string[];
  dryRun: boolean;
  verbose: boolean;
}

const conversionRules: ConversionRule[] = [
  // Primary user-facing conversions (highest priority)
  {
    american: 'being analyzed',
    british: 'being analysed',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'Loading messages and progress indicators'
  },
  {
    american: 'personalized',
    british: 'personalised',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'Marketing content and UI descriptions'
  },
  {
    american: 'behavioral',
    british: 'behavioural',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'User interface descriptions (not technical identifiers)'
  },
  {
    american: 'behavior',
    british: 'behaviour',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'User interface text (not database columns)'
  },
  {
    american: 'organized',
    british: 'organised',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'Action buttons and user instructions'
  },
  {
    american: 'organizing',
    british: 'organising',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'Process descriptions for users'
  },
  
  // Secondary conversions
  {
    american: 'analyzing',
    british: 'analysing',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'User-visible process descriptions'
  },
  {
    american: 'analyzed',
    british: 'analysed',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'Past tense user messages'
  },
  {
    american: 'realized',
    british: 'realised',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'User content and descriptions'
  },
  {
    american: 'recognized',
    british: 'recognised',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'User interface text'
  },
  {
    american: 'optimized',
    british: 'optimised',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'User-facing descriptions'
  },
  {
    american: 'customized',
    british: 'customised',
    context: 'user-facing',
    fileTypes: ['.tsx', '.ts', '.html'],
    description: 'User interface customization text'
  }
];

// Patterns to exclude from conversion (preserve technical functionality)
const excludePatterns = [
  // CSS classes and properties
  'className=',
  'text-center',
  'justify-center',
  'items-center',
  'flex-center',
  '.center',
  'textAlign',
  'alignItems',
  
  // Method names and function identifiers
  'analyzeData',
  'personalizeContent',
  'behaviorData',
  'organizeMethods',
  
  // API endpoints
  '/api/analyze',
  '/personalized-',
  '/behavioral-',
  
  // Database columns
  'personalized_',
  'behavioral_',
  'analyze_',
  
  // Import/export statements
  'import.*analyze',
  'export.*personalize',
  
  // Configuration keys
  'PERSONALIZED_',
  'BEHAVIORAL_',
  'ANALYZE_',
  
  // Third-party libraries
  'node_modules',
  '.git',
  'package.json',
  'package-lock.json'
];

// File patterns to include
const includePatterns = [
  'src/**/*.tsx',
  'src/**/*.ts',
  'src/**/*.html',
  'supabase/functions/**/*.ts'
];

class BritishEnglishConverter {
  private config: ConversionConfig;
  private stats = {
    filesProcessed: 0,
    replacements: 0,
    errors: 0
  };

  constructor(config: Partial<ConversionConfig> = {}) {
    this.config = {
      rules: conversionRules,
      excludePatterns,
      includePatterns,
      dryRun: false,
      verbose: true,
      ...config
    };
  }

  async convert(): Promise<void> {
    console.log('🇬🇧 Starting British English conversion...\n');
    console.log(`Mode: ${this.config.dryRun ? 'DRY RUN' : 'LIVE'}`);
    console.log(`Rules: ${this.config.rules.length} conversion rules`);
    console.log('─'.repeat(60));

    try {
      // Get all matching files
      const files = await this.getTargetFiles();
      console.log(`Found ${files.length} files to process\n`);

      // Process each file
      for (const file of files) {
        await this.processFile(file);
      }

      // Display results
      this.displayResults();
      
    } catch (error) {
      console.error('❌ Conversion failed:', error);
      process.exit(1);
    }
  }

  private async getTargetFiles(): Promise<string[]> {
    const allFiles: string[] = [];
    
    for (const pattern of this.config.includePatterns) {
      const files = await glob(pattern, { 
        ignore: ['node_modules/**', '.git/**', '**/*.d.ts'] 
      });
      allFiles.push(...files);
    }

    // Remove duplicates and sort
    return [...new Set(allFiles)].sort();
  }

  private async processFile(filePath: string): Promise<void> {
    try {
      const content = await fs.promises.readFile(filePath, 'utf8');
      let modifiedContent = content;
      let fileReplacements = 0;

      // Apply each conversion rule
      for (const rule of this.config.rules) {
        // Check if this rule applies to this file type
        if (!rule.fileTypes.some(ext => filePath.endsWith(ext))) {
          continue;
        }

        const result = this.applyRule(modifiedContent, rule, filePath);
        modifiedContent = result.content;
        fileReplacements += result.replacements;
      }

      // Write changes if any were made
      if (fileReplacements > 0) {
        if (!this.config.dryRun) {
          await fs.promises.writeFile(filePath, modifiedContent);
        }
        
        if (this.config.verbose) {
          console.log(`✅ ${filePath}: ${fileReplacements} replacements`);
        }

        this.stats.replacements += fileReplacements;
      }

      this.stats.filesProcessed++;

    } catch (error) {
      this.stats.errors++;
      console.error(`❌ Error processing ${filePath}:`, error);
    }
  }

  private applyRule(content: string, rule: ConversionRule, filePath: string): { content: string; replacements: number } {
    let modifiedContent = content;
    let replacements = 0;

    // Create context-aware regex patterns
    const patterns = this.createReplacementPatterns(rule);

    for (const pattern of patterns) {
      const matches = modifiedContent.match(pattern.regex);
      if (matches) {
        // Check if any matches should be excluded
        const validMatches = matches.filter(match => 
          !this.shouldExclude(match, filePath)
        );

        if (validMatches.length > 0) {
          modifiedContent = modifiedContent.replace(pattern.regex, pattern.replacement);
          replacements += validMatches.length;

          if (this.config.verbose && validMatches.length > 0) {
            console.log(`  → ${rule.american} → ${rule.british} (${validMatches.length}x)`);
          }
        }
      }
    }

    return { content: modifiedContent, replacements };
  }

  private createReplacementPatterns(rule: ConversionRule) {
    const patterns = [];

    if (rule.context === 'user-facing') {
      // Target user-facing strings in JSX/TSX
      patterns.push({
        // JSX text content
        regex: new RegExp(`(>[^<]*?)\\b${this.escapeRegex(rule.american)}\\b([^<]*?<)`, 'gi'),
        replacement: `$1${rule.british}$2`
      });
      
      // String literals in JSX props
      patterns.push({
        regex: new RegExp(`(["'\`][^"'\`]*?)\\b${this.escapeRegex(rule.american)}\\b([^"'\`]*?["'\`])`, 'gi'),
        replacement: `$1${rule.british}$2`
      });

      // Template literals
      patterns.push({
        regex: new RegExp(`(\`[^\`]*?)\\b${this.escapeRegex(rule.american)}\\b([^\`]*?\`)`, 'gi'),
        replacement: `$1${rule.british}$2`
      });
    } else {
      // General word boundary replacement
      patterns.push({
        regex: new RegExp(`\\b${this.escapeRegex(rule.american)}\\b`, 'g'),
        replacement: rule.british
      });
    }

    return patterns;
  }

  private shouldExclude(match: string, filePath: string): boolean {
    const context = match.toLowerCase();
    
    // Check against exclude patterns
    return this.config.excludePatterns.some(pattern => {
      if (pattern.includes('*')) {
        // Glob pattern matching
        return new RegExp(pattern.replace(/\*/g, '.*')).test(context);
      } else {
        return context.includes(pattern.toLowerCase());
      }
    });
  }

  private escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  private displayResults(): void {
    console.log('\n' + '─'.repeat(60));
    console.log('📊 CONVERSION RESULTS');
    console.log('─'.repeat(60));
    console.log(`Files processed: ${this.stats.filesProcessed}`);
    console.log(`Total replacements: ${this.stats.replacements}`);
    console.log(`Errors: ${this.stats.errors}`);
    
    if (this.config.dryRun) {
      console.log('\n⚠️  DRY RUN MODE - No files were modified');
      console.log('Run with --live to apply changes');
    } else {
      console.log('\n✅ Conversion completed successfully!');
    }
  }
}

// CLI interface
async function main() {
  const args = process.argv.slice(2);
  const dryRun = !args.includes('--live');
  const verbose = !args.includes('--quiet');

  console.log('🇬🇧 HeartConnect British English Converter\n');

  if (args.includes('--help')) {
    console.log('Usage: ts-node british-english-converter.ts [options]');
    console.log('\nOptions:');
    console.log('  --live     Apply changes (default is dry run)');
    console.log('  --quiet    Reduce output verbosity');
    console.log('  --help     Show this help message');
    console.log('\nExamples:');
    console.log('  ts-node british-english-converter.ts           # Dry run');
    console.log('  ts-node british-english-converter.ts --live    # Apply changes');
    return;
  }

  const converter = new BritishEnglishConverter({
    dryRun,
    verbose
  });

  await converter.convert();
}

// Run the script
if (require.main === module) {
  main().catch(console.error);
}

export { BritishEnglishConverter, ConversionRule, ConversionConfig };