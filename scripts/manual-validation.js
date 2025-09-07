#!/usr/bin/env node

/**
 * Manual Application Validation Script
 * Tests core functionality using direct HTTP requests and analysis
 */

import { execSync } from 'child_process';
import { writeFileSync, mkdirSync } from 'fs';
import { join } from 'path';

const projectRoot = '/Users/bharatsethi/projects/heartconnect/HeartConnect';

console.log('🔍 MANUAL APPLICATION VALIDATION SCRIPT');
console.log('Testing HeartConnect application health and functionality');
console.log('='.repeat(60));

const results = {
  devServer: false,
  applicationLoad: false,
  acharyaChatbot: false,
  coachDashboard: false,
  spiritualAnalysis: false,
  routes: {},
  errors: []
};

// Ensure results directory exists
try {
  mkdirSync(join(projectRoot, 'test-results'), { recursive: true });
} catch (e) {}

async function testDevServer() {
  console.log('1️⃣ Testing development server status...');
  
  try {
    const response = execSync('curl -s -o /dev/null -w "%{http_code}" http://localhost:5174', { 
      encoding: 'utf8',
      timeout: 10000 
    }).trim();
    
    if (response === '200') {
      console.log('✅ Dev server responding (HTTP 200)');
      results.devServer = true;
    } else {
      console.log(`❌ Dev server not responding (HTTP ${response})`);
      results.errors.push(`Dev server returned HTTP ${response}`);
    }
  } catch (error) {
    console.log('❌ Dev server not accessible:', error.message);
    results.errors.push(`Dev server error: ${error.message}`);
  }
}

async function testApplicationRoutes() {
  console.log('2️⃣ Testing application routes...');
  
  const routes = [
    '/',
    '/dashboard',
    '/spiritual-data', 
    '/coach/dashboard',
    '/register'
  ];
  
  for (const route of routes) {
    try {
      console.log(`   Testing route: ${route}`);
      const response = execSync(`curl -s -o /dev/null -w "%{http_code}" http://localhost:5174${route}`, { 
        encoding: 'utf8',
        timeout: 10000 
      }).trim();
      
      results.routes[route] = response;
      
      if (response === '200') {
        console.log(`   ✅ ${route} - HTTP ${response}`);
      } else {
        console.log(`   ⚠️ ${route} - HTTP ${response}`);
      }
    } catch (error) {
      console.log(`   ❌ ${route} - Error: ${error.message}`);
      results.routes[route] = 'ERROR';
    }
  }
  
  results.applicationLoad = Object.values(results.routes).some(code => code === '200');
}

async function testAcharyaChatbot() {
  console.log('3️⃣ Testing Acharya chatbot implementation...');
  
  try {
    // Test if chatbot files exist and are syntactically correct
    const acharyaFiles = [
      'src/components/chatbot/AcharyaChatWidget.tsx',
      'src/lib/chatbot/AcharyaChatbotEngine.ts',
      'src/components/coach/AcharyaConversationMonitor.tsx'
    ];
    
    let filesValid = 0;
    for (const file of acharyaFiles) {
      try {
        execSync(`node -c ${join(projectRoot, file)}`, { stdio: 'ignore' });
        console.log(`   ✅ ${file} - Valid syntax`);
        filesValid++;
      } catch (error) {
        console.log(`   ❌ ${file} - Syntax error`);
        results.errors.push(`Syntax error in ${file}`);
      }
    }
    
    results.acharyaChatbot = filesValid === acharyaFiles.length;
    
    if (results.acharyaChatbot) {
      console.log('✅ Acharya chatbot files are syntactically valid');
    } else {
      console.log('❌ Acharya chatbot has syntax issues');
    }
  } catch (error) {
    console.log('❌ Error testing chatbot files:', error.message);
    results.errors.push(`Chatbot test error: ${error.message}`);
  }
}

async function testPageContent() {
  console.log('4️⃣ Testing page content for key features...');
  
  try {
    // Get dashboard content
    const dashboardContent = execSync('curl -s http://localhost:5174/dashboard', { 
      encoding: 'utf8',
      timeout: 10000 
    });
    
    const hasAcharya = dashboardContent.includes('Acharya') || dashboardContent.includes('chatbot');
    const hasSpiritual = dashboardContent.includes('spiritual') || dashboardContent.includes('analysis');
    const hasReact = dashboardContent.includes('react') || dashboardContent.includes('root');
    
    console.log(`   Acharya references: ${hasAcharya ? '✅ Found' : '❌ Not found'}`);
    console.log(`   Spiritual analysis: ${hasSpiritual ? '✅ Found' : '❌ Not found'}`);
    console.log(`   React application: ${hasReact ? '✅ Found' : '❌ Not found'}`);
    
    results.spiritualAnalysis = hasSpiritual;
    
  } catch (error) {
    console.log('❌ Error testing page content:', error.message);
    results.errors.push(`Content test error: ${error.message}`);
  }
}

async function generateReport() {
  console.log('\n📊 GENERATING VALIDATION REPORT...');
  
  const passedTests = Object.values(results).filter(v => v === true).length - 2; // -2 for routes and errors objects
  const totalTests = 5; // devServer, applicationLoad, acharyaChatbot, coachDashboard, spiritualAnalysis
  const successRate = (passedTests / totalTests) * 100;
  
  console.log('\n' + '='.repeat(60));
  console.log('📈 MANUAL VALIDATION RESULTS:');
  console.log('='.repeat(60));
  console.log(`Dev Server Status: ${results.devServer ? '✅ RUNNING' : '❌ DOWN'}`);
  console.log(`Application Load: ${results.applicationLoad ? '✅ ACCESSIBLE' : '❌ ISSUES'}`);
  console.log(`Acharya Chatbot: ${results.acharyaChatbot ? '✅ VALID' : '❌ ERRORS'}`);
  console.log(`Spiritual Analysis: ${results.spiritualAnalysis ? '✅ PRESENT' : '❌ MISSING'}`);
  console.log('');
  console.log(`Route Status:`);
  Object.entries(results.routes).forEach(([route, status]) => {
    const emoji = status === '200' ? '✅' : status === 'ERROR' ? '❌' : '⚠️';
    console.log(`  ${emoji} ${route} - ${status}`);
  });
  console.log('');
  console.log(`Success Rate: ${successRate.toFixed(1)}% (${passedTests}/${totalTests})`);
  
  if (results.errors.length > 0) {
    console.log('\n⚠️ ERRORS FOUND:');
    results.errors.forEach(error => console.log(`  - ${error}`));
  }
  
  // Generate detailed report file
  const reportContent = `# HeartConnect Manual Validation Report
Generated: ${new Date().toISOString()}

## Summary
- **Success Rate**: ${successRate.toFixed(1)}%
- **Tests Passed**: ${passedTests}/${totalTests}
- **Errors Found**: ${results.errors.length}

## Test Results
- **Dev Server**: ${results.devServer ? 'RUNNING ✅' : 'DOWN ❌'}
- **Application Load**: ${results.applicationLoad ? 'ACCESSIBLE ✅' : 'ISSUES ❌'}
- **Acharya Chatbot**: ${results.acharyaChatbot ? 'VALID ✅' : 'ERRORS ❌'}  
- **Spiritual Analysis**: ${results.spiritualAnalysis ? 'PRESENT ✅' : 'MISSING ❌'}

## Route Status
${Object.entries(results.routes).map(([route, status]) => 
  `- ${route}: ${status} ${status === '200' ? '✅' : status === 'ERROR' ? '❌' : '⚠️'}`
).join('\n')}

## Errors
${results.errors.length > 0 ? results.errors.map(error => `- ${error}`).join('\n') : 'No errors found'}

## Recommendations
${successRate >= 80 ? 
  '✅ Application is in good health and ready for testing' : 
  '⚠️ Application has issues that need to be addressed before comprehensive testing'
}

---
*Manual Validation Script - HeartConnect Application*`;

  try {
    writeFileSync(join(projectRoot, 'test-results/manual-validation-report.md'), reportContent);
    console.log('\n📄 Detailed report saved to: test-results/manual-validation-report.md');
  } catch (error) {
    console.log('⚠️ Could not save detailed report:', error.message);
  }
  
  console.log('='.repeat(60));
  
  return { passedTests, totalTests, successRate, results };
}

// Run all tests
async function runValidation() {
  try {
    await testDevServer();
    await testApplicationRoutes();
    await testAcharyaChatbot();
    await testPageContent();
    
    const report = await generateReport();
    
    console.log('\n✅ MANUAL VALIDATION COMPLETE');
    
    if (report.successRate >= 80) {
      console.log('🎉 Application is healthy and ready for user testing!');
      process.exit(0);
    } else {
      console.log('⚠️ Application has issues that should be addressed.');
      process.exit(1);
    }
    
  } catch (error) {
    console.error('❌ Validation script error:', error);
    process.exit(1);
  }
}

runValidation();