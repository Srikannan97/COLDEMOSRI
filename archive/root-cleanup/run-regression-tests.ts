#!/usr/bin/env node

/**
 * HeartConnect Regression Test Runner
 * Execute comprehensive test suite with reporting
 */

import RegressionTestSuite from './tests/comprehensive-regression-suite';
import { program } from 'commander';

// CLI configuration
program
  .version('1.0.0')
  .description('HeartConnect Regression Test Suite Runner')
  .option('-c, --category <name>', 'Run specific test category')
  .option('-s, --smoke', 'Run smoke tests only (critical features)')
  .option('-f, --full', 'Run full regression suite (default)')
  .option('-r, --report', 'Generate report only (use existing results)')
  .parse(process.argv);

const options = program.opts();

async function main() {
  const suite = new RegressionTestSuite();
  
  try {
    if (options.smoke) {
      console.log('🚬 Starting Smoke Test Suite...\n');
      await suite.runSmokeTests();
    } else if (options.category) {
      console.log(`📁 Running Category: ${options.category}\n`);
      await suite.runCategory(options.category);
    } else {
      console.log('🧪 Starting Full Regression Suite...\n');
      await suite.runFullRegression();
    }
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  }
}

main();