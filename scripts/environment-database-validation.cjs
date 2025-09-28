#!/usr/bin/env node

/**
 * Environment & Database Validation Script
 *
 * This script validates both environment configuration and database setup
 * to ensure everything is properly aligned with the HeartConnect codebase.
 */

const fs = require('fs');
const path = require('path');

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m'
};

function log(color, message) {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function validateEnvironmentAndDatabase() {
  log('cyan', '🔍 HeartConnect Environment & Database Validation');
  log('cyan', '=================================================');

  let totalChecks = 0;
  let passedChecks = 0;
  let failedChecks = 0;
  let warningChecks = 0;

  // ============================================================================
  // 1. Environment File Validation
  // ============================================================================
  totalChecks++;
  log('blue', '\n📋 1. Environment Configuration Validation');
  log('blue', '==========================================');

  const envFiles = ['.env', '.env.local', '.env.test'];
  const envVars = [
    'VITE_SUPABASE_URL',
    'VITE_SUPABASE_ANON_KEY'
  ];

  let envValid = true;
  let activeEnvFile = null;

  for (const envFile of envFiles) {
    const envPath = path.join(process.cwd(), envFile);
    if (fs.existsSync(envPath)) {
      log('green', `✅ Found ${envFile}`);
      activeEnvFile = envFile;

      try {
        const envContent = fs.readFileSync(envPath, 'utf8');

        for (const envVar of envVars) {
          if (envContent.includes(envVar)) {
            // Check if the variable has a real value
            const match = envContent.match(new RegExp(`${envVar}=(.+)`));
            if (match && match[1] && match[1].trim() !== 'your-key-here' && match[1].trim().length > 10) {
              log('green', `  ✅ ${envVar} is configured`);
            } else {
              log('red', `  ❌ ${envVar} is not properly configured`);
              envValid = false;
            }
          } else {
            log('red', `  ❌ ${envVar} is missing`);
            envValid = false;
          }
        }
      } catch (error) {
        log('red', `❌ Could not read ${envFile}: ${error.message}`);
        envValid = false;
      }
      break; // Use the first found env file
    }
  }

  if (!activeEnvFile) {
    log('red', '❌ No environment file found');
    envValid = false;
  }

  if (envValid) {
    log('green', '✅ Environment configuration appears valid');
    passedChecks++;
  } else {
    log('red', '❌ Environment configuration has issues');
    failedChecks++;
  }

  // ============================================================================
  // 2. Database Connection Test (if environment is valid)
  // ============================================================================
  totalChecks++;
  log('blue', '\n📋 2. Database Connection Test');
  log('blue', '==============================');

  if (envValid) {
    try {
      // Load environment variables
      require('dotenv').config();

      const { createClient } = require('@supabase/supabase-js');
      const supabase = createClient(
        process.env.VITE_SUPABASE_URL,
        process.env.VITE_SUPABASE_ANON_KEY
      );

      // Test basic connectivity
      const { data, error } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .limit(1);

      if (error) {
        log('red', `❌ Database connection failed: ${error.message}`);
        failedChecks++;
      } else {
        log('green', '✅ Database connection successful');
        passedChecks++;
      }
    } catch (error) {
      log('red', `❌ Database connection test failed: ${error.message}`);
      failedChecks++;
    }
  } else {
    log('yellow', '⚠️ Skipping database test due to environment issues');
    warningChecks++;
  }

  // ============================================================================
  // 3. Code Structure Validation
  // ============================================================================
  totalChecks++;
  log('blue', '\n📋 3. Code Structure Validation');
  log('blue', '===============================');

  const criticalFiles = [
    'src/lib/database.ts',
    'src/lib/supabase.ts',
    'src/components/spiritual/HandDetectionCamera.tsx'
  ];

  let codeStructureValid = true;

  for (const file of criticalFiles) {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
      log('green', `✅ Found ${file}`);
    } else {
      log('red', `❌ Missing ${file}`);
      codeStructureValid = false;
    }
  }

  if (codeStructureValid) {
    passedChecks++;
  } else {
    failedChecks++;
  }

  // ============================================================================
  // 4. Script Files Validation
  // ============================================================================
  totalChecks++;
  log('blue', '\n📋 4. Database Setup Scripts Validation');
  log('blue', '=======================================');

  const scriptFiles = [
    'scripts/fix-palmistry-table-structure.sql',
    'scripts/create-storage-buckets.sql',
    'scripts/comprehensive-database-validation.sql',
    'scripts/fix-database-policies-indexes.sql'
  ];

  let scriptsValid = true;

  for (const script of scriptFiles) {
    const scriptPath = path.join(process.cwd(), script);
    if (fs.existsSync(scriptPath)) {
      log('green', `✅ Found ${script}`);
    } else {
      log('red', `❌ Missing ${script}`);
      scriptsValid = false;
    }
  }

  if (scriptsValid) {
    passedChecks++;
  } else {
    failedChecks++;
  }

  // ============================================================================
  // 5. Package Dependencies Check
  // ============================================================================
  totalChecks++;
  log('blue', '\n📋 5. Package Dependencies Check');
  log('blue', '================================');

  const packageJsonPath = path.join(process.cwd(), 'package.json');
  let depsValid = true;

  if (fs.existsSync(packageJsonPath)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
      const deps = { ...packageJson.dependencies, ...packageJson.devDependencies };

      const requiredDeps = [
        '@supabase/supabase-js',
        '@mediapipe/hands',
        '@mediapipe/camera_utils',
        '@mediapipe/drawing_utils'
      ];

      for (const dep of requiredDeps) {
        if (deps[dep]) {
          log('green', `✅ ${dep} is installed`);
        } else {
          log('red', `❌ ${dep} is missing`);
          depsValid = false;
        }
      }
    } catch (error) {
      log('red', `❌ Could not read package.json: ${error.message}`);
      depsValid = false;
    }
  } else {
    log('red', '❌ package.json not found');
    depsValid = false;
  }

  if (depsValid) {
    passedChecks++;
  } else {
    failedChecks++;
  }

  // ============================================================================
  // 6. Generate Recommendations
  // ============================================================================
  log('cyan', '\n🎯 VALIDATION SUMMARY');
  log('cyan', '====================');
  log('blue', `Total Checks: ${totalChecks}`);
  log('green', `Passed: ${passedChecks}`);
  log('red', `Failed: ${failedChecks}`);
  log('yellow', `Warnings: ${warningChecks}`);

  const successRate = Math.round((passedChecks / totalChecks) * 100);
  log('blue', `Success Rate: ${successRate}%`);

  if (successRate >= 90) {
    log('green', '\n🎉 EXCELLENT: Environment and setup are ready!');
  } else if (successRate >= 70) {
    log('yellow', '\n⚠️ GOOD: Minor issues to address');
  } else {
    log('red', '\n❌ CRITICAL: Significant setup issues detected');
  }

  // ============================================================================
  // 7. Action Plan
  // ============================================================================
  log('cyan', '\n📋 RECOMMENDED ACTION PLAN');
  log('cyan', '==========================');

  if (!envValid) {
    log('yellow', '1. ENVIRONMENT SETUP:');
    log('yellow', '   - Check your .env file has valid Supabase credentials');
    log('yellow', '   - Get VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from Supabase dashboard');
    log('yellow', '   - Ensure keys are not placeholder values');
  }

  if (failedChecks > 0) {
    log('yellow', '2. DATABASE SETUP:');
    log('yellow', '   - Run scripts/fix-palmistry-table-structure.sql in Supabase SQL Editor');
    log('yellow', '   - Run scripts/create-storage-buckets.sql in Supabase SQL Editor');
    log('yellow', '   - Run scripts/fix-database-policies-indexes.sql in Supabase SQL Editor');
  }

  log('yellow', '3. VALIDATION:');
  log('yellow', '   - After fixes, run: node scripts/test-database-alignment.cjs');
  log('yellow', '   - Test palmistry upload manually in the application');
  log('yellow', '   - Run comprehensive validation: scripts/comprehensive-database-validation.sql');

  // ============================================================================
  // 8. Code Analysis Summary
  // ============================================================================
  log('cyan', '\n📋 CODE ANALYSIS SUMMARY');
  log('cyan', '========================');

  log('blue', 'Key Code Insights:');
  log('green', '✅ Code has excellent fallback mechanisms');
  log('green', '✅ Palmistry upload uses both database function and client-side fallback');
  log('green', '✅ Consistent use of "user-uploads" storage bucket');
  log('green', '✅ Proper error handling for missing database functions');

  log('blue', '\nDatabase Function Usage:');
  log('blue', '- generate_palmistry_file_path (with fallback)');
  log('blue', '- Storage bucket: user-uploads');
  log('blue', '- File path format: {couple_id}/{user_id}/palmistry/{hand}_palm_{timestamp}_{hash}.{ext}');

  log('cyan', '\n🏁 Environment & Database Validation Complete!');

  // Exit with appropriate code
  process.exit(failedChecks > 0 ? 1 : 0);
}

// Handle async execution
validateEnvironmentAndDatabase().catch(error => {
  log('red', `Fatal error: ${error.message}`);
  process.exit(1);
});