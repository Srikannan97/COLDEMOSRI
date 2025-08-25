/**
 * Secure Reputation Transfer System
 * Manages reputation continuity during identity transitions with privacy preservation
 */

import { createHash, randomBytes, createHmac } from 'crypto';
import { zkArchitecture, ZKProof } from './zero-knowledge-architecture';

export class SecureReputationTransfer {
  private reputationLedger: Map<string, ReputationEntry[]> = new Map();
  private transferQueue: Map<string, PendingTransfer> = new Map();
  private attestationCache: Map<string, ReputationAttestation[]> = new Map();
  private readonly TRANSFER_WINDOW = 5 * 60 * 1000; // 5 minutes
  private readonly MAX_ATTESTATIONS = 10;

  constructor() {
    this.initializeReputationSystem();
  }

  private initializeReputationSystem(): void {
    console.log('Secure Reputation Transfer: Initialized reputation ledger');
  }

  /**
   * Create Transferable Reputation Token
   * Generates a cryptographic token representing reputation
   */
  async createReputationToken(
    sourceIdentityId: string,
    reputationData: ReputationData
  ): Promise<ReputationToken> {
    // Generate unique token ID
    const tokenId = randomBytes(16).toString('hex');
    const timestamp = Date.now();

    // Create reputation snapshot
    const snapshot = await this.createReputationSnapshot(sourceIdentityId, reputationData);

    // Generate cryptographic proof of reputation ownership
    const proof = await this.generateReputationProof(sourceIdentityId, snapshot);

    // Create secure token
    const token: ReputationToken = {
      tokenId,
      sourceIdentityId: this.hashIdentity(sourceIdentityId), // Hashed for privacy
      snapshot,
      proof,
      createdAt: timestamp,
      expiresAt: timestamp + this.TRANSFER_WINDOW,
      transferCount: 0,
      isActive: true,
      attestations: [],
      securityHash: this.generateSecurityHash(tokenId, snapshot, proof)
    };

    // Store in transfer queue
    this.transferQueue.set(tokenId, {
      token,
      status: 'pending',
      createdAt: timestamp
    });

    return token;
  }

  /**
   * Execute Reputation Transfer
   * Transfers reputation from source to target identity with validation
   */
  async executeReputationTransfer(
    tokenId: string,
    targetIdentityId: string,
    transferPolicy?: TransferPolicy
  ): Promise<TransferResult> {
    const pendingTransfer = this.transferQueue.get(tokenId);
    if (!pendingTransfer) {
      throw new Error('Transfer token not found');
    }

    const token = pendingTransfer.token;

    // Validate transfer eligibility
    const validation = await this.validateTransfer(token, targetIdentityId, transferPolicy);
    if (!validation.isValid) {
      return {
        success: false,
        reason: validation.reason,
        transferId: tokenId
      };
    }

    try {
      // Apply transfer policy (decay, filtering, etc.)
      const adjustedReputation = await this.applyTransferPolicy(
        token.snapshot,
        transferPolicy
      );

      // Create reputation entry for target
      await this.createReputationEntry(targetIdentityId, adjustedReputation, token);

      // Generate transfer attestation
      const attestation = await this.generateTransferAttestation(
        token,
        targetIdentityId,
        adjustedReputation
      );

      // Update token status
      token.transferCount += 1;
      token.attestations.push(attestation);

      // Archive completed transfer
      await this.archiveTransfer(tokenId, targetIdentityId, attestation);

      // Clean up transfer queue
      this.transferQueue.delete(tokenId);

      return {
        success: true,
        reason: 'Transfer completed successfully',
        transferId: tokenId,
        attestation,
        adjustedReputation
      };

    } catch (error) {
      console.error('Reputation transfer failed:', error);
      return {
        success: false,
        reason: `Transfer failed: ${error}`,
        transferId: tokenId
      };
    }
  }

  /**
   * Verify Reputation Attestation
   * Verifies the authenticity of a reputation transfer attestation
   */
  async verifyReputationAttestation(
    attestation: ReputationAttestation
  ): Promise<AttestationVerification> {
    try {
      // Verify cryptographic proof
      const proofValid = await zkArchitecture.verifyIdentityProof(
        attestation.proof,
        attestation.publicKey
      );

      if (!proofValid) {
        return {
          isValid: false,
          reason: 'Invalid cryptographic proof',
          confidence: 0
        };
      }

      // Verify attestation signature
      const signatureValid = await this.verifyAttestationSignature(attestation);
      if (!signatureValid) {
        return {
          isValid: false,
          reason: 'Invalid attestation signature',
          confidence: 0
        };
      }

      // Check attestation age
      const age = Date.now() - attestation.timestamp;
      const maxAge = 30 * 24 * 60 * 60 * 1000; // 30 days
      if (age > maxAge) {
        return {
          isValid: false,
          reason: 'Attestation too old',
          confidence: 0
        };
      }

      // Calculate confidence based on various factors
      const confidence = this.calculateAttestationConfidence(attestation);

      return {
        isValid: true,
        reason: 'Attestation verified successfully',
        confidence,
        details: {
          proofStrength: this.assessProofStrength(attestation.proof),
          reputationConsistency: await this.checkReputationConsistency(attestation),
          transferIntegrity: this.assessTransferIntegrity(attestation)
        }
      };

    } catch (error) {
      console.error('Attestation verification failed:', error);
      return {
        isValid: false,
        reason: `Verification error: ${error}`,
        confidence: 0
      };
    }
  }

  /**
   * Create Reputation Bridge
   * Creates a secure bridge for cross-platform reputation transfer
   */
  async createReputationBridge(
    sourceIdentityId: string,
    bridgeConfig: BridgeConfiguration
  ): Promise<ReputationBridge> {
    const bridgeId = randomBytes(16).toString('hex');
    const bridgeKey = randomBytes(32);

    // Create reputation summary for bridge
    const summary = await this.createBridgeSummary(sourceIdentityId, bridgeConfig.categories);

    // Generate bridge attestations from multiple sources
    const attestations = await this.generateBridgeAttestations(
      sourceIdentityId,
      summary,
      bridgeConfig.attestationRequirements
    );

    const bridge: ReputationBridge = {
      bridgeId,
      sourceIdentityHash: this.hashIdentity(sourceIdentityId),
      bridgeKey: bridgeKey.toString('hex'),
      summary,
      attestations,
      configuration: bridgeConfig,
      createdAt: Date.now(),
      expiresAt: Date.now() + (bridgeConfig.validityPeriod || 24 * 60 * 60 * 1000),
      isActive: true,
      usageCount: 0
    };

    return bridge;
  }

  /**
   * Import Reputation from Bridge
   * Imports reputation using a bridge from external systems
   */
  async importReputationFromBridge(
    bridgeId: string,
    bridgeKey: string,
    targetIdentityId: string
  ): Promise<ImportResult> {
    try {
      // Retrieve and validate bridge
      const bridge = await this.retrieveBridge(bridgeId, bridgeKey);
      if (!bridge) {
        return {
          success: false,
          reason: 'Invalid bridge credentials'
        };
      }

      // Check bridge validity
      if (Date.now() > bridge.expiresAt) {
        return {
          success: false,
          reason: 'Bridge has expired'
        };
      }

      // Verify bridge attestations
      const attestationResults = await Promise.all(
        bridge.attestations.map(att => this.verifyReputationAttestation(att))
      );

      const validAttestations = attestationResults.filter(result => result.isValid);
      const requiredAttestations = bridge.configuration.attestationRequirements.minAttestations;

      if (validAttestations.length < requiredAttestations) {
        return {
          success: false,
          reason: 'Insufficient valid attestations'
        };
      }

      // Calculate weighted reputation based on attestation confidence
      const weightedReputation = this.calculateWeightedReputation(
        bridge.summary,
        validAttestations
      );

      // Apply import policy (typically more conservative than transfers)
      const importPolicy: TransferPolicy = {
        decayFactor: 0.7, // Higher decay for external imports
        categoryFiltering: bridge.configuration.allowedCategories,
        minScore: 0.1,
        maxScore: 0.8 // Cap imported reputation
      };

      const adjustedReputation = await this.applyTransferPolicy(
        weightedReputation,
        importPolicy
      );

      // Create reputation entry
      await this.createReputationEntry(targetIdentityId, adjustedReputation, null, {
        source: 'bridge_import',
        bridgeId,
        attestationCount: validAttestations.length
      });

      // Update bridge usage
      bridge.usageCount += 1;

      return {
        success: true,
        reason: 'Reputation imported successfully',
        importedReputation: adjustedReputation,
        attestationCount: validAttestations.length
      };

    } catch (error) {
      console.error('Bridge import failed:', error);
      return {
        success: false,
        reason: `Import failed: ${error}`
      };
    }
  }

  /**
   * Generate Reputation Merkle Proof
   * Creates a Merkle tree proof for reputation verification
   */
  async generateReputationMerkleProof(
    identityId: string,
    specificClaims?: string[]
  ): Promise<MerkleProof> {
    const entries = this.reputationLedger.get(identityId) || [];
    
    if (entries.length === 0) {
      throw new Error('No reputation entries found');
    }

    // Create merkle tree of reputation claims
    const claims = specificClaims || this.extractAllClaims(entries);
    const merkleTree = await this.buildMerkleTree(claims, entries);

    return {
      root: merkleTree.root,
      proofs: merkleTree.proofs,
      claims,
      timestamp: Date.now()
    };
  }

  // Private helper methods
  private async createReputationSnapshot(
    identityId: string,
    reputationData: ReputationData
  ): Promise<ReputationSnapshot> {
    return {
      identityHash: this.hashIdentity(identityId),
      scores: { ...reputationData.scores },
      categories: { ...reputationData.categories },
      interactions: reputationData.interactions,
      trustLevel: reputationData.trustLevel,
      lastActivity: reputationData.lastActivity,
      dataIntegrityHash: this.generateDataIntegrityHash(reputationData)
    };
  }

  private async generateReputationProof(
    identityId: string,
    snapshot: ReputationSnapshot
  ): Promise<ZKProof> {
    const challenge = createHash('sha256')
      .update(JSON.stringify(snapshot))
      .digest('hex');

    // This would typically use the identity's private key
    // For now, we'll create a mock proof
    return {
      commitment: randomBytes(32).toString('hex'),
      response: randomBytes(32).toString('hex'),
      challenge,
      timestamp: Date.now(),
      proofType: 'reputation_ownership'
    };
  }

  private async validateTransfer(
    token: ReputationToken,
    targetIdentityId: string,
    policy?: TransferPolicy
  ): Promise<TransferValidation> {
    // Check token expiry
    if (Date.now() > token.expiresAt) {
      return { isValid: false, reason: 'Transfer token expired' };
    }

    // Check if token is active
    if (!token.isActive) {
      return { isValid: false, reason: 'Transfer token is inactive' };
    }

    // Check transfer limits
    const maxTransfers = policy?.maxTransfers || 1;
    if (token.transferCount >= maxTransfers) {
      return { isValid: false, reason: 'Maximum transfers exceeded' };
    }

    // Verify target identity is different from source
    const targetHash = this.hashIdentity(targetIdentityId);
    if (targetHash === token.sourceIdentityId) {
      return { isValid: false, reason: 'Cannot transfer to same identity' };
    }

    return { isValid: true, reason: 'Transfer validation passed' };
  }

  private async applyTransferPolicy(
    snapshot: ReputationSnapshot,
    policy?: TransferPolicy
  ): Promise<ReputationSnapshot> {
    if (!policy) {
      return snapshot; // No adjustments
    }

    const adjusted = { ...snapshot };

    // Apply decay factor
    if (policy.decayFactor && policy.decayFactor < 1) {
      Object.keys(adjusted.scores).forEach(key => {
        adjusted.scores[key] *= policy.decayFactor!;
      });

      Object.keys(adjusted.categories).forEach(key => {
        adjusted.categories[key] *= policy.decayFactor!;
      });
    }

    // Apply category filtering
    if (policy.categoryFiltering) {
      const allowedCategories = policy.categoryFiltering;
      Object.keys(adjusted.categories).forEach(key => {
        if (!allowedCategories.includes(key)) {
          delete adjusted.categories[key];
        }
      });
    }

    // Apply min/max score limits
    if (policy.minScore !== undefined || policy.maxScore !== undefined) {
      Object.keys(adjusted.scores).forEach(key => {
        if (policy.minScore !== undefined) {
          adjusted.scores[key] = Math.max(adjusted.scores[key], policy.minScore);
        }
        if (policy.maxScore !== undefined) {
          adjusted.scores[key] = Math.min(adjusted.scores[key], policy.maxScore);
        }
      });
    }

    // Recalculate data integrity hash
    adjusted.dataIntegrityHash = createHash('sha256')
      .update(JSON.stringify({ scores: adjusted.scores, categories: adjusted.categories }))
      .digest('hex');

    return adjusted;
  }

  private async createReputationEntry(
    identityId: string,
    reputation: ReputationSnapshot,
    sourceToken?: ReputationToken | null,
    metadata?: any
  ): Promise<void> {
    if (!this.reputationLedger.has(identityId)) {
      this.reputationLedger.set(identityId, []);
    }

    const entries = this.reputationLedger.get(identityId)!;
    
    const entry: ReputationEntry = {
      entryId: randomBytes(16).toString('hex'),
      reputation,
      sourceTokenId: sourceToken?.tokenId || null,
      timestamp: Date.now(),
      metadata: metadata || {}
    };

    entries.push(entry);
    
    // Keep only recent entries (last 100)
    if (entries.length > 100) {
      entries.splice(0, entries.length - 100);
    }
  }

  private generateSecurityHash(tokenId: string, snapshot: ReputationSnapshot, proof: ZKProof): string {
    return createHash('sha256')
      .update(tokenId + JSON.stringify(snapshot) + JSON.stringify(proof))
      .digest('hex');
  }

  private hashIdentity(identityId: string): string {
    return createHash('sha256').update(identityId).digest('hex');
  }

  private generateDataIntegrityHash(data: ReputationData): string {
    return createHash('sha256')
      .update(JSON.stringify({ scores: data.scores, categories: data.categories }))
      .digest('hex');
  }

  private async generateTransferAttestation(
    token: ReputationToken,
    targetIdentityId: string,
    adjustedReputation: ReputationSnapshot
  ): Promise<ReputationAttestation> {
    return {
      attestationId: randomBytes(16).toString('hex'),
      tokenId: token.tokenId,
      targetIdentityHash: this.hashIdentity(targetIdentityId),
      reputationHash: adjustedReputation.dataIntegrityHash,
      timestamp: Date.now(),
      proof: token.proof,
      publicKey: randomBytes(33).toString('hex'), // Mock public key
      signature: this.generateAttestationSignature(token, targetIdentityId, adjustedReputation)
    };
  }

  private generateAttestationSignature(
    token: ReputationToken,
    targetIdentityId: string,
    reputation: ReputationSnapshot
  ): string {
    const data = JSON.stringify({
      tokenId: token.tokenId,
      targetIdentityId: this.hashIdentity(targetIdentityId),
      reputation: reputation
    });

    return createHmac('sha256', 'attestation-key').update(data).digest('hex');
  }

  private async verifyAttestationSignature(attestation: ReputationAttestation): Promise<boolean> {
    // In a real implementation, this would verify the digital signature
    // For now, we'll do a basic format check
    return attestation.signature.length === 64; // HMAC SHA256 length
  }

  private calculateAttestationConfidence(attestation: ReputationAttestation): number {
    let confidence = 0.5; // Base confidence

    // Age factor (newer attestations are more reliable)
    const age = Date.now() - attestation.timestamp;
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
    const ageFactor = Math.max(0, 1 - age / maxAge);
    confidence += ageFactor * 0.3;

    // Proof strength (simplified)
    const proofStrength = this.assessProofStrength(attestation.proof);
    confidence += proofStrength * 0.2;

    return Math.min(1, confidence);
  }

  private assessProofStrength(proof: ZKProof): number {
    // Simplified proof strength assessment
    return proof.commitment.length === 64 && proof.response.length === 64 ? 1 : 0.5;
  }

  private async checkReputationConsistency(attestation: ReputationAttestation): Promise<number> {
    // Check if reputation values are within expected ranges
    return 0.8; // Mock consistency score
  }

  private assessTransferIntegrity(attestation: ReputationAttestation): number {
    // Assess the integrity of the transfer process
    return 0.9; // Mock integrity score
  }

  private async archiveTransfer(
    tokenId: string,
    targetIdentityId: string,
    attestation: ReputationAttestation
  ): Promise<void> {
    // Archive transfer for audit purposes
    console.log(`Archived transfer: ${tokenId} -> ${this.hashIdentity(targetIdentityId)}`);
  }

  private async createBridgeSummary(
    identityId: string,
    categories: string[]
  ): Promise<ReputationSnapshot> {
    // Create a summary of reputation for bridge usage
    const entries = this.reputationLedger.get(identityId) || [];
    
    if (entries.length === 0) {
      throw new Error('No reputation data available for bridge');
    }

    const latest = entries[entries.length - 1];
    const summary = { ...latest.reputation };

    // Filter to requested categories only
    const filteredCategories: Record<string, number> = {};
    categories.forEach(cat => {
      if (summary.categories[cat] !== undefined) {
        filteredCategories[cat] = summary.categories[cat];
      }
    });
    summary.categories = filteredCategories;

    return summary;
  }

  private async generateBridgeAttestations(
    identityId: string,
    summary: ReputationSnapshot,
    requirements: AttestationRequirements
  ): Promise<ReputationAttestation[]> {
    const attestations: ReputationAttestation[] = [];

    for (let i = 0; i < requirements.minAttestations; i++) {
      const attestation = await this.generateTransferAttestation(
        {
          tokenId: `bridge-${randomBytes(8).toString('hex')}`,
          sourceIdentityId: this.hashIdentity(identityId),
          snapshot: summary,
          proof: await this.generateReputationProof(identityId, summary),
          createdAt: Date.now(),
          expiresAt: Date.now() + 24 * 60 * 60 * 1000,
          transferCount: 0,
          isActive: true,
          attestations: [],
          securityHash: ''
        },
        identityId,
        summary
      );

      attestations.push(attestation);
    }

    return attestations;
  }

  private async retrieveBridge(bridgeId: string, bridgeKey: string): Promise<ReputationBridge | null> {
    // In a real implementation, this would retrieve from secure storage
    // For now, return null (bridge not found)
    return null;
  }

  private calculateWeightedReputation(
    summary: ReputationSnapshot,
    attestationResults: AttestationVerification[]
  ): ReputationSnapshot {
    const totalConfidence = attestationResults.reduce((sum, result) => sum + result.confidence, 0);
    const avgConfidence = totalConfidence / attestationResults.length;

    const weighted = { ...summary };
    
    // Apply confidence weighting
    Object.keys(weighted.scores).forEach(key => {
      weighted.scores[key] *= avgConfidence;
    });

    Object.keys(weighted.categories).forEach(key => {
      weighted.categories[key] *= avgConfidence;
    });

    return weighted;
  }

  private extractAllClaims(entries: ReputationEntry[]): string[] {
    const claims: string[] = [];
    
    entries.forEach(entry => {
      Object.keys(entry.reputation.categories).forEach(category => {
        claims.push(`${category}:${entry.reputation.categories[category]}`);
      });
    });

    return [...new Set(claims)]; // Remove duplicates
  }

  private async buildMerkleTree(claims: string[], entries: ReputationEntry[]): Promise<{
    root: string;
    proofs: string[];
  }> {
    // Simplified Merkle tree implementation
    const hashes = claims.map(claim => createHash('sha256').update(claim).digest('hex'));
    const root = createHash('sha256').update(hashes.join('')).digest('hex');

    return {
      root,
      proofs: hashes
    };
  }
}

// Type definitions
interface ReputationData {
  scores: Record<string, number>;
  categories: Record<string, number>;
  interactions: number;
  trustLevel: string;
  lastActivity: string;
}

interface ReputationSnapshot {
  identityHash: string;
  scores: Record<string, number>;
  categories: Record<string, number>;
  interactions: number;
  trustLevel: string;
  lastActivity: string;
  dataIntegrityHash: string;
}

interface ReputationToken {
  tokenId: string;
  sourceIdentityId: string;
  snapshot: ReputationSnapshot;
  proof: ZKProof;
  createdAt: number;
  expiresAt: number;
  transferCount: number;
  isActive: boolean;
  attestations: ReputationAttestation[];
  securityHash: string;
}

interface PendingTransfer {
  token: ReputationToken;
  status: 'pending' | 'completed' | 'failed';
  createdAt: number;
}

interface TransferPolicy {
  decayFactor?: number;
  categoryFiltering?: string[];
  minScore?: number;
  maxScore?: number;
  maxTransfers?: number;
}

interface TransferValidation {
  isValid: boolean;
  reason: string;
}

interface TransferResult {
  success: boolean;
  reason: string;
  transferId: string;
  attestation?: ReputationAttestation;
  adjustedReputation?: ReputationSnapshot;
}

interface ReputationAttestation {
  attestationId: string;
  tokenId: string;
  targetIdentityHash: string;
  reputationHash: string;
  timestamp: number;
  proof: ZKProof;
  publicKey: string;
  signature: string;
}

interface AttestationVerification {
  isValid: boolean;
  reason: string;
  confidence: number;
  details?: {
    proofStrength: number;
    reputationConsistency: number;
    transferIntegrity: number;
  };
}

interface ReputationEntry {
  entryId: string;
  reputation: ReputationSnapshot;
  sourceTokenId: string | null;
  timestamp: number;
  metadata: any;
}

interface BridgeConfiguration {
  categories: string[];
  validityPeriod?: number;
  attestationRequirements: AttestationRequirements;
  allowedCategories: string[];
}

interface AttestationRequirements {
  minAttestations: number;
  minConfidence: number;
}

interface ReputationBridge {
  bridgeId: string;
  sourceIdentityHash: string;
  bridgeKey: string;
  summary: ReputationSnapshot;
  attestations: ReputationAttestation[];
  configuration: BridgeConfiguration;
  createdAt: number;
  expiresAt: number;
  isActive: boolean;
  usageCount: number;
}

interface ImportResult {
  success: boolean;
  reason: string;
  importedReputation?: ReputationSnapshot;
  attestationCount?: number;
}

interface MerkleProof {
  root: string;
  proofs: string[];
  claims: string[];
  timestamp: number;
}

export const secureReputationTransfer = new SecureReputationTransfer();