#!/usr/bin/env ts-node

/**
 * HeartConnect Security Audit Runner
 * 
 * Execute comprehensive security testing and generate detailed reports
 */

import { SecurityAuditExecutor, SecurityAuditConfiguration } from './security-audit-executor';

async function runSecurityAudit() {
  console.log('🚀 HeartConnect Comprehensive Security Audit');
  console.log('=' .repeat(50));

  // Configuration for the security audit
  const auditConfig: SecurityAuditConfiguration = {
    supabaseUrl: process.env.VITE_SUPABASE_URL || 'https://your-project.supabase.co',
    supabaseKey: process.env.VITE_SUPABASE_ANON_KEY || 'your-anon-key',
    scope: {
      vulnerabilityScanning: true,
      penetrationTesting: true,
      complianceValidation: true,
      infrastructureTesting: true,
      apiSecurityTesting: true,
      authenticationTesting: true,
      privacyTesting: true
    },
    testingLevel: 'comprehensive',
    outputFormat: 'all'
  };

  try {
    // Initialize the security audit executor
    const auditExecutor = new SecurityAuditExecutor(auditConfig);

    // Execute comprehensive security audit
    const report = await auditExecutor.executeComprehensiveAudit();

    // Display summary results
    console.log('');
    console.log('🎯 AUDIT SUMMARY');
    console.log('=' .repeat(50));
    console.log(`Overall Security Posture: ${report.executiveSummary.overallSecurityPosture.toUpperCase()}`);
    console.log(`Business Risk Level: ${report.riskAssessment.businessRiskLevel.toUpperCase()}`);
    console.log(`Overall Risk Score: ${report.riskAssessment.overallRiskScore}/10`);
    console.log('');
    
    console.log('📊 ISSUES BREAKDOWN');
    console.log(`Critical Issues: ${report.executiveSummary.criticalIssues}`);
    console.log(`High Risk Issues: ${report.executiveSummary.highRiskIssues}`);
    console.log(`Medium Risk Issues: ${report.executiveSummary.mediumRiskIssues}`);
    console.log(`Low Risk Issues: ${report.executiveSummary.lowRiskIssues}`);
    console.log('');

    console.log('📋 COMPLIANCE STATUS');
    console.log(`GDPR: ${report.complianceStatus.gdpr.compliant ? '✅ Compliant' : '❌ Non-Compliant'} (${report.complianceStatus.gdpr.score}%)`);
    console.log(`CCPA: ${report.complianceStatus.ccpa.compliant ? '✅ Compliant' : '❌ Non-Compliant'} (${report.complianceStatus.ccpa.score}%)`);
    console.log(`OWASP: ${report.complianceStatus.owasp.compliant ? '✅ Compliant' : '❌ Non-Compliant'} (${report.complianceStatus.owasp.score}%)`);
    console.log(`ISO 27001: ${report.complianceStatus.iso27001.compliant ? '✅ Compliant' : '❌ Non-Compliant'} (${report.complianceStatus.iso27001.score}%)`);
    console.log('');

    if (report.executiveSummary.urgentActions.length > 0) {
      console.log('🚨 URGENT ACTIONS REQUIRED');
      report.executiveSummary.urgentActions.forEach(action => {
        console.log(`• ${action}`);
      });
      console.log('');
    }

    console.log('💡 TOP RECOMMENDATIONS');
    report.securityRecommendations.slice(0, 5).forEach((rec, index) => {
      console.log(`${index + 1}. [${rec.priority.toUpperCase()}] ${rec.title}`);
    });
    console.log('');

    console.log('📄 REPORTS GENERATED');
    console.log(`JSON Report: security-audit-report-${report.auditMetadata.auditId}.json`);
    console.log(`HTML Report: security-audit-report-${report.auditMetadata.auditId}.html`);
    console.log('');

    console.log('✅ Security audit completed successfully!');
    
    // Return exit code based on security posture
    const exitCode = report.executiveSummary.criticalIssues > 0 ? 2 : 
                    report.executiveSummary.highRiskIssues > 0 ? 1 : 0;
    
    process.exit(exitCode);

  } catch (error) {
    console.error('❌ Security audit failed:', error);
    process.exit(3);
  }
}

// Execute the audit if this file is run directly
if (require.main === module) {
  runSecurityAudit().catch(error => {
    console.error('Fatal error:', error);
    process.exit(3);
  });
}

export { runSecurityAudit };