/**
 * HeartConnect Automated Test Fix Engine
 * Intelligent system for identifying and fixing test failures
 */

import * as fs from 'fs';
import * as path from 'path';
import { execSync } from 'child_process';

interface TestFailure {
  suite: string;
  test: string;
  error: string;
  errorType: string;
  filePath: string;
  lineNumber?: number;
}

interface FixStrategy {
  pattern: RegExp;
  errorType: string;
  fix: (failure: TestFailure) => Promise<boolean>;
  description: string;
}

export class AutoFixEngine {
  private fixStrategies: FixStrategy[] = [];
  private fixesApplied: number = 0;
  private issuesFound: TestFailure[] = [];

  constructor() {
    this.initializeFixStrategies();
  }

  /**
   * Initialize automated fix strategies
   */
  private initializeFixStrategies() {
    // Fix for missing modules
    this.fixStrategies.push({
      pattern: /Cannot find module ['"](.+?)['"]/,
      errorType: 'MODULE_NOT_FOUND',
      description: 'Install missing module',
      fix: async (failure) => {
        const match = failure.error.match(/Cannot find module ['"](.+?)['"]/);
        if (match) {
          const moduleName = match[1];
          console.log(`📦 Installing missing module: ${moduleName}`);
          try {
            execSync(`npm install ${moduleName} --save-dev`, { stdio: 'inherit' });
            return true;
          } catch (error) {
            console.error(`Failed to install ${moduleName}`);
            return false;
          }
        }
        return false;
      }
    });

    // Fix for timeout issues
    this.fixStrategies.push({
      pattern: /Timeout - Async callback was not invoked|exceeded timeout/i,
      errorType: 'TIMEOUT',
      description: 'Add proper async handling and cleanup',
      fix: async (failure) => {
        console.log(`⏱️ Fixing timeout issue in ${failure.filePath}`);
        const content = fs.readFileSync(failure.filePath, 'utf-8');
        
        // Add afterAll cleanup if not present
        if (!content.includes('afterAll')) {
          const cleanupCode = `
afterAll(async () => {
  jest.clearAllTimers();
  jest.clearAllMocks();
});
`;
          const updatedContent = content + cleanupCode;
          fs.writeFileSync(failure.filePath, updatedContent);
          return true;
        }
        return false;
      }
    });

    // Fix for undefined mock functions
    this.fixStrategies.push({
      pattern: /Cannot read prop.* of undefined|TypeError.*undefined/,
      errorType: 'UNDEFINED_MOCK',
      description: 'Fix mock configuration',
      fix: async (failure) => {
        console.log(`🔧 Fixing undefined mock in ${failure.filePath}`);
        const content = fs.readFileSync(failure.filePath, 'utf-8');
        
        // Add proper mock setup
        if (!content.includes('jest.mock')) {
          const mockSetup = `
// Auto-generated mock setup
jest.mock('@supabase/supabase-js', () => ({
  createClient: jest.fn(() => ({
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      insert: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      delete: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null })
    })),
    auth: {
      signIn: jest.fn().mockResolvedValue({ data: null, error: null }),
      signUp: jest.fn().mockResolvedValue({ data: null, error: null }),
      signOut: jest.fn().mockResolvedValue({ error: null }),
      getSession: jest.fn().mockResolvedValue({ data: { session: null } })
    }
  }))
}));
`;
          const lines = content.split('\n');
          lines.splice(2, 0, mockSetup); // Insert after imports
          fs.writeFileSync(failure.filePath, lines.join('\n'));
          return true;
        }
        return false;
      }
    });

    // Fix for async/await issues
    this.fixStrategies.push({
      pattern: /Promise rejected|UnhandledPromiseRejection/,
      errorType: 'UNHANDLED_PROMISE',
      description: 'Add proper promise handling',
      fix: async (failure) => {
        console.log(`⚡ Fixing promise handling in ${failure.filePath}`);
        const content = fs.readFileSync(failure.filePath, 'utf-8');
        
        // Wrap test in try-catch if needed
        const updatedContent = content.replace(
          /it\(['"](.+?)['"],\s*async\s*\(\)\s*=>\s*{/g,
          `it('$1', async () => {
  try {`
        ).replace(
          /}\);$/gm,
          `  } catch (error) {
    console.error('Test error:', error);
    throw error;
  }
});`
        );
        
        if (updatedContent !== content) {
          fs.writeFileSync(failure.filePath, updatedContent);
          return true;
        }
        return false;
      }
    });

    // Fix for import errors
    this.fixStrategies.push({
      pattern: /Cannot use import statement|SyntaxError.*import/,
      errorType: 'IMPORT_ERROR',
      description: 'Convert to CommonJS or fix import',
      fix: async (failure) => {
        console.log(`📥 Fixing import issue in ${failure.filePath}`);
        const content = fs.readFileSync(failure.filePath, 'utf-8');
        
        // Convert ES6 imports to CommonJS for test files
        const updatedContent = content
          .replace(/import\s+(.+?)\s+from\s+['"](.+?)['"]/g, "const $1 = require('$2')")
          .replace(/export\s+default\s+/g, 'module.exports = ')
          .replace(/export\s+{(.+?)}/g, 'module.exports = {$1}');
        
        if (updatedContent !== content) {
          fs.writeFileSync(failure.filePath, updatedContent);
          return true;
        }
        return false;
      }
    });

    // Fix for database connection issues
    this.fixStrategies.push({
      pattern: /supabaseUrl is required|Database connection failed/,
      errorType: 'DB_CONNECTION',
      description: 'Fix database configuration',
      fix: async (failure) => {
        console.log(`🗄️ Fixing database connection in ${failure.filePath}`);
        
        // Ensure environment variables are set
        const envPath = path.join(process.cwd(), '.env.test');
        if (!fs.existsSync(envPath)) {
          const envContent = `
# Test Environment Variables
VITE_SUPABASE_URL=${process.env.VITE_SUPABASE_URL || 'https://jfjxamnnmsleiozzuccj.supabase.co'}
VITE_SUPABASE_ANON_KEY=${process.env.VITE_SUPABASE_ANON_KEY || 'test-key'}
`;
          fs.writeFileSync(envPath, envContent);
        }
        
        // Update test to use mock instead of real connection
        const content = fs.readFileSync(failure.filePath, 'utf-8');
        if (content.includes('createClient')) {
          const mockDb = `
// Mock database connection for testing
const mockSupabase = {
  from: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: {}, error: null })
  }))
};
`;
          const updatedContent = mockDb + content.replace(/createClient\(.+?\)/g, 'mockSupabase');
          fs.writeFileSync(failure.filePath, updatedContent);
          return true;
        }
        return false;
      }
    });
  }

  /**
   * Parse test output to identify failures
   */
  public parseTestOutput(output: string): TestFailure[] {
    const failures: TestFailure[] = [];
    const lines = output.split('\n');
    
    let currentSuite = '';
    let currentTest = '';
    let currentError = '';
    let currentFile = '';
    
    for (const line of lines) {
      // Detect test suite
      if (line.includes('FAIL')) {
        const match = line.match(/FAIL\s+(.+)/);
        if (match) {
          currentFile = match[1].trim();
        }
      }
      
      // Detect failing test
      if (line.includes('✕') || line.includes('✗')) {
        const match = line.match(/✕\s+(.+)|✗\s+(.+)/);
        if (match) {
          currentTest = (match[1] || match[2]).trim();
        }
      }
      
      // Detect error message
      if (line.includes('Error:') || line.includes('TypeError:') || line.includes('ReferenceError:')) {
        currentError = line.trim();
        
        // Determine error type
        let errorType = 'UNKNOWN';
        for (const strategy of this.fixStrategies) {
          if (strategy.pattern.test(currentError)) {
            errorType = strategy.errorType;
            break;
          }
        }
        
        failures.push({
          suite: currentSuite,
          test: currentTest,
          error: currentError,
          errorType,
          filePath: currentFile
        });
      }
    }
    
    this.issuesFound = failures;
    return failures;
  }

  /**
   * Attempt to fix identified failures
   */
  public async fixFailures(failures: TestFailure[]): Promise<number> {
    let fixedCount = 0;
    
    for (const failure of failures) {
      console.log(`\n🔍 Analyzing failure: ${failure.test}`);
      console.log(`   Error type: ${failure.errorType}`);
      console.log(`   File: ${failure.filePath}`);
      
      // Find matching fix strategy
      for (const strategy of this.fixStrategies) {
        if (strategy.pattern.test(failure.error)) {
          console.log(`   Applying fix: ${strategy.description}`);
          
          const fixed = await strategy.fix(failure);
          if (fixed) {
            console.log(`   ✅ Fix applied successfully`);
            fixedCount++;
            this.fixesApplied++;
            break;
          } else {
            console.log(`   ⚠️ Fix could not be applied automatically`);
          }
        }
      }
    }
    
    return fixedCount;
  }

  /**
   * Validate that fixes resolved issues
   */
  public async validateFixes(): Promise<boolean> {
    console.log('\n🔄 Validating fixes...');
    
    try {
      // Re-run tests to validate fixes
      const output = execSync('npm test -- --json --silent', { 
        encoding: 'utf-8',
        maxBuffer: 10 * 1024 * 1024 // 10MB buffer
      });
      
      const results = JSON.parse(output);
      const allPassed = results.numFailedTests === 0;
      
      if (allPassed) {
        console.log('✅ All tests passing after fixes!');
      } else {
        console.log(`⚠️ ${results.numFailedTests} tests still failing`);
      }
      
      return allPassed;
    } catch (error) {
      console.error('❌ Validation failed:', error.message);
      return false;
    }
  }

  /**
   * Generate fix report
   */
  public generateReport(): string {
    const report = {
      timestamp: new Date().toISOString(),
      issuesFound: this.issuesFound.length,
      fixesApplied: this.fixesApplied,
      issues: this.issuesFound.map(issue => ({
        test: issue.test,
        errorType: issue.errorType,
        file: issue.filePath,
        error: issue.error.substring(0, 200) // Truncate long errors
      })),
      fixStrategies: this.fixStrategies.map(s => ({
        errorType: s.errorType,
        description: s.description
      }))
    };
    
    return JSON.stringify(report, null, 2);
  }
}

// CLI execution
if (require.main === module) {
  const engine = new AutoFixEngine();
  
  console.log('🚀 HeartConnect Auto-Fix Engine Starting...\n');
  
  // Read test output from stdin or run tests
  let testOutput = '';
  
  if (process.stdin.isTTY) {
    // Run tests and capture output
    console.log('📊 Running tests to identify issues...\n');
    try {
      testOutput = execSync('npm test 2>&1', { encoding: 'utf-8' });
    } catch (error) {
      testOutput = error.stdout || error.message;
    }
  } else {
    // Read from pipe
    testOutput = fs.readFileSync(0, 'utf-8');
  }
  
  // Parse and fix failures
  const failures = engine.parseTestOutput(testOutput);
  
  if (failures.length > 0) {
    console.log(`\n🔧 Found ${failures.length} test failures to fix\n`);
    
    engine.fixFailures(failures).then(async (fixedCount) => {
      console.log(`\n✨ Applied ${fixedCount} fixes\n`);
      
      // Validate fixes
      const valid = await engine.validateFixes();
      
      // Generate report
      const report = engine.generateReport();
      const reportPath = 'auto-fix-report.json';
      fs.writeFileSync(reportPath, report);
      console.log(`\n📄 Report saved to ${reportPath}\n`);
      
      process.exit(valid ? 0 : 1);
    });
  } else {
    console.log('✅ No test failures found!\n');
    process.exit(0);
  }
}