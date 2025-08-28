/**
 * HeartConnect Security Audit Executor
 * 
 * Orchestrates comprehensive security testing including vulnerability scanning,
 * penetration testing, compliance validation, and security report generation.
 */

import { VulnerabilityScanner } from './vulnerability-scanner';
import { PenetrationTester } from './penetration-tester';

export interface SecurityAuditConfiguration {
  supabaseUrl: string;
  supabaseKey: string;
  scope: {
    vulnerabilityScanning: boolean;
    penetrationTesting: boolean;
    complianceValidation: boolean;
    infrastructureTesting: boolean;
    apiSecurityTesting: boolean;
    authenticationTesting: boolean;
    privacyTesting: boolean;
  };
  testingLevel: 'basic' | 'standard' | 'comprehensive' | 'enterprise';
  outputFormat: 'json' | 'html' | 'pdf' | 'all';
}

export interface ComprehensiveSecurityReport {
  executiveSummary: ExecutiveSummary;
  vulnerabilityAssessment: any;
  penetrationTestResults: any;
  complianceStatus: ComplianceStatus;
  riskAssessment: RiskAssessment;
  securityRecommendations: SecurityRecommendation[];
  remediationPlan: RemediationPlan;
  auditMetadata: AuditMetadata;
}

export interface ExecutiveSummary {
  overallSecurityPosture: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  criticalIssues: number;
  highRiskIssues: number;
  mediumRiskIssues: number;
  lowRiskIssues: number;
  complianceScore: number;
  keyFindings: string[];
  businessImpact: string;
  urgentActions: string[];
}

export interface ComplianceStatus {
  gdpr: {
    compliant: boolean;
    score: number;
    gaps: string[];
  };
  ccpa: {
    compliant: boolean;
    score: number;
    gaps: string[];
  };
  owasp: {
    compliant: boolean;
    score: number;
    gaps: string[];
  };
  iso27001: {
    compliant: boolean;
    score: number;
    gaps: string[];
  };
}

export interface RiskAssessment {
  overallRiskScore: number;
  businessRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  technicalRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  complianceRiskLevel: 'low' | 'medium' | 'high' | 'critical';
  riskFactors: RiskFactor[];
  mitigationStrategies: string[];
}

export interface RiskFactor {
  category: string;
  description: string;
  likelihood: 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
  impact: 'very-low' | 'low' | 'medium' | 'high' | 'very-high';
  riskScore: number;
  mitigation: string;
}

export interface SecurityRecommendation {
  id: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  title: string;
  description: string;
  implementation: {
    effort: 'low' | 'medium' | 'high';
    cost: 'low' | 'medium' | 'high';
    timeframe: string;
    resources: string[];
  };
  businessJustification: string;
  technicalDetails: string;
}

export interface RemediationPlan {
  phaseOne: {
    title: 'Immediate Actions (0-30 days)';
    items: SecurityRecommendation[];
    estimatedCost: string;
    resources: string[];
  };
  phaseTwo: {
    title: 'Short-term Improvements (1-3 months)';
    items: SecurityRecommendation[];
    estimatedCost: string;
    resources: string[];
  };
  phaseThree: {
    title: 'Long-term Enhancements (3-12 months)';
    items: SecurityRecommendation[];
    estimatedCost: string;
    resources: string[];
  };
}

export interface AuditMetadata {
  auditId: string;
  executionDate: string;
  auditor: string;
  version: string;
  duration: number;
  toolsUsed: string[];
  testingMethodology: string;
  scopeDescription: string;
}

export class SecurityAuditExecutor {
  private config: SecurityAuditConfiguration;
  private vulnerabilityScanner: VulnerabilityScanner;
  private penetrationTester: PenetrationTester;

  constructor(config: SecurityAuditConfiguration) {
    this.config = config;
    this.vulnerabilityScanner = new VulnerabilityScanner(config.supabaseUrl, config.supabaseKey);
    this.penetrationTester = new PenetrationTester(config.supabaseUrl, config.supabaseKey);
  }

  /**
   * Execute comprehensive security audit
   */
  async executeComprehensiveAudit(): Promise<ComprehensiveSecurityReport> {
    const startTime = Date.now();
    const auditId = `comprehensive_audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    console.log('🔐 Starting Comprehensive Security Audit for HeartConnect');
    console.log(`📋 Audit ID: ${auditId}`);
    console.log(`🎯 Testing Level: ${this.config.testingLevel}`);
    console.log('=' .repeat(60));

    try {
      // Execute security tests in parallel
      const [vulnerabilityResults, penetrationResults] = await Promise.all([
        this.config.scope.vulnerabilityScanning 
          ? this.vulnerabilityScanner.executeComprehensiveAudit()
          : null,
        this.config.scope.penetrationTesting 
          ? this.penetrationTester.executePenetrationTest()
          : null
      ]);

      // Generate compliance assessment
      const complianceStatus = await this.assessCompliance(vulnerabilityResults, penetrationResults);

      // Perform risk assessment
      const riskAssessment = this.performRiskAssessment(vulnerabilityResults, penetrationResults);

      // Generate security recommendations
      const securityRecommendations = this.generateSecurityRecommendations(
        vulnerabilityResults, 
        penetrationResults, 
        complianceStatus
      );

      // Create remediation plan
      const remediationPlan = this.createRemediationPlan(securityRecommendations);

      // Generate executive summary
      const executiveSummary = this.generateExecutiveSummary(
        vulnerabilityResults,
        penetrationResults,
        complianceStatus,
        riskAssessment
      );

      const endTime = Date.now();
      const duration = endTime - startTime;

      const auditMetadata: AuditMetadata = {
        auditId,
        executionDate: new Date().toISOString(),
        auditor: 'HeartConnect Security Team',
        version: '1.0.0',
        duration,
        toolsUsed: ['Custom Vulnerability Scanner', 'Penetration Testing Framework', 'Compliance Validator'],
        testingMethodology: 'OWASP Testing Guide v4.2, NIST Cybersecurity Framework, PTES',
        scopeDescription: Object.entries(this.config.scope)
          .filter(([_, enabled]) => enabled)
          .map(([scope, _]) => scope)
          .join(', ')
      };

      const report: ComprehensiveSecurityReport = {
        executiveSum mary: executiveSummary,
        vulnerabilityAssessment: vulnerabilityResults,
        penetrationTestResults: penetrationResults,
        complianceStatus,
        riskAssessment,
        securityRecommendations,
        remediationPlan,
        auditMetadata
      };

      // Output report in requested formats
      await this.outputReport(report);

      console.log('✅ Comprehensive Security Audit Completed');
      console.log(`⏱️  Total Duration: ${Math.round(duration / 1000)} seconds`);
      console.log(`📊 Overall Risk Level: ${riskAssessment.businessRiskLevel.toUpperCase()}`);
      
      return report;

    } catch (error) {
      console.error('❌ Security audit failed:', error);
      throw new Error(`Security audit execution failed: ${error.message}`);
    }
  }

  /**
   * Assess compliance with various frameworks
   */
  private async assessCompliance(vulnResults: any, penResults: any): Promise<ComplianceStatus> {
    console.log('📋 Assessing Compliance with Security Frameworks...');

    // GDPR Compliance Assessment
    const gdprAssessment = this.assessGDPRCompliance(vulnResults);
    
    // CCPA Compliance Assessment
    const ccpaAssessment = this.assessCCPACompliance(vulnResults);
    
    // OWASP Top 10 Compliance Assessment
    const owaspAssessment = this.assessOWASPCompliance(vulnResults, penResults);
    
    // ISO 27001 Compliance Assessment
    const iso27001Assessment = this.assessISO27001Compliance(vulnResults, penResults);

    return {
      gdpr: gdprAssessment,
      ccpa: ccpaAssessment,
      owasp: owaspAssessment,
      iso27001: iso27001Assessment
    };
  }

  /**
   * Perform comprehensive risk assessment
   */
  private performRiskAssessment(vulnResults: any, penResults: any): RiskAssessment {
    console.log('⚠️  Performing Risk Assessment...');

    const riskFactors: RiskFactor[] = [];
    
    // Technical risks from vulnerability assessment
    if (vulnResults) {
      vulnResults.vulnerabilities?.forEach((vuln: any) => {
        riskFactors.push({
          category: 'Technical',
          description: vuln.title,
          likelihood: this.mapSeverityToLikelihood(vuln.severity),
          impact: this.mapSeverityToImpact(vuln.severity),
          riskScore: this.calculateRiskScore(vuln.severity),
          mitigation: vuln.remediation?.[0] || 'Address vulnerability according to security best practices'
        });
      });
    }

    // Business risks from penetration testing
    if (penResults) {
      penResults.scenarios?.filter((s: any) => s.actualOutcome === 'success').forEach((scenario: any) => {
        riskFactors.push({
          category: 'Business Logic',
          description: scenario.description,
          likelihood: scenario.exploitability === 'easy' ? 'high' : scenario.exploitability === 'medium' ? 'medium' : 'low',
          impact: scenario.impact === 'high' ? 'high' : scenario.impact === 'medium' ? 'medium' : 'low',
          riskScore: this.calculateScenarioRiskScore(scenario),
          mitigation: 'Implement security controls to prevent exploitation'
        });
      });
    }

    // Calculate overall risk scores
    const technicalRisks = riskFactors.filter(rf => rf.category === 'Technical');
    const businessRisks = riskFactors.filter(rf => rf.category === 'Business Logic');
    const complianceRisks = riskFactors.filter(rf => rf.category === 'Compliance');

    const overallRiskScore = this.calculateOverallRiskScore(riskFactors);
    
    return {
      overallRiskScore,
      businessRiskLevel: this.mapScoreToRiskLevel(overallRiskScore),
      technicalRiskLevel: this.mapScoreToRiskLevel(
        technicalRisks.reduce((sum, rf) => sum + rf.riskScore, 0) / Math.max(technicalRisks.length, 1)
      ),
      complianceRiskLevel: this.mapScoreToRiskLevel(
        complianceRisks.reduce((sum, rf) => sum + rf.riskScore, 0) / Math.max(complianceRisks.length, 1)
      ),
      riskFactors,
      mitigationStrategies: this.generateMitigationStrategies(riskFactors)
    };
  }

  /**
   * Generate security recommendations
   */
  private generateSecurityRecommendations(
    vulnResults: any, 
    penResults: any, 
    complianceStatus: ComplianceStatus
  ): SecurityRecommendation[] {
    console.log('💡 Generating Security Recommendations...');

    const recommendations: SecurityRecommendation[] = [];

    // Critical vulnerability-based recommendations
    if (vulnResults?.vulnerabilities) {
      const criticalVulns = vulnResults.vulnerabilities.filter((v: any) => v.severity === 'critical');
      if (criticalVulns.length > 0) {
        recommendations.push({
          id: 'critical_vuln_remediation',
          priority: 'critical',
          category: 'Vulnerability Management',
          title: 'Address Critical Security Vulnerabilities',
          description: `${criticalVulns.length} critical vulnerabilities require immediate attention`,
          implementation: {
            effort: 'high',
            cost: 'medium',
            timeframe: '0-7 days',
            resources: ['Security Team', 'Development Team', 'DevOps Team']
          },
          businessJustification: 'Critical vulnerabilities pose immediate risk of data breach and system compromise',
          technicalDetails: criticalVulns.map((v: any) => v.title).join(', ')
        });
      }
    }

    // Penetration testing-based recommendations
    if (penResults?.scenarios) {
      const successfulExploits = penResults.scenarios.filter((s: any) => s.actualOutcome === 'success');
      if (successfulExploits.length > 0) {
        recommendations.push({
          id: 'exploit_prevention',
          priority: 'high',
          category: 'Penetration Testing',
          title: 'Prevent Successful Exploitation Scenarios',
          description: `${successfulExploits.length} exploitation scenarios were successful and need remediation`,
          implementation: {
            effort: 'high',
            cost: 'medium',
            timeframe: '1-4 weeks',
            resources: ['Security Team', 'Development Team']
          },
          businessJustification: 'Successful exploits indicate real-world attack vectors that could be used by malicious actors',
          technicalDetails: successfulExploits.map((s: any) => s.name).join(', ')
        });
      }
    }

    // Compliance-based recommendations
    if (!complianceStatus.gdpr.compliant) {
      recommendations.push({
        id: 'gdpr_compliance',
        priority: 'high',
        category: 'Compliance',
        title: 'Achieve GDPR Compliance',
        description: 'Address GDPR compliance gaps to meet regulatory requirements',
        implementation: {
          effort: 'high',
          cost: 'high',
          timeframe: '2-6 months',
          resources: ['Legal Team', 'Privacy Officer', 'Development Team', 'Security Team']
        },
        businessJustification: 'GDPR non-compliance can result in fines up to 4% of annual revenue',
        technicalDetails: complianceStatus.gdpr.gaps.join(', ')
      });
    }

    // Security architecture recommendations
    recommendations.push({
      id: 'security_architecture',
      priority: 'medium',
      category: 'Architecture',
      title: 'Enhance Security Architecture',
      description: 'Implement comprehensive security architecture improvements',
      implementation: {
        effort: 'high',
        cost: 'high',
        timeframe: '3-12 months',
        resources: ['Security Architect', 'Development Team', 'Infrastructure Team']
      },
      businessJustification: 'Strong security architecture provides defense-in-depth protection against evolving threats',
      technicalDetails: 'Implement WAF, enhanced monitoring, zero-trust architecture, and security automation'
    });

    // Monitoring and incident response
    recommendations.push({
      id: 'monitoring_ir',
      priority: 'medium',
      category: 'Operations',
      title: 'Enhance Security Monitoring and Incident Response',
      description: 'Implement comprehensive security monitoring and incident response capabilities',
      implementation: {
        effort: 'medium',
        cost: 'medium',
        timeframe: '1-3 months',
        resources: ['Security Team', 'DevOps Team', 'SRE Team']
      },
      businessJustification: 'Rapid detection and response minimize the impact of security incidents',
      technicalDetails: 'Deploy SIEM, implement security alerting, create incident response procedures'
    });

    return recommendations;
  }

  /**
   * Create remediation plan
   */
  private createRemediationPlan(recommendations: SecurityRecommendation[]): RemediationPlan {
    console.log('📅 Creating Remediation Plan...');

    const criticalAndHigh = recommendations.filter(r => r.priority === 'critical' || r.priority === 'high');
    const medium = recommendations.filter(r => r.priority === 'medium');
    const low = recommendations.filter(r => r.priority === 'low');

    return {
      phaseOne: {
        title: 'Immediate Actions (0-30 days)',
        items: criticalAndHigh.filter(r => r.implementation.timeframe.includes('days') || r.implementation.timeframe.includes('week')),
        estimatedCost: '$50,000 - $100,000',
        resources: ['Security Team', 'Development Team', 'DevOps Team']
      },
      phaseTwo: {
        title: 'Short-term Improvements (1-3 months)',
        items: [...criticalAndHigh.filter(r => r.implementation.timeframe.includes('month')), ...medium.filter(r => r.implementation.timeframe.includes('month'))],
        estimatedCost: '$100,000 - $250,000',
        resources: ['Security Team', 'Development Team', 'Infrastructure Team', 'Legal Team']
      },
      phaseThree: {
        title: 'Long-term Enhancements (3-12 months)',
        items: [...medium.filter(r => r.implementation.timeframe.includes('12 month')), ...low],
        estimatedCost: '$200,000 - $500,000',
        resources: ['Security Architect', 'All Engineering Teams', 'External Consultants']
      }
    };
  }

  /**
   * Generate executive summary
   */
  private generateExecutiveSummary(
    vulnResults: any,
    penResults: any,
    complianceStatus: ComplianceStatus,
    riskAssessment: RiskAssessment
  ): ExecutiveSummary {
    console.log('📊 Generating Executive Summary...');

    const criticalIssues = (vulnResults?.vulnerabilities?.filter((v: any) => v.severity === 'critical').length || 0) +
                          (penResults?.scenarios?.filter((s: any) => s.actualOutcome === 'success' && s.severity === 'critical').length || 0);

    const highRiskIssues = (vulnResults?.vulnerabilities?.filter((v: any) => v.severity === 'high').length || 0) +
                          (penResults?.scenarios?.filter((s: any) => s.actualOutcome === 'success' && s.severity === 'high').length || 0);

    const mediumRiskIssues = (vulnResults?.vulnerabilities?.filter((v: any) => v.severity === 'medium').length || 0) +
                            (penResults?.scenarios?.filter((s: any) => s.actualOutcome === 'success' && s.severity === 'medium').length || 0);

    const lowRiskIssues = (vulnResults?.vulnerabilities?.filter((v: any) => v.severity === 'low').length || 0) +
                         (penResults?.scenarios?.filter((s: any) => s.actualOutcome === 'success' && s.severity === 'low').length || 0);

    const complianceScore = Math.round(
      (complianceStatus.gdpr.score + complianceStatus.ccpa.score + complianceStatus.owasp.score + complianceStatus.iso27001.score) / 4
    );

    let overallSecurityPosture: ExecutiveSummary['overallSecurityPosture'] = 'good';
    if (criticalIssues > 0) overallSecurityPosture = 'critical';
    else if (highRiskIssues > 5) overallSecurityPosture = 'poor';
    else if (highRiskIssues > 0 || mediumRiskIssues > 10) overallSecurityPosture = 'fair';
    else if (mediumRiskIssues === 0 && lowRiskIssues < 5) overallSecurityPosture = 'excellent';

    const keyFindings: string[] = [];
    if (criticalIssues > 0) keyFindings.push(`${criticalIssues} critical security issues require immediate attention`);
    if (highRiskIssues > 0) keyFindings.push(`${highRiskIssues} high-risk vulnerabilities identified`);
    if (!complianceStatus.gdpr.compliant) keyFindings.push('GDPR compliance gaps identified');
    if (!complianceStatus.owasp.compliant) keyFindings.push('OWASP Top 10 compliance issues found');
    if (penResults?.scenarios?.filter((s: any) => s.actualOutcome === 'success').length > 0) {
      keyFindings.push(`${penResults.scenarios.filter((s: any) => s.actualOutcome === 'success').length} successful exploitation scenarios`);
    }

    const urgentActions: string[] = [];
    if (criticalIssues > 0) urgentActions.push('Address critical vulnerabilities within 24-48 hours');
    if (highRiskIssues > 0) urgentActions.push('Remediate high-risk issues within 1 week');
    if (!complianceStatus.gdpr.compliant) urgentActions.push('Begin GDPR compliance remediation immediately');

    return {
      overallSecurityPosture,
      criticalIssues,
      highRiskIssues,
      mediumRiskIssues,
      lowRiskIssues,
      complianceScore,
      keyFindings,
      businessImpact: this.generateBusinessImpactStatement(riskAssessment, criticalIssues, highRiskIssues),
      urgentActions
    };
  }

  /**
   * Output report in requested formats
   */
  private async outputReport(report: ComprehensiveSecurityReport): Promise<void> {
    console.log('📄 Generating Security Audit Reports...');

    if (this.config.outputFormat === 'json' || this.config.outputFormat === 'all') {
      await this.outputJSONReport(report);
    }

    if (this.config.outputFormat === 'html' || this.config.outputFormat === 'all') {
      await this.outputHTMLReport(report);
    }

    if (this.config.outputFormat === 'pdf' || this.config.outputFormat === 'all') {
      await this.outputPDFReport(report);
    }
  }

  private async outputJSONReport(report: ComprehensiveSecurityReport): Promise<void> {
    const fs = await import('fs/promises');
    const reportPath = `/Users/bharatsethi/projects/heartconnect/HeartConnect/security-audit/security-audit-report-${report.auditMetadata.auditId}.json`;
    
    await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    console.log(`✅ JSON Report saved to: ${reportPath}`);
  }

  private async outputHTMLReport(report: ComprehensiveSecurityReport): Promise<void> {
    const htmlReport = this.generateHTMLReport(report);
    const fs = await import('fs/promises');
    const reportPath = `/Users/bharatsethi/projects/heartconnect/HeartConnect/security-audit/security-audit-report-${report.auditMetadata.auditId}.html`;
    
    await fs.writeFile(reportPath, htmlReport);
    console.log(`✅ HTML Report saved to: ${reportPath}`);
  }

  private async outputPDFReport(report: ComprehensiveSecurityReport): Promise<void> {
    // PDF generation would require additional dependencies
    console.log('📄 PDF Report generation requires additional setup (puppeteer/playwright)');
  }

  // Helper methods

  private assessGDPRCompliance(vulnResults: any): { compliant: boolean; score: number; gaps: string[] } {
    const gaps: string[] = [];
    let score = 100;

    // Check for privacy-related vulnerabilities
    if (vulnResults?.vulnerabilities?.some((v: any) => v.type === 'privacy')) {
      gaps.push('Privacy vulnerabilities detected');
      score -= 30;
    }

    // Check for data encryption issues
    if (vulnResults?.testResults?.some((t: any) => t.testName.includes('Encryption') && t.status === 'fail')) {
      gaps.push('Data encryption deficiencies');
      score -= 25;
    }

    // Check for access control issues
    if (vulnResults?.testResults?.some((t: any) => t.category === 'authorization' && t.status === 'fail')) {
      gaps.push('Access control weaknesses');
      score -= 20;
    }

    return {
      compliant: gaps.length === 0,
      score: Math.max(0, score),
      gaps
    };
  }

  private assessCCPACompliance(vulnResults: any): { compliant: boolean; score: number; gaps: string[] } {
    const gaps: string[] = [];
    let score = 95; // Generally similar to GDPR but with different focus

    if (vulnResults?.vulnerabilities?.some((v: any) => v.type === 'privacy')) {
      gaps.push('Consumer privacy protection gaps');
      score -= 25;
    }

    return {
      compliant: gaps.length === 0,
      score: Math.max(0, score),
      gaps
    };
  }

  private assessOWASPCompliance(vulnResults: any, penResults: any): { compliant: boolean; score: number; gaps: string[] } {
    const gaps: string[] = [];
    let score = 100;

    const owaspCategories = [
      'injection', 'authentication', 'sensitive-data', 'xxe', 'broken-access-control',
      'security-misconfiguration', 'xss', 'insecure-deserialization', 'known-vulnerabilities', 'logging-monitoring'
    ];

    owaspCategories.forEach(category => {
      const hasVulnerability = vulnResults?.vulnerabilities?.some((v: any) => 
        v.owasp?.toLowerCase().includes(category.replace('-', ' '))
      );
      
      const hasSuccessfulExploit = penResults?.scenarios?.some((s: any) => 
        s.actualOutcome === 'success' && s.techniques.some((t: string) => 
          t.toLowerCase().includes(category.replace('-', ' '))
        )
      );

      if (hasVulnerability || hasSuccessfulExploit) {
        gaps.push(`OWASP ${category.replace('-', ' ')} issues detected`);
        score -= 10;
      }
    });

    return {
      compliant: gaps.length === 0,
      score: Math.max(0, score),
      gaps
    };
  }

  private assessISO27001Compliance(vulnResults: any, penResults: any): { compliant: boolean; score: number; gaps: string[] } {
    const gaps: string[] = [];
    let score = 90; // Conservative starting score

    // ISO 27001 covers broad security management
    if (vulnResults?.vulnerabilities?.length > 10) {
      gaps.push('High number of security vulnerabilities indicates insufficient security management');
      score -= 20;
    }

    if (penResults?.scenarios?.filter((s: any) => s.actualOutcome === 'success').length > 5) {
      gaps.push('Multiple successful exploitation scenarios indicate inadequate security controls');
      score -= 15;
    }

    return {
      compliant: gaps.length === 0 && score >= 80,
      score: Math.max(0, score),
      gaps
    };
  }

  private mapSeverityToLikelihood(severity: string): RiskFactor['likelihood'] {
    switch (severity) {
      case 'critical': return 'very-high';
      case 'high': return 'high';
      case 'medium': return 'medium';
      case 'low': return 'low';
      default: return 'very-low';
    }
  }

  private mapSeverityToImpact(severity: string): RiskFactor['impact'] {
    switch (severity) {
      case 'critical': return 'very-high';
      case 'high': return 'high';
      case 'medium': return 'medium';
      case 'low': return 'low';
      default: return 'very-low';
    }
  }

  private calculateRiskScore(severity: string): number {
    switch (severity) {
      case 'critical': return 10;
      case 'high': return 7;
      case 'medium': return 4;
      case 'low': return 2;
      default: return 1;
    }
  }

  private calculateScenarioRiskScore(scenario: any): number {
    const exploitabilityScore = scenario.exploitability === 'easy' ? 3 : scenario.exploitability === 'medium' ? 2 : 1;
    const impactScore = scenario.impact === 'high' ? 3 : scenario.impact === 'medium' ? 2 : 1;
    const severityScore = this.calculateRiskScore(scenario.severity);
    
    return Math.round((exploitabilityScore + impactScore + severityScore) / 3 * 3.33);
  }

  private calculateOverallRiskScore(riskFactors: RiskFactor[]): number {
    if (riskFactors.length === 0) return 0;
    
    const totalScore = riskFactors.reduce((sum, rf) => sum + rf.riskScore, 0);
    return Math.round(totalScore / riskFactors.length);
  }

  private mapScoreToRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
    if (score >= 8) return 'critical';
    if (score >= 6) return 'high';
    if (score >= 4) return 'medium';
    return 'low';
  }

  private generateMitigationStrategies(riskFactors: RiskFactor[]): string[] {
    const strategies = new Set<string>();
    
    riskFactors.forEach(rf => {
      if (rf.category === 'Technical') {
        strategies.add('Implement comprehensive vulnerability management program');
        strategies.add('Deploy security monitoring and threat detection systems');
      }
      
      if (rf.category === 'Business Logic') {
        strategies.add('Conduct regular business logic security reviews');
        strategies.add('Implement comprehensive input validation and authorization checks');
      }
      
      if (rf.category === 'Compliance') {
        strategies.add('Establish continuous compliance monitoring');
        strategies.add('Implement privacy-by-design principles');
      }
    });

    strategies.add('Conduct regular security training for development teams');
    strategies.add('Implement security-focused code review processes');
    strategies.add('Establish incident response and business continuity procedures');

    return Array.from(strategies);
  }

  private generateBusinessImpactStatement(
    riskAssessment: RiskAssessment, 
    criticalIssues: number, 
    highRiskIssues: number
  ): string {
    if (criticalIssues > 0) {
      return `Critical security vulnerabilities pose immediate risk of data breach, regulatory fines (up to 4% of revenue under GDPR), reputational damage, and business disruption. Estimated potential impact: $1M-$10M+ in direct costs plus immeasurable reputational damage.`;
    }

    if (highRiskIssues > 3) {
      return `Multiple high-risk security issues create elevated risk of security incidents. Potential impact includes customer data exposure, regulatory penalties, and competitive disadvantage. Estimated potential impact: $500K-$2M in direct costs and remediation.`;
    }

    if (riskAssessment.businessRiskLevel === 'medium') {
      return `Medium-level security risks exist that should be addressed to maintain strong security posture. Proactive remediation will prevent escalation to higher-risk scenarios. Estimated remediation cost: $100K-$500K.`;
    }

    return `Current security posture is relatively strong with low business risk. Continued vigilance and proactive security measures will maintain this positive position.`;
  }

  private generateHTMLReport(report: ComprehensiveSecurityReport): string {
    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>HeartConnect Security Audit Report</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 3px solid #007bff; padding-bottom: 20px; }
        .header h1 { color: #007bff; margin: 0; }
        .header p { color: #666; margin: 5px 0; }
        .executive-summary { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .risk-level { display: inline-block; padding: 8px 16px; border-radius: 20px; color: white; font-weight: bold; }
        .risk-critical { background-color: #dc3545; }
        .risk-high { background-color: #fd7e14; }
        .risk-medium { background-color: #ffc107; color: #000; }
        .risk-low { background-color: #28a745; }
        .section { margin: 30px 0; }
        .section h2 { color: #343a40; border-bottom: 2px solid #dee2e6; padding-bottom: 10px; }
        .metric-box { display: inline-block; background: white; border: 1px solid #dee2e6; border-radius: 8px; padding: 15px; margin: 10px; text-align: center; min-width: 120px; }
        .metric-number { font-size: 2em; font-weight: bold; color: #007bff; }
        .metric-label { color: #666; font-size: 0.9em; }
        .recommendations { background: #fff3cd; border: 1px solid #ffeaa7; border-radius: 8px; padding: 15px; margin: 10px 0; }
        .recommendation { margin: 10px 0; padding: 10px; border-left: 4px solid #007bff; background: white; }
        .high-priority { border-left-color: #dc3545; }
        .medium-priority { border-left-color: #ffc107; }
        .low-priority { border-left-color: #28a745; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th, td { border: 1px solid #dee2e6; padding: 12px; text-align: left; }
        th { background-color: #f8f9fa; }
        .status-pass { color: #28a745; font-weight: bold; }
        .status-fail { color: #dc3545; font-weight: bold; }
        .status-warning { color: #ffc107; font-weight: bold; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6; color: #666; }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🔐 HeartConnect Security Audit Report</h1>
            <p>Audit ID: ${report.auditMetadata.auditId}</p>
            <p>Generated: ${new Date(report.auditMetadata.executionDate).toLocaleString()}</p>
            <p>Duration: ${Math.round(report.auditMetadata.duration / 1000)} seconds</p>
        </div>

        <div class="executive-summary">
            <h2>📊 Executive Summary</h2>
            <p><strong>Overall Security Posture:</strong> 
                <span class="risk-level risk-${report.executiveSummary.overallSecurityPosture === 'critical' ? 'critical' : 
                                                 report.executiveSummary.overallSecurityPosture === 'poor' ? 'high' : 
                                                 report.executiveSummary.overallSecurityPosture === 'fair' ? 'medium' : 'low'}">
                    ${report.executiveSummary.overallSecurityPosture.toUpperCase()}
                </span>
            </p>
            
            <div style="margin: 20px 0;">
                <div class="metric-box">
                    <div class="metric-number" style="color: #dc3545;">${report.executiveSummary.criticalIssues}</div>
                    <div class="metric-label">Critical Issues</div>
                </div>
                <div class="metric-box">
                    <div class="metric-number" style="color: #fd7e14;">${report.executiveSummary.highRiskIssues}</div>
                    <div class="metric-label">High Risk Issues</div>
                </div>
                <div class="metric-box">
                    <div class="metric-number" style="color: #ffc107;">${report.executiveSummary.mediumRiskIssues}</div>
                    <div class="metric-label">Medium Risk Issues</div>
                </div>
                <div class="metric-box">
                    <div class="metric-number" style="color: #28a745;">${report.executiveSummary.lowRiskIssues}</div>
                    <div class="metric-label">Low Risk Issues</div>
                </div>
                <div class="metric-box">
                    <div class="metric-number">${report.executiveSummary.complianceScore}%</div>
                    <div class="metric-label">Compliance Score</div>
                </div>
            </div>

            <h3>Key Findings</h3>
            <ul>
                ${report.executiveSummary.keyFindings.map(finding => `<li>${finding}</li>`).join('')}
            </ul>

            <h3>Business Impact</h3>
            <p>${report.executiveSummary.businessImpact}</p>

            ${report.executiveSummary.urgentActions.length > 0 ? `
                <h3 style="color: #dc3545;">🚨 Urgent Actions Required</h3>
                <ul style="color: #dc3545;">
                    ${report.executiveSummary.urgentActions.map(action => `<li><strong>${action}</strong></li>`).join('')}
                </ul>
            ` : ''}
        </div>

        <div class="section">
            <h2>🎯 Risk Assessment</h2>
            <p><strong>Overall Risk Score:</strong> ${report.riskAssessment.overallRiskScore}/10</p>
            <p><strong>Business Risk Level:</strong> 
                <span class="risk-level risk-${report.riskAssessment.businessRiskLevel}">
                    ${report.riskAssessment.businessRiskLevel.toUpperCase()}
                </span>
            </p>
            <p><strong>Technical Risk Level:</strong> 
                <span class="risk-level risk-${report.riskAssessment.technicalRiskLevel}">
                    ${report.riskAssessment.technicalRiskLevel.toUpperCase()}
                </span>
            </p>
        </div>

        <div class="section">
            <h2>📋 Compliance Status</h2>
            <table>
                <thead>
                    <tr>
                        <th>Framework</th>
                        <th>Status</th>
                        <th>Score</th>
                        <th>Major Gaps</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>GDPR</td>
                        <td class="${report.complianceStatus.gdpr.compliant ? 'status-pass' : 'status-fail'}">
                            ${report.complianceStatus.gdpr.compliant ? 'Compliant' : 'Non-Compliant'}
                        </td>
                        <td>${report.complianceStatus.gdpr.score}%</td>
                        <td>${report.complianceStatus.gdpr.gaps.join(', ') || 'None'}</td>
                    </tr>
                    <tr>
                        <td>CCPA</td>
                        <td class="${report.complianceStatus.ccpa.compliant ? 'status-pass' : 'status-fail'}">
                            ${report.complianceStatus.ccpa.compliant ? 'Compliant' : 'Non-Compliant'}
                        </td>
                        <td>${report.complianceStatus.ccpa.score}%</td>
                        <td>${report.complianceStatus.ccpa.gaps.join(', ') || 'None'}</td>
                    </tr>
                    <tr>
                        <td>OWASP Top 10</td>
                        <td class="${report.complianceStatus.owasp.compliant ? 'status-pass' : 'status-fail'}">
                            ${report.complianceStatus.owasp.compliant ? 'Compliant' : 'Non-Compliant'}
                        </td>
                        <td>${report.complianceStatus.owasp.score}%</td>
                        <td>${report.complianceStatus.owasp.gaps.join(', ') || 'None'}</td>
                    </tr>
                    <tr>
                        <td>ISO 27001</td>
                        <td class="${report.complianceStatus.iso27001.compliant ? 'status-pass' : 'status-fail'}">
                            ${report.complianceStatus.iso27001.compliant ? 'Compliant' : 'Non-Compliant'}
                        </td>
                        <td>${report.complianceStatus.iso27001.score}%</td>
                        <td>${report.complianceStatus.iso27001.gaps.join(', ') || 'None'}</td>
                    </tr>
                </tbody>
            </table>
        </div>

        <div class="section">
            <h2>💡 Security Recommendations</h2>
            ${report.securityRecommendations.map(rec => `
                <div class="recommendation ${rec.priority}-priority">
                    <h3>${rec.title} <small>(${rec.priority.toUpperCase()} Priority)</small></h3>
                    <p><strong>Category:</strong> ${rec.category}</p>
                    <p><strong>Description:</strong> ${rec.description}</p>
                    <p><strong>Business Justification:</strong> ${rec.businessJustification}</p>
                    <p><strong>Implementation:</strong> ${rec.implementation.timeframe} | Effort: ${rec.implementation.effort} | Cost: ${rec.implementation.cost}</p>
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>📅 Remediation Plan</h2>
            
            <h3 style="color: #dc3545;">Phase 1: ${report.remediationPlan.phaseOne.title}</h3>
            <p><strong>Estimated Cost:</strong> ${report.remediationPlan.phaseOne.estimatedCost}</p>
            <ul>
                ${report.remediationPlan.phaseOne.items.map(item => `<li>${item.title}</li>`).join('')}
            </ul>

            <h3 style="color: #fd7e14;">Phase 2: ${report.remediationPlan.phaseTwo.title}</h3>
            <p><strong>Estimated Cost:</strong> ${report.remediationPlan.phaseTwo.estimatedCost}</p>
            <ul>
                ${report.remediationPlan.phaseTwo.items.map(item => `<li>${item.title}</li>`).join('')}
            </ul>

            <h3 style="color: #28a745;">Phase 3: ${report.remediationPlan.phaseThree.title}</h3>
            <p><strong>Estimated Cost:</strong> ${report.remediationPlan.phaseThree.estimatedCost}</p>
            <ul>
                ${report.remediationPlan.phaseThree.items.map(item => `<li>${item.title}</li>`).join('')}
            </ul>
        </div>

        <div class="footer">
            <p>This report was generated by the HeartConnect Security Team using automated security testing tools.</p>
            <p>Report Version: ${report.auditMetadata.version} | Methodology: ${report.auditMetadata.testingMethodology}</p>
        </div>
    </div>
</body>
</html>`;
  }
}