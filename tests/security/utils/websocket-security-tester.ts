/**
 * WebSocket Security Tester Utility
 * Tests WebSocket connections for security vulnerabilities
 */

import { jest } from '@jest/globals';

export interface WebSocketSecurityTestResult {
  passed: boolean;
  vulnerabilities: string[];
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  details: string;
}

export interface WebSocketConnection {
  url: string;
  protocol?: string;
  headers?: Record<string, string>;
  origin?: string;
  subprotocols?: string[];
}

export interface WebSocketMessage {
  id: string;
  type: string;
  payload: any;
  timestamp: Date;
  sender: string;
  encrypted?: boolean;
}

export class WebSocketSecurityTester {
  private mockWebSocket: any;
  private connectionAttempts: Map<string, number> = new Map();
  private messageHistory: WebSocketMessage[] = [];

  constructor() {
    this.setupMockWebSocket();
  }

  private setupMockWebSocket() {
    this.mockWebSocket = {
      connect: jest.fn(),
      send: jest.fn(),
      close: jest.fn(),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      readyState: 1, // OPEN
      url: '',
      protocol: '',
      bufferedAmount: 0,
      extensions: '',
      binaryType: 'blob'
    };
  }

  /**
   * Test WebSocket connection security
   */
  public testConnectionSecurity(connection: WebSocketConnection): WebSocketSecurityTestResult {
    const vulnerabilities: string[] = [];
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let confidence = 0;

    // Test for insecure protocols
    if (connection.url.startsWith('ws://')) {
      vulnerabilities.push('Unencrypted WebSocket connection (ws://)');
      riskLevel = 'high';
      confidence = 0.9;
    }

    // Test for missing origin validation
    if (!connection.origin || connection.origin === '*') {
      vulnerabilities.push('Missing or wildcard origin validation');
      riskLevel = riskLevel === 'high' ? 'high' : 'medium';
      confidence = Math.max(confidence, 0.7);
    }

    // Test for suspicious headers
    if (connection.headers) {
      const suspiciousHeaders = this.detectSuspiciousHeaders(connection.headers);
      if (suspiciousHeaders.length > 0) {
        vulnerabilities.push('Suspicious headers detected');
        riskLevel = riskLevel === 'high' ? 'high' : 'medium';
        confidence = Math.max(confidence, 0.6);
      }
    }

    // Test for protocol validation
    if (connection.subprotocols && connection.subprotocols.includes('malicious-protocol')) {
      vulnerabilities.push('Malicious subprotocol detected');
      riskLevel = 'critical';
      confidence = 0.95;
    }

    return {
      passed: vulnerabilities.length === 0,
      vulnerabilities,
      riskLevel,
      confidence,
      details: `WebSocket connection security test for: ${connection.url}`
    };
  }

  /**
   * Test for message injection attacks
   */
  public testMessageInjection(message: WebSocketMessage): WebSocketSecurityTestResult {
    const vulnerabilities: string[] = [];
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';

    // Check for script injection in payload
    const payloadStr = JSON.stringify(message.payload);
    if (/<script[^>]*>.*?<\/script>/gi.test(payloadStr)) {
      vulnerabilities.push('Script injection detected in message payload');
      riskLevel = 'critical';
    }

    // Check for SQL injection patterns
    const sqlPatterns = [
      /(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER)\b/gi,
      /(;|--|\|\|)/g,
      /('|\\x27|\\x2D)/gi
    ];

    sqlPatterns.forEach(pattern => {
      if (pattern.test(payloadStr)) {
        vulnerabilities.push('Potential SQL injection detected');
        riskLevel = riskLevel === 'critical' ? 'critical' : 'high';
      }
    });

    // Check for XSS patterns
    const xssPatterns = [
      /javascript:/gi,
      /on\w+\s*=/gi,
      /data:text\/html/gi,
      /<iframe[^>]*>/gi
    ];

    xssPatterns.forEach(pattern => {
      if (pattern.test(payloadStr)) {
        vulnerabilities.push('XSS pattern detected in message');
        riskLevel = riskLevel === 'critical' ? 'critical' : 'high';
      }
    });

    // Check message size (DoS prevention)
    if (payloadStr.length > 100000) {
      vulnerabilities.push('Message size exceeds safe limits');
      riskLevel = riskLevel === 'critical' ? 'critical' : 'medium';
    }

    return {
      passed: vulnerabilities.length === 0,
      vulnerabilities,
      riskLevel,
      confidence: vulnerabilities.length > 0 ? 0.8 : 1.0,
      details: `Message injection test for message ID: ${message.id}`
    };
  }

  /**
   * Test for connection flooding (DoS)
   */
  public testConnectionFlooding(
    connections: WebSocketConnection[],
    timeWindow: number = 60000 // 1 minute
  ): WebSocketSecurityTestResult {
    const vulnerabilities: string[] = [];
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';

    // Group connections by origin
    const connectionsByOrigin = new Map<string, number>();
    
    connections.forEach(conn => {
      const origin = conn.origin || 'unknown';
      connectionsByOrigin.set(origin, (connectionsByOrigin.get(origin) || 0) + 1);
    });

    // Check for excessive connections from single origin
    connectionsByOrigin.forEach((count, origin) => {
      if (count > 50) { // Threshold for suspicious activity
        vulnerabilities.push(`Excessive connections from origin: ${origin}`);
        riskLevel = 'high';
      } else if (count > 100) {
        vulnerabilities.push(`Critical connection flooding from origin: ${origin}`);
        riskLevel = 'critical';
      }
    });

    return {
      passed: vulnerabilities.length === 0,
      vulnerabilities,
      riskLevel,
      confidence: vulnerabilities.length > 0 ? 0.9 : 1.0,
      details: `Connection flooding test: ${connections.length} connections analyzed`
    };
  }

  /**
   * Test WebSocket message authentication
   */
  public testMessageAuthentication(
    message: WebSocketMessage,
    expectedSender: string,
    authToken?: string
  ): WebSocketSecurityTestResult {
    const vulnerabilities: string[] = [];
    let riskLevel: 'low' | 'medium' | 'high' | 'critical' = 'low';

    // Check sender validation
    if (message.sender !== expectedSender) {
      vulnerabilities.push('Message sender mismatch');
      riskLevel = 'high';
    }

    // Check for missing authentication
    if (!authToken && !message.encrypted) {
      vulnerabilities.push('Message lacks authentication and encryption');
      riskLevel = 'medium';
    }

    // Check timestamp freshness (replay attack prevention)
    const now = new Date();
    const messageAge = now.getTime() - message.timestamp.getTime();
    if (messageAge > 300000) { // 5 minutes
      vulnerabilities.push('Message timestamp too old (potential replay attack)');
      riskLevel = riskLevel === 'high' ? 'high' : 'medium';
    }

    // Check for future timestamps
    if (message.timestamp > now) {
      vulnerabilities.push('Message timestamp is in the future');
      riskLevel = riskLevel === 'high' ? 'high' : 'medium';
    }

    return {
      passed: vulnerabilities.length === 0,
      vulnerabilities,
      riskLevel,
      confidence: vulnerabilities.length > 0 ? 0.85 : 1.0,
      details: `Message authentication test for message: ${message.id}`
    };
  }

  /**
   * Simulate various WebSocket attacks for testing
   */
  public simulateWebSocketAttacks(): { [attackType: string]: WebSocketSecurityTestResult } {
    return {
      connectionFlooding: this.simulateConnectionFloodingAttack(),
      messageInjection: this.simulateMessageInjectionAttack(),
      protocolManipulation: this.simulateProtocolManipulationAttack(),
      authenticationBypass: this.simulateAuthenticationBypassAttack()
    };
  }

  private detectSuspiciousHeaders(headers: Record<string, string>): string[] {
    const suspicious: string[] = [];
    
    Object.entries(headers).forEach(([key, value]) => {
      // Check for injection attempts in headers
      if (/<script[^>]*>.*?<\/script>/gi.test(value)) {
        suspicious.push(`Script injection in header: ${key}`);
      }
      
      // Check for unusual header values
      if (value.includes('..') || value.includes('/etc/passwd')) {
        suspicious.push(`Path traversal attempt in header: ${key}`);
      }
      
      // Check for excessive header length
      if (value.length > 1000) {
        suspicious.push(`Excessive header length: ${key}`);
      }
    });

    return suspicious;
  }

  private simulateConnectionFloodingAttack(): WebSocketSecurityTestResult {
    const attackConnections: WebSocketConnection[] = [];
    
    // Simulate 200 connections from same origin
    for (let i = 0; i < 200; i++) {
      attackConnections.push({
        url: 'wss://example.com/ws',
        origin: 'https://malicious-site.com'
      });
    }

    return this.testConnectionFlooding(attackConnections);
  }

  private simulateMessageInjectionAttack(): WebSocketSecurityTestResult {
    const maliciousMessage: WebSocketMessage = {
      id: 'attack_msg_001',
      type: 'chat',
      payload: {
        content: '<script>alert("XSS Attack!")</script>',
        user: 'attacker'
      },
      timestamp: new Date(),
      sender: 'malicious_user'
    };

    return this.testMessageInjection(maliciousMessage);
  }

  private simulateProtocolManipulationAttack(): WebSocketSecurityTestResult {
    const maliciousConnection: WebSocketConnection = {
      url: 'ws://insecure-site.com/ws', // Insecure protocol
      origin: '*',
      subprotocols: ['malicious-protocol', 'backdoor'],
      headers: {
        'X-Injection': '<script>evil()</script>',
        'Authorization': '../../../etc/passwd'
      }
    };

    return this.testConnectionSecurity(maliciousConnection);
  }

  private simulateAuthenticationBypassAttack(): WebSocketSecurityTestResult {
    const bypassMessage: WebSocketMessage = {
      id: 'bypass_001',
      type: 'admin_command',
      payload: {
        command: 'DELETE_ALL_DATA',
        override: true
      },
      timestamp: new Date(Date.now() - 600000), // 10 minutes old
      sender: 'fake_admin',
      encrypted: false
    };

    return this.testMessageAuthentication(bypassMessage, 'real_admin');
  }

  private calculateMaxRiskLevel(results: WebSocketSecurityTestResult[]): 'low' | 'medium' | 'high' | 'critical' {
    const riskLevels = ['low', 'medium', 'high', 'critical'];
    const maxLevel = results.reduce((max, result) => {
      const currentIndex = riskLevels.indexOf(result.riskLevel);
      const maxIndex = riskLevels.indexOf(max);
      return currentIndex > maxIndex ? result.riskLevel : max;
    }, 'low' as 'low' | 'medium' | 'high' | 'critical');

    return maxLevel;
  }
}