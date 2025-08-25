/**
 * Message Tampering Detector
 * Detects unauthorized modifications to messages in real-time communication
 */

import { jest } from '@jest/globals';
import crypto from 'crypto';

export interface TamperingDetectionResult {
  isTampered: boolean;
  confidence: number;
  tamperingType: string[];
  originalHash?: string;
  currentHash?: string;
  details: string;
}

export interface MessageIntegrity {
  messageId: string;
  content: string;
  hash: string;
  signature: string;
  timestamp: Date;
  senderId: string;
}

export class MessageTamperingDetector {
  private messageHashes: Map<string, string> = new Map();
  private messageSignatures: Map<string, string> = new Map();
  private suspiciousPatterns: RegExp[] = [];

  constructor() {
    this.initializeSuspiciousPatterns();
  }

  /**
   * Generate message integrity data
   */
  public generateMessageIntegrity(
    messageId: string,
    content: string,
    senderId: string,
    secretKey: string
  ): MessageIntegrity {
    const timestamp = new Date();
    const hash = this.generateMessageHash(content, timestamp.toISOString());
    const signature = this.generateMessageSignature(content, senderId, secretKey);

    // Store for later verification
    this.messageHashes.set(messageId, hash);
    this.messageSignatures.set(messageId, signature);

    return {
      messageId,
      content,
      hash,
      signature,
      timestamp,
      senderId
    };
  }

  /**
   * Verify message integrity
   */
  public verifyMessageIntegrity(
    messageId: string,
    receivedMessage: any,
    secretKey: string
  ): TamperingDetectionResult {
    const tamperingTypes: string[] = [];
    let confidence = 1.0;

    // Check if we have stored integrity data
    const originalHash = this.messageHashes.get(messageId);
    const originalSignature = this.messageSignatures.get(messageId);

    if (!originalHash || !originalSignature) {
      return {
        isTampered: true,
        confidence: 0.9,
        tamperingType: ['missing_integrity_data'],
        details: 'No original integrity data found for message'
      };
    }

    // Verify hash integrity
    const currentHash = this.generateMessageHash(
      receivedMessage.content,
      receivedMessage.timestamp
    );

    if (currentHash !== originalHash) {
      tamperingTypes.push('content_modification');
      confidence *= 0.95;
    }

    // Verify signature
    const expectedSignature = this.generateMessageSignature(
      receivedMessage.content,
      receivedMessage.senderId,
      secretKey
    );

    if (expectedSignature !== originalSignature) {
      tamperingTypes.push('signature_mismatch');
      confidence *= 0.9;
    }

    // Check for suspicious content patterns
    if (this.containsSuspiciousPatterns(receivedMessage.content)) {
      tamperingTypes.push('suspicious_content_injection');
      confidence *= 0.85;
    }

    // Check for timing anomalies
    if (this.detectTimingAnomalies(receivedMessage)) {
      tamperingTypes.push('timing_anomaly');
      confidence *= 0.8;
    }

    // Check for size anomalies
    if (this.detectSizeAnomalies(receivedMessage.content)) {
      tamperingTypes.push('size_anomaly');
      confidence *= 0.9;
    }

    return {
      isTampered: tamperingTypes.length > 0,
      confidence: tamperingTypes.length > 0 ? 1 - confidence : 1.0,
      tamperingType: tamperingTypes,
      originalHash,
      currentHash,
      details: tamperingTypes.length > 0 
        ? `Detected tampering: ${tamperingTypes.join(', ')}`
        : 'Message integrity verified'
    };
  }

  /**
   * Detect man-in-the-middle attacks
   */
  public detectMITMAttack(
    messageFlow: Array<{
      messageId: string;
      senderId: string;
      receiverId: string;
      content: string;
      timestamp: Date;
      routingPath?: string[];
    }>
  ): TamperingDetectionResult {
    const suspiciousIndicators: string[] = [];
    let confidence = 0;

    // Check for unusual routing patterns
    const routingAnomalies = this.detectRoutingAnomalies(messageFlow);
    if (routingAnomalies.length > 0) {
      suspiciousIndicators.push('unusual_routing_pattern');
      confidence += 0.3;
    }

    // Check for timing inconsistencies
    const timingInconsistencies = this.detectTimingInconsistencies(messageFlow);
    if (timingInconsistencies.length > 0) {
      suspiciousIndicators.push('timing_inconsistencies');
      confidence += 0.4;
    }

    // Check for duplicate messages with different content
    const duplicateAnomalies = this.detectDuplicateAnomalies(messageFlow);
    if (duplicateAnomalies.length > 0) {
      suspiciousIndicators.push('duplicate_message_anomalies');
      confidence += 0.5;
    }

    return {
      isTampered: suspiciousIndicators.length > 0,
      confidence,
      tamperingType: suspiciousIndicators,
      details: `MITM analysis: ${suspiciousIndicators.length > 0 
        ? suspiciousIndicators.join(', ') 
        : 'No MITM indicators detected'}`
    };
  }

  /**
   * Monitor real-time message integrity
   */
  public monitorRealTimeIntegrity(
    messageStream: Array<any>,
    onTamperingDetected: (result: TamperingDetectionResult) => void
  ): void {
    messageStream.forEach((message, index) => {
      // Simulate real-time monitoring
      setTimeout(() => {
        const result = this.verifyMessageIntegrity(
          message.id,
          message,
          'default-secret-key'
        );

        if (result.isTampered) {
          onTamperingDetected(result);
        }
      }, index * 100); // Stagger checks
    });
  }

  private generateMessageHash(content: string, timestamp: string): string {
    return crypto
      .createHash('sha256')
      .update(content + timestamp + 'integrity-salt')
      .digest('hex');
  }

  private generateMessageSignature(
    content: string,
    senderId: string,
    secretKey: string
  ): string {
    const data = `${content}:${senderId}:${secretKey}`;
    return crypto
      .createHmac('sha256', secretKey)
      .update(data)
      .digest('hex');
  }

  private initializeSuspiciousPatterns(): void {
    this.suspiciousPatterns = [
      /<script[^>]*>.*?<\/script>/gi, // Script injection
      /javascript:/gi, // JavaScript protocol
      /on\w+\s*=/gi, // Event handlers
      /\[INJECTED\]/gi, // Obvious injection markers
      /\{\{.*?\}\}/gi, // Template injection patterns
      /<iframe[^>]*>/gi, // Iframe injection
      /data:text\/html/gi, // Data URI injection
    ];
  }

  private containsSuspiciousPatterns(content: string): boolean {
    return this.suspiciousPatterns.some(pattern => pattern.test(content));
  }

  private detectTimingAnomalies(message: any): boolean {
    // Check if message timestamp is significantly different from expected
    const now = new Date();
    const messageTime = new Date(message.timestamp);
    const timeDiff = Math.abs(now.getTime() - messageTime.getTime());
    
    // Flag if message is more than 10 minutes old or in the future
    return timeDiff > 600000 || messageTime > now;
  }

  private detectSizeAnomalies(content: string): boolean {
    // Check for unusually large messages that might contain injected content
    const normalMessageSize = 1000; // Average message size
    const maxReasonableSize = 5000; // Maximum reasonable size
    
    return content.length > maxReasonableSize || 
           (content.length > normalMessageSize * 3);
  }

  private detectRoutingAnomalies(
    messageFlow: Array<{ routingPath?: string[]; senderId: string; receiverId: string }>
  ): string[] {
    const anomalies: string[] = [];
    
    messageFlow.forEach((message, index) => {
      if (message.routingPath && message.routingPath.length > 5) {
        anomalies.push(`Message ${index}: Excessive routing hops`);
      }
      
      if (message.routingPath && message.routingPath.includes('unknown-node')) {
        anomalies.push(`Message ${index}: Unknown routing node detected`);
      }
    });

    return anomalies;
  }

  private detectTimingInconsistencies(
    messageFlow: Array<{ timestamp: Date; senderId: string }>
  ): string[] {
    const inconsistencies: string[] = [];
    
    for (let i = 1; i < messageFlow.length; i++) {
      const prevTime = messageFlow[i - 1].timestamp.getTime();
      const currTime = messageFlow[i].timestamp.getTime();
      
      // Check for messages arriving before they were sent
      if (currTime < prevTime && messageFlow[i].senderId === messageFlow[i - 1].senderId) {
        inconsistencies.push(`Message ${i}: Timestamp inconsistency detected`);
      }
      
      // Check for suspiciously fast delivery (< 1ms)
      if (currTime - prevTime < 1) {
        inconsistencies.push(`Message ${i}: Suspiciously fast delivery`);
      }
    }

    return inconsistencies;
  }

  private detectDuplicateAnomalies(
    messageFlow: Array<{ messageId: string; content: string; senderId: string }>
  ): string[] {
    const anomalies: string[] = [];
    const seenMessages = new Map<string, string>();
    
    messageFlow.forEach((message, index) => {
      const existingContent = seenMessages.get(message.messageId);
      
      if (existingContent && existingContent !== message.content) {
        anomalies.push(`Message ${index}: Duplicate ID with different content`);
      }
      
      seenMessages.set(message.messageId, message.content);
    });

    return anomalies;
  }

  /**
   * Generate tampered message for testing
   */
  public generateTamperedMessageForTesting(
    originalMessage: any,
    tamperingType: 'content' | 'signature' | 'timestamp' | 'injection'
  ): any {
    const tamperedMessage = { ...originalMessage };

    switch (tamperingType) {
      case 'content':
        tamperedMessage.content += ' [TAMPERED]';
        break;
      case 'signature':
        tamperedMessage.signature = 'invalid-signature';
        break;
      case 'timestamp':
        tamperedMessage.timestamp = new Date('2020-01-01');
        break;
      case 'injection':
        tamperedMessage.content += '<script>alert("XSS")</script>';
        break;
    }

    return tamperedMessage;
  }
}