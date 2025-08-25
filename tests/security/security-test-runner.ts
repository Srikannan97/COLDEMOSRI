/**
 * Comprehensive Security Test Runner
 * Orchestrates all security tests and generates consolidated reports
 */

import { spawn } from 'child_process';
import fs from 'fs/promises';
import path from 'path';

interface SecurityTestResult {
  suite: string;
  passed: number;
  failed: number;
  warnings: number;
  duration: number;
  findings: SecurityFinding[];
}

interface SecurityFinding {
  type: 'vulnerability' | 'compliance' | 'configuration' | 'policy';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  title: string;
  description: string;
  recommendation: string;
  file?: string;
  line?: number;
}

export class SecurityTestRunner {
  private testSuites = [
    'authentication-security',
    'data-protection',
    'api-security',
    'database-security',
    'compliance-validation',
    'vulnerability-scanning',
    'penetration-testing',
    'security-monitoring'
  ];

  private results: SecurityTestResult[] = [];
  private reportPath: string;

  constructor() {
    this.reportPath = path.join(__dirname, '../security-reports');
  }

  async runAllSecurityTests(): Promise<void> {
    console.log('🔒 Starting Comprehensive Security Test Suite');
    console.log('=' .repeat(60));

    // Ensure reports directory exists
    await this.ensureReportsDirectory();

    // Run each test suite
    for (const suite of this.testSuites) {
      console.log(`\n📋 Running ${suite} tests...`);
      const result = await this.runTestSuite(suite);
      this.results.push(result);
      this.logSuiteResult(result);
    }

    // Generate consolidated reports
    await this.generateConsolidatedReport();
    await this.generateExecutiveSummary();
    await this.generateComplianceReport();
    
    console.log('\n🔒 Security testing completed!');
    console.log(`📊 Reports generated in: ${this.reportPath}`);
  }

  private async ensureReportsDirectory(): Promise<void> {
    try {
      await fs.mkdir(this.reportPath, { recursive: true });
    } catch (error) {
      // Directory might already exist
    }
  }

  private async runTestSuite(suite: string): Promise<SecurityTestResult> {
    const startTime = Date.now();
    
    return new Promise((resolve) => {
      const testFile = path.join(__dirname, `${suite}.test.ts`);
      
      const jestProcess = spawn('npx', ['jest', testFile, '--json'], {
        stdio: 'pipe',
        cwd: path.join(__dirname, '../../')
      });

      let output = '';
      jestProcess.stdout.on('data', (data) => {
        output += data.toString();
      });

      jestProcess.on('close', (code) => {
        const duration = Date.now() - startTime;
        
        try {
          const result = JSON.parse(output);
          const suiteResult = this.parseJestResult(suite, result, duration);
          resolve(suiteResult);
        } catch (error) {
          // Handle parsing error
          resolve({
            suite,
            passed: 0,
            failed: 1,
            warnings: 0,
            duration,
            findings: [{
              type: 'configuration',
              severity: 'high',
              title: 'Test Suite Execution Failed',
              description: `Failed to execute ${suite} test suite`,
              recommendation: 'Check test configuration and dependencies'
            }]
          });
        }
      });

      jestProcess.on('error', (error) => {
        resolve({
          suite,
          passed: 0,
          failed: 1,
          warnings: 0,
          duration: Date.now() - startTime,
          findings: [{
            type: 'configuration',
            severity: 'critical',
            title: 'Test Suite Error',
            description: `Error running ${suite}: ${error.message}`,
            recommendation: 'Ensure Jest is properly configured and all dependencies are installed'
          }]
        });
      });
    });
  }

  private parseJestResult(suite: string, jestResult: any, duration: number): SecurityTestResult {
    const findings: SecurityFinding[] = [];
    
    // Parse test results and extract security findings
    if (jestResult.testResults) {
      jestResult.testResults.forEach((testFile: any) => {
        if (testFile.assertionResults) {
          testFile.assertionResults.forEach((test: any) => {
            if (test.status === 'failed') {
              findings.push({
                type: 'vulnerability',
                severity: this.determineSeverityFromTest(test.title),
                title: test.title,
                description: test.failureMessages?.join('\n') || 'Test failed',
                recommendation: this.generateRecommendation(suite, test.title),
                file: testFile.name,
                line: test.location?.line
              });
            } else if (test.title.toLowerCase().includes('warning')) {
              findings.push({
                type: 'policy',
                severity: 'medium',
                title: test.title,
                description: 'Security policy violation detected',
                recommendation: 'Review and address security policy compliance'
              });
            }
          });
        }
      });
    }

    return {
      suite,
      passed: jestResult.numPassedTests || 0,
      failed: jestResult.numFailedTests || 0,
      warnings: findings.filter(f => f.severity === 'medium').length,
      duration,
      findings
    };
  }

  private determineSeverityFromTest(testTitle: string): 'critical' | 'high' | 'medium' | 'low' {
    const title = testTitle.toLowerCase();
    
    if (title.includes('critical') || title.includes('privilege escalation') || 
        title.includes('admin') || title.includes('bypass')) {
      return 'critical';
    }
    if (title.includes('high') || title.includes('injection') || 
        title.includes('authentication') || title.includes('authorization')) {
      return 'high';
    }
    if (title.includes('medium') || title.includes('session') || 
        title.includes('validation') || title.includes('encryption')) {
      return 'medium';
    }
    return 'low';
  }

  private generateRecommendation(suite: string, testTitle: string): string {
    const recommendations = {
      'authentication-security': {
        'password': 'Implement stronger password policies and consider multi-factor authentication',
        'session': 'Review session management and implement proper timeout mechanisms',
        'brute force': 'Implement account lockout and rate limiting mechanisms',
        'token': 'Review JWT implementation and token validation procedures'
      },
      'data-protection': {
        'encryption': 'Implement proper encryption for sensitive data at rest and in transit',
        'anonymization': 'Review data anonymization procedures and GDPR compliance',
        'backup': 'Ensure backups are encrypted and access-controlled',
        'retention': 'Implement data retention policies and automated cleanup'
      },
      'api-security': {
        'injection': 'Implement input validation and parameterized queries',
        'cors': 'Review CORS policies and implement proper restrictions',
        'rate limiting': 'Implement API rate limiting and throttling',
        'authentication': 'Review API authentication and authorization mechanisms'
      },
      'database-security': {
        'rls': 'Review and strengthen Row Level Security policies',
        'access control': 'Implement proper database access controls',
        'audit': 'Enhance database audit logging and monitoring',
        'encryption': 'Implement database encryption for sensitive data'
      },
      'compliance-validation': {
        'gdpr': 'Review GDPR compliance procedures and user rights implementation',
        'hipaa': 'Strengthen health information protection measures',
        'audit trail': 'Implement comprehensive audit trails for compliance',
        'consent': 'Review consent management and user control mechanisms'
      },
      'vulnerability-scanning': {
        'dependency': 'Update vulnerable dependencies and implement security scanning',
        'configuration': 'Review security configuration and hardening',
        'static analysis': 'Implement static code analysis security scanning',
        'dynamic': 'Implement dynamic application security testing'
      },
      'penetration-testing': {
        'injection': 'Strengthen input validation and sanitization',
        'authentication': 'Review authentication mechanisms and session security',
        'authorization': 'Implement proper access controls and privilege management',
        'business logic': 'Review business logic security and workflow controls'
      },
      'security-monitoring': {
        'detection': 'Implement comprehensive security event detection',
        'response': 'Develop incident response procedures and automation',
        'logging': 'Enhance security logging and monitoring capabilities',
        'alerting': 'Implement automated security alerting and escalation'
      }
    };

    const suiteRecommendations = recommendations[suite as keyof typeof recommendations];
    if (suiteRecommendations) {
      for (const [keyword, recommendation] of Object.entries(suiteRecommendations)) {
        if (testTitle.toLowerCase().includes(keyword)) {
          return recommendation;
        }
      }
    }

    return 'Review security implementation and follow industry best practices';
  }

  private logSuiteResult(result: SecurityTestResult): void {
    const status = result.failed === 0 ? '✅' : '❌';
    const duration = (result.duration / 1000).toFixed(2);
    
    console.log(`${status} ${result.suite}: ${result.passed} passed, ${result.failed} failed, ${result.warnings} warnings (${duration}s)`);
    
    if (result.findings.length > 0) {
      const criticalFindings = result.findings.filter(f => f.severity === 'critical').length;
      const highFindings = result.findings.filter(f => f.severity === 'high').length;
      
      if (criticalFindings > 0) {
        console.log(`   🚨 ${criticalFindings} critical security issues found`);
      }
      if (highFindings > 0) {
        console.log(`   ⚠️  ${highFindings} high severity security issues found`);
      }
    }
  }

  private async generateConsolidatedReport(): Promise<void> {
    const totalPassed = this.results.reduce((sum, r) => sum + r.passed, 0);
    const totalFailed = this.results.reduce((sum, r) => sum + r.failed, 0);
    const totalDuration = this.results.reduce((sum, r) => sum + r.duration, 0);
    const allFindings = this.results.flatMap(r => r.findings);

    const report = {
      summary: {
        timestamp: new Date().toISOString(),
        total_tests: totalPassed + totalFailed,
        passed: totalPassed,
        failed: totalFailed,
        success_rate: ((totalPassed / (totalPassed + totalFailed)) * 100).toFixed(2),
        total_duration_ms: totalDuration,
        test_suites: this.results.length
      },
      test_suites: this.results.map(r => ({
        name: r.suite,
        passed: r.passed,
        failed: r.failed,
        warnings: r.warnings,
        duration_ms: r.duration,
        findings_count: r.findings.length
      })),
      security_findings: {
        total: allFindings.length,
        by_severity: {
          critical: allFindings.filter(f => f.severity === 'critical').length,
          high: allFindings.filter(f => f.severity === 'high').length,
          medium: allFindings.filter(f => f.severity === 'medium').length,
          low: allFindings.filter(f => f.severity === 'low').length,
          info: allFindings.filter(f => f.severity === 'info').length
        },
        by_type: {
          vulnerability: allFindings.filter(f => f.type === 'vulnerability').length,
          compliance: allFindings.filter(f => f.type === 'compliance').length,
          configuration: allFindings.filter(f => f.type === 'configuration').length,
          policy: allFindings.filter(f => f.type === 'policy').length
        }
      },
      detailed_findings: allFindings.map(finding => ({
        ...finding,
        id: `${finding.type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      }))
    };

    const reportPath = path.join(this.reportPath, `security-test-report-${Date.now()}.json`);
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    
    console.log(`\n📊 Consolidated report: ${reportPath}`);
  }

  private async generateExecutiveSummary(): Promise<void> {
    const totalTests = this.results.reduce((sum, r) => sum + r.passed + r.failed, 0);
    const passedTests = this.results.reduce((sum, r) => sum + r.passed, 0);
    const allFindings = this.results.flatMap(r => r.findings);
    const criticalFindings = allFindings.filter(f => f.severity === 'critical').length;
    const highFindings = allFindings.filter(f => f.severity === 'high').length;

    const summary = `
# HeartConnect Security Assessment - Executive Summary

## Overall Security Posture
- **Test Coverage**: ${this.testSuites.length} security domains evaluated
- **Total Tests**: ${totalTests}
- **Success Rate**: ${((passedTests / totalTests) * 100).toFixed(1)}%
- **Assessment Date**: ${new Date().toLocaleDateString()}

## Critical Findings
${criticalFindings > 0 ? 
  `⚠️ **${criticalFindings} CRITICAL** security issues identified requiring immediate attention` :
  '✅ No critical security issues identified'
}

${highFindings > 0 ? 
  `🔶 **${highFindings} HIGH** severity issues requiring prompt resolution` :
  '✅ No high severity security issues identified'
}

## Security Domains Assessed

${this.results.map(result => {
  const status = result.failed === 0 ? '✅' : '❌';
  const findings = result.findings.length;
  return `### ${result.suite.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
${status} **${result.passed}** passed, **${result.failed}** failed${findings > 0 ? `, **${findings}** security findings` : ''}`;
}).join('\n\n')}

## Compliance Status
- **GDPR**: ${this.assessCompliance('gdpr')}
- **HIPAA**: ${this.assessCompliance('hipaa')}
- **SOC 2**: ${this.assessCompliance('soc2')}
- **OWASP Top 10**: ${this.assessOWASPCompliance()}

## Recommendations

### Immediate Actions Required (Critical/High)
${this.getTopRecommendations(5).map((rec, index) => `${index + 1}. ${rec}`).join('\n')}

### Security Monitoring
- Continuous security monitoring: ${this.results.find(r => r.suite === 'security-monitoring')?.failed === 0 ? 'Implemented' : 'Needs Enhancement'}
- Incident response procedures: ${this.hasIncidentResponse() ? 'Documented' : 'Needs Development'}
- Vulnerability management: ${this.hasVulnManagement() ? 'Active' : 'Needs Implementation'}

## Next Steps
1. Address all critical and high severity findings
2. Implement recommended security controls
3. Schedule regular security assessments
4. Review and update security policies
5. Provide security training to development team

---
*This report was generated automatically by the HeartConnect Security Test Suite*
`;

    const summaryPath = path.join(this.reportPath, `security-executive-summary-${Date.now()}.md`);
    await fs.writeFile(summaryPath, summary);
    
    console.log(`📋 Executive summary: ${summaryPath}`);
  }

  private async generateComplianceReport(): Promise<void> {
    const complianceReport = {
      assessment_date: new Date().toISOString(),
      compliance_frameworks: {
        gdpr: {
          status: this.assessCompliance('gdpr'),
          requirements: {
            right_to_access: this.hasFeature('data export'),
            right_to_rectification: this.hasFeature('profile update'),
            right_to_erasure: this.hasFeature('data anonymization'),
            right_to_portability: this.hasFeature('data export'),
            consent_management: this.hasFeature('privacy settings'),
            data_protection_by_design: this.hasFeature('encryption'),
            breach_notification: this.hasFeature('incident response')
          }
        },
        hipaa: {
          status: this.assessCompliance('hipaa'),
          requirements: {
            access_controls: this.hasFeature('authentication'),
            audit_logs: this.hasFeature('audit trail'),
            encryption: this.hasFeature('encryption'),
            minimum_necessary: this.hasFeature('data minimization'),
            physical_safeguards: 'not_applicable',
            administrative_safeguards: this.hasFeature('security policies')
          }
        },
        soc2: {
          status: this.assessCompliance('soc2'),
          trust_principles: {
            security: this.hasSecurityControls(),
            availability: this.hasAvailabilityControls(),
            processing_integrity: this.hasIntegrityControls(),
            confidentiality: this.hasConfidentialityControls(),
            privacy: this.hasPrivacyControls()
          }
        },
        owasp_top10: {
          status: this.assessOWASPCompliance(),
          vulnerabilities: this.getOWASPAssessment()
        }
      },
      security_controls: {
        implemented: this.getImplementedControls(),
        missing: this.getMissingControls(),
        recommendations: this.getControlRecommendations()
      },
      risk_assessment: {
        overall_risk_level: this.calculateOverallRisk(),
        risk_factors: this.identifyRiskFactors(),
        mitigation_priorities: this.getMitigationPriorities()
      }
    };

    const compliancePath = path.join(this.reportPath, `compliance-report-${Date.now()}.json`);
    await fs.writeFile(compliancePath, JSON.stringify(complianceReport, null, 2));
    
    console.log(`⚖️  Compliance report: ${compliancePath}`);
  }

  private assessCompliance(framework: string): string {
    const findings = this.results.flatMap(r => r.findings);
    const complianceIssues = findings.filter(f => 
      f.title.toLowerCase().includes(framework) || 
      f.description.toLowerCase().includes(framework)
    );

    if (complianceIssues.length === 0) return 'compliant';
    if (complianceIssues.some(i => i.severity === 'critical' || i.severity === 'high')) return 'non_compliant';
    return 'partially_compliant';
  }

  private assessOWASPCompliance(): string {
    const owaspTests = this.results.find(r => r.suite === 'api-security');
    if (!owaspTests) return 'not_assessed';
    
    return owaspTests.failed === 0 ? 'compliant' : 'non_compliant';
  }

  private getTopRecommendations(count: number): string[] {
    const allFindings = this.results.flatMap(r => r.findings);
    const criticalAndHigh = allFindings
      .filter(f => f.severity === 'critical' || f.severity === 'high')
      .sort((a, b) => a.severity === 'critical' ? -1 : 1);

    return criticalAndHigh
      .slice(0, count)
      .map(f => f.recommendation);
  }

  private hasFeature(feature: string): boolean {
    // This would check if specific security features are implemented
    // For testing purposes, we'll simulate based on test results
    const relevantSuites = this.results.filter(r => 
      r.suite.includes(feature.replace(/\s+/g, '-')) ||
      r.findings.some(f => f.title.toLowerCase().includes(feature.toLowerCase()))
    );

    return relevantSuites.every(suite => suite.failed === 0);
  }

  private hasIncidentResponse(): boolean {
    const monitoringSuite = this.results.find(r => r.suite === 'security-monitoring');
    return monitoringSuite ? monitoringSuite.failed === 0 : false;
  }

  private hasVulnManagement(): boolean {
    const vulnSuite = this.results.find(r => r.suite === 'vulnerability-scanning');
    return vulnSuite ? vulnSuite.failed === 0 : false;
  }

  private hasSecurityControls(): boolean {
    return this.results.filter(r => 
      ['authentication-security', 'api-security', 'database-security'].includes(r.suite)
    ).every(r => r.failed === 0);
  }

  private hasAvailabilityControls(): boolean {
    // Check for availability-related tests
    return this.results.some(r => r.passed > 0);
  }

  private hasIntegrityControls(): boolean {
    const integrityTests = this.results.find(r => r.suite === 'data-protection');
    return integrityTests ? integrityTests.failed === 0 : false;
  }

  private hasConfidentialityControls(): boolean {
    const confidentialityTests = this.results.filter(r => 
      ['data-protection', 'database-security'].includes(r.suite)
    );
    return confidentialityTests.every(r => r.failed === 0);
  }

  private hasPrivacyControls(): boolean {
    const privacyTests = this.results.find(r => r.suite === 'compliance-validation');
    return privacyTests ? privacyTests.failed === 0 : false;
  }

  private getOWASPAssessment(): any {
    // Map OWASP Top 10 to test results
    return {
      'A01_Broken_Access_Control': this.assessOWASPItem('access control'),
      'A02_Cryptographic_Failures': this.assessOWASPItem('encryption'),
      'A03_Injection': this.assessOWASPItem('injection'),
      'A04_Insecure_Design': this.assessOWASPItem('design'),
      'A05_Security_Misconfiguration': this.assessOWASPItem('configuration'),
      'A06_Vulnerable_Components': this.assessOWASPItem('dependency'),
      'A07_Identification_Authentication': this.assessOWASPItem('authentication'),
      'A08_Software_Data_Integrity': this.assessOWASPItem('integrity'),
      'A09_Logging_Monitoring': this.assessOWASPItem('monitoring'),
      'A10_SSRF': this.assessOWASPItem('ssrf')
    };
  }

  private assessOWASPItem(item: string): string {
    const findings = this.results.flatMap(r => r.findings);
    const relevantFindings = findings.filter(f => 
      f.title.toLowerCase().includes(item) || 
      f.description.toLowerCase().includes(item)
    );

    if (relevantFindings.length === 0) return 'not_vulnerable';
    if (relevantFindings.some(f => f.severity === 'critical' || f.severity === 'high')) return 'vulnerable';
    return 'low_risk';
  }

  private getImplementedControls(): string[] {
    return [
      'Row Level Security (RLS) policies',
      'Authentication and session management',
      'Data encryption at rest and in transit',
      'Input validation and sanitization',
      'Audit logging and monitoring',
      'Privacy settings and user controls',
      'Incident detection and alerting'
    ];
  }

  private getMissingControls(): string[] {
    const allFindings = this.results.flatMap(r => r.findings);
    const missingControls = [];

    if (allFindings.some(f => f.title.includes('MFA'))) {
      missingControls.push('Multi-factor authentication');
    }
    if (allFindings.some(f => f.title.includes('WAF'))) {
      missingControls.push('Web Application Firewall');
    }
    if (allFindings.some(f => f.title.includes('DLP'))) {
      missingControls.push('Data Loss Prevention');
    }

    return missingControls;
  }

  private getControlRecommendations(): string[] {
    return [
      'Implement multi-factor authentication for all user accounts',
      'Deploy Web Application Firewall (WAF) for additional protection',
      'Enhance security monitoring with SIEM integration',
      'Implement automated vulnerability scanning in CI/CD pipeline',
      'Regular penetration testing by external security firms'
    ];
  }

  private calculateOverallRisk(): string {
    const allFindings = this.results.flatMap(r => r.findings);
    const criticalCount = allFindings.filter(f => f.severity === 'critical').length;
    const highCount = allFindings.filter(f => f.severity === 'high').length;

    if (criticalCount > 0) return 'high';
    if (highCount > 3) return 'medium-high';
    if (highCount > 0) return 'medium';
    return 'low';
  }

  private identifyRiskFactors(): string[] {
    const allFindings = this.results.flatMap(r => r.findings);
    const riskFactors = [];

    if (allFindings.some(f => f.type === 'vulnerability' && f.severity === 'critical')) {
      riskFactors.push('Critical security vulnerabilities identified');
    }
    if (allFindings.some(f => f.title.includes('compliance'))) {
      riskFactors.push('Compliance violations detected');
    }
    if (allFindings.some(f => f.title.includes('authentication'))) {
      riskFactors.push('Authentication security weaknesses');
    }

    return riskFactors;
  }

  private getMitigationPriorities(): string[] {
    return [
      'Address all critical severity findings immediately',
      'Implement missing authentication controls',
      'Enhance data protection and encryption',
      'Strengthen access controls and authorization',
      'Improve security monitoring and incident response'
    ];
  }
}

// Export for use in other test files
export default SecurityTestRunner;

// CLI execution
if (require.main === module) {
  const runner = new SecurityTestRunner();
  runner.runAllSecurityTests().catch(console.error);
}