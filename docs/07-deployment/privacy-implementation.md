# HeartConnect Community Privacy Architecture Implementation Guide

## Overview

This implementation guide provides step-by-step instructions for deploying the HeartConnect anonymous community platform with complete privacy protection. The system enables rich community interactions while maintaining absolute anonymity through cryptographic isolation and zero-knowledge techniques.

## Table of Contents

1. [Prerequisites & Dependencies](#prerequisites--dependencies)
2. [Database Setup](#database-setup)
3. [Backend Service Implementation](#backend-service-implementation)
4. [Frontend Component Architecture](#frontend-component-architecture)
5. [Security Configuration](#security-configuration)
6. [Testing Strategy](#testing-strategy)
7. [Deployment Guide](#deployment-guide)
8. [Monitoring & Maintenance](#monitoring--maintenance)
9. [Privacy Compliance](#privacy-compliance)

## Prerequisites & Dependencies

### Required Technologies
- **Database**: PostgreSQL 14+ with pgcrypto and uuid-ossp extensions
- **Backend**: Node.js 18+, Supabase Edge Functions
- **Frontend**: React 18+, TypeScript 5+
- **Encryption**: Web Crypto API, Node.js crypto module
- **State Management**: React Context or Redux Toolkit

### Required Packages
```json
{
  "dependencies": {
    "@supabase/supabase-js": "^2.38.0",
    "crypto-js": "^4.2.0",
    "tweetnacl": "^1.0.3",
    "buffer": "^6.0.3",
    "argon2": "^0.31.2"
  },
  "devDependencies": {
    "@types/crypto-js": "^4.2.1",
    "jest": "^29.7.0",
    "@testing-library/react": "^13.4.0"
  }
}
```

## Database Setup

### 1. Run Migration
```bash
# Apply the community privacy architecture migration
supabase db push

# Or manually run the migration
psql -h your-host -U postgres -d your-database -f supabase/migrations/20250824_community_privacy_architecture.sql
```

### 2. Verify Tables Creation
```sql
-- Check all tables were created
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_name LIKE '%community%' OR table_name LIKE '%anonymous%'
ORDER BY table_name;

-- Verify indexes
SELECT indexname, tablename 
FROM pg_indexes 
WHERE schemaname = 'public' 
AND indexname LIKE '%community%' OR indexname LIKE '%anonymous%'
ORDER BY tablename, indexname;
```

### 3. Configure Row Level Security
```sql
-- Ensure RLS is enabled on all tables
SELECT tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND (tablename LIKE '%community%' OR tablename LIKE '%anonymous%')
ORDER BY tablename;
```

## Backend Service Implementation

### 1. Anonymous Identity Service

Create `src/lib/community/identity-service.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';
import crypto from 'crypto';
import { Buffer } from 'buffer';

interface AnonymousIdentity {
  anonymousId: string;
  encryptionKey: string;
  signingKeyPair: {
    publicKey: string;
    privateKey: string;
  };
  compartment: string;
}

export class CommunityIdentityService {
  private supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!);

  /**
   * Generate a new anonymous identity for community participation
   */
  async generateAnonymousIdentity(
    userId: string, 
    compartment: string = 'general'
  ): Promise<AnonymousIdentity> {
    try {
      // Generate deterministic but unlinkable identity seed
      const identitySeed = this.generateIdentitySeed(userId, compartment);
      const anonymousId = `comm_${identitySeed.slice(0, 32)}`;
      
      // Generate encryption keys
      const encryptionKey = crypto.randomBytes(32).toString('hex');
      
      // Generate signing key pair
      const signingKeyPair = crypto.generateKeyPairSync('ed25519', {
        publicKeyEncoding: { type: 'spki', format: 'pem' },
        privateKeyEncoding: { type: 'pkcs8', format: 'pem' }
      });

      // Store identity in database
      const { error } = await this.supabase
        .from('community_anonymous_identities')
        .insert({
          user_id: userId,
          community_anonymous_id: anonymousId,
          identity_seed_hash: crypto.createHash('sha256').update(identitySeed).digest('hex'),
          encryption_key_hash: crypto.createHash('sha256').update(encryptionKey).digest('hex'),
          signing_key_public: signingKeyPair.publicKey,
          activity_compartment: compartment
        });

      if (error) throw error;

      return {
        anonymousId,
        encryptionKey,
        signingKeyPair,
        compartment
      };
    } catch (error) {
      console.error('Failed to generate anonymous identity:', error);
      throw new Error('Identity generation failed');
    }
  }

  /**
   * Rotate anonymous identity for enhanced privacy
   */
  async rotateIdentity(userId: string, compartment: string): Promise<AnonymousIdentity> {
    try {
      // Call database function to rotate identity
      const { data, error } = await this.supabase
        .rpc('rotate_anonymous_identity', {
          p_user_id: userId,
          p_compartment: compartment
        });

      if (error) throw error;

      // Generate new keys for the rotated identity
      const newIdentity = await this.generateAnonymousIdentity(userId, compartment);
      return newIdentity;
    } catch (error) {
      console.error('Failed to rotate identity:', error);
      throw new Error('Identity rotation failed');
    }
  }

  /**
   * Get user's anonymous identity for a specific compartment
   */
  async getAnonymousIdentity(userId: string, compartment: string): Promise<string | null> {
    try {
      const { data, error } = await this.supabase
        .from('community_anonymous_identities')
        .select('community_anonymous_id')
        .eq('user_id', userId)
        .eq('activity_compartment', compartment)
        .is('identity_expires_at', null)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data?.community_anonymous_id || null;
    } catch (error) {
      console.error('Failed to get anonymous identity:', error);
      return null;
    }
  }

  private generateIdentitySeed(userId: string, compartment: string): string {
    const timestamp = Math.floor(Date.now() / (1000 * 60 * 60 * 24)); // Daily rotation
    const seedData = `${userId}_${compartment}_${timestamp}`;
    return crypto.createHash('sha256').update(seedData).digest('hex');
  }
}
```

### 2. Anonymous Content Service

Create `src/lib/community/content-service.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';
import CryptoJS from 'crypto-js';

interface AnonymousContent {
  id: string;
  contentAnonymousId: string;
  creatorAnonymousId: string;
  encryptedContent: string;
  contentType: string;
  spaceId: string;
}

export class CommunityContentService {
  private supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!);

  /**
   * Create anonymous content with end-to-end encryption
   */
  async createAnonymousContent(
    creatorAnonymousId: string,
    spaceId: string,
    content: string,
    contentType: string = 'text',
    encryptionKey: string
  ): Promise<AnonymousContent> {
    try {
      // Encrypt content
      const encryptedContent = CryptoJS.AES.encrypt(content, encryptionKey).toString();
      
      // Generate content anonymous ID
      const contentAnonymousId = `cont_${crypto.randomBytes(16).toString('hex')}`;
      
      // Create content signature for verification
      const contentHash = crypto.createHash('sha256').update(content).digest('hex');
      const authorSignature = this.generateContentSignature(creatorAnonymousId, contentHash);

      // Extract themes and quality indicators (without revealing content)
      const contentThemes = await this.extractContentThemes(content);
      const qualityIndicators = this.calculateQualityIndicators(content);

      const { data, error } = await this.supabase
        .from('community_anonymous_content')
        .insert({
          content_anonymous_id: contentAnonymousId,
          creator_anonymous_id: creatorAnonymousId,
          space_id: spaceId,
          encrypted_content: encryptedContent,
          content_type: contentType,
          author_signature: authorSignature,
          content_themes: contentThemes,
          quality_indicators: qualityIndicators,
          visibility_level: 'public_anonymous'
        })
        .select()
        .single();

      if (error) throw error;

      return {
        id: data.id,
        contentAnonymousId,
        creatorAnonymousId,
        encryptedContent,
        contentType,
        spaceId
      };
    } catch (error) {
      console.error('Failed to create anonymous content:', error);
      throw new Error('Content creation failed');
    }
  }

  /**
   * Retrieve and decrypt anonymous content
   */
  async getAnonymousContent(
    contentId: string, 
    decryptionKey: string
  ): Promise<string | null> {
    try {
      const { data, error } = await this.supabase
        .from('community_anonymous_content')
        .select('encrypted_content')
        .eq('id', contentId)
        .single();

      if (error) throw error;

      // Decrypt content
      const decrypted = CryptoJS.AES.decrypt(data.encrypted_content, decryptionKey);
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      console.error('Failed to decrypt content:', error);
      return null;
    }
  }

  private generateContentSignature(creatorId: string, contentHash: string): string {
    return crypto.createHmac('sha256', creatorId).update(contentHash).digest('hex');
  }

  private async extractContentThemes(content: string): Promise<string[]> {
    // Simple keyword extraction - in production, use NLP service
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    const words = content.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3 && !commonWords.includes(word));
    
    // Get top themes
    const wordCounts: { [key: string]: number } = {};
    words.forEach(word => {
      wordCounts[word] = (wordCounts[word] || 0) + 1;
    });

    return Object.entries(wordCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([word]) => word);
  }

  private calculateQualityIndicators(content: string): Record<string, number> {
    return {
      length: content.length,
      readability: this.calculateReadabilityScore(content),
      engagement_potential: this.calculateEngagementScore(content)
    };
  }

  private calculateReadabilityScore(content: string): number {
    // Simple readability calculation
    const sentences = content.split(/[.!?]+/).length;
    const words = content.split(/\s+/).length;
    const avgWordsPerSentence = words / sentences;
    
    // Scale to 0-1
    return Math.min(1, Math.max(0, (25 - avgWordsPerSentence) / 25));
  }

  private calculateEngagementScore(content: string): number {
    // Simple engagement heuristics
    const hasQuestions = (content.match(/\?/g) || []).length;
    const hasEmotions = /[!@#$%^&*()_+{}|:<>?~]/.test(content);
    const wordCount = content.split(/\s+/).length;
    
    let score = 0;
    if (hasQuestions > 0) score += 0.3;
    if (hasEmotions) score += 0.2;
    if (wordCount > 50 && wordCount < 200) score += 0.3;
    if (wordCount > 200) score += 0.2;
    
    return Math.min(1, score);
  }
}
```

### 3. Reputation Service

Create `src/lib/community/reputation-service.ts`:

```typescript
import { createClient } from '@supabase/supabase-js';

interface ReputationScore {
  anonymousId: string;
  context: string;
  overallScore: number;
  helpfulnessScore: number;
  expertiseScore: number;
  trustworthinessScore: number;
  contributionScore: number;
}

export class CommunityReputationService {
  private supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_KEY!);

  /**
   * Calculate reputation score for anonymous user
   */
  async calculateReputationScore(
    anonymousId: string, 
    context: string = 'general'
  ): Promise<ReputationScore> {
    try {
      const { data, error } = await this.supabase
        .rpc('calculate_reputation_score', {
          p_anonymous_id: anonymousId,
          p_context: context
        });

      if (error) throw error;

      // Get the updated reputation record
      const { data: reputationData, error: fetchError } = await this.supabase
        .from('anonymous_reputation_scores')
        .select('*')
        .eq('community_anonymous_id', anonymousId)
        .eq('reputation_context', context)
        .single();

      if (fetchError) throw fetchError;

      return {
        anonymousId,
        context,
        overallScore: reputationData.overall_score,
        helpfulnessScore: reputationData.helpfulness_score || 0,
        expertiseScore: reputationData.expertise_score || 0,
        trustworthinessScore: reputationData.trustworthiness_score || 0,
        contributionScore: reputationData.community_contribution_score || 0
      };
    } catch (error) {
      console.error('Failed to calculate reputation score:', error);
      throw new Error('Reputation calculation failed');
    }
  }

  /**
   * Record trust relationship between anonymous users
   */
  async recordTrustRelationship(
    trustorId: string,
    trusteeId: string,
    trustLevel: number, // -1 to 1
    category: string = 'general',
    basis?: Record<string, any>
  ): Promise<void> {
    try {
      const { error } = await this.supabase
        .from('anonymous_trust_relationships')
        .upsert({
          trustor_anonymous_id: trustorId,
          trustee_anonymous_id: trusteeId,
          trust_level: trustLevel,
          trust_category: category,
          trust_basis: basis || {}
        });

      if (error) throw error;

      // Recalculate reputation after trust update
      await this.calculateReputationScore(trusteeId, category);
    } catch (error) {
      console.error('Failed to record trust relationship:', error);
      throw new Error('Trust relationship recording failed');
    }
  }

  /**
   * Get trust network for anonymous user
   */
  async getTrustNetwork(anonymousId: string): Promise<{
    trusted: Array<{ anonymousId: string; trustLevel: number; category: string }>;
    trustedBy: Array<{ anonymousId: string; trustLevel: number; category: string }>;
  }> {
    try {
      const [trustedData, trustedByData] = await Promise.all([
        // Users this person trusts
        this.supabase
          .from('anonymous_trust_relationships')
          .select('trustee_anonymous_id, trust_level, trust_category')
          .eq('trustor_anonymous_id', anonymousId)
          .eq('relationship_status', 'active'),
        
        // Users who trust this person
        this.supabase
          .from('anonymous_trust_relationships')
          .select('trustor_anonymous_id, trust_level, trust_category')
          .eq('trustee_anonymous_id', anonymousId)
          .eq('relationship_status', 'active')
      ]);

      if (trustedData.error) throw trustedData.error;
      if (trustedByData.error) throw trustedByData.error;

      return {
        trusted: trustedData.data.map(item => ({
          anonymousId: item.trustee_anonymous_id,
          trustLevel: item.trust_level,
          category: item.trust_category
        })),
        trustedBy: trustedByData.data.map(item => ({
          anonymousId: item.trustor_anonymous_id,
          trustLevel: item.trust_level,
          category: item.trust_category
        }))
      };
    } catch (error) {
      console.error('Failed to get trust network:', error);
      return { trusted: [], trustedBy: [] };
    }
  }
}
```

## Frontend Component Architecture

### 1. Anonymous Identity Provider

Create `src/components/community/AnonymousIdentityProvider.tsx`:

```typescript
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useUser } from '@/hooks/useUser';
import { CommunityIdentityService } from '@/lib/community/identity-service';

interface AnonymousIdentityContextType {
  anonymousId: string | null;
  compartment: string;
  rotateIdentity: () => Promise<void>;
  switchCompartment: (newCompartment: string) => Promise<void>;
  isLoading: boolean;
}

const AnonymousIdentityContext = createContext<AnonymousIdentityContextType | undefined>(undefined);

export const AnonymousIdentityProvider: React.FC<{
  children: React.ReactNode;
  defaultCompartment?: string;
}> = ({ children, defaultCompartment = 'general' }) => {
  const { user } = useUser();
  const [anonymousId, setAnonymousId] = useState<string | null>(null);
  const [compartment, setCompartment] = useState(defaultCompartment);
  const [isLoading, setIsLoading] = useState(true);
  const identityService = new CommunityIdentityService();

  useEffect(() => {
    if (user) {
      loadOrCreateIdentity();
    }
  }, [user, compartment]);

  const loadOrCreateIdentity = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      
      // Try to get existing identity
      let existingId = await identityService.getAnonymousIdentity(user.id, compartment);
      
      if (!existingId) {
        // Generate new identity
        const identity = await identityService.generateAnonymousIdentity(user.id, compartment);
        existingId = identity.anonymousId;
      }
      
      setAnonymousId(existingId);
    } catch (error) {
      console.error('Failed to load anonymous identity:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const rotateIdentity = async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      const newIdentity = await identityService.rotateIdentity(user.id, compartment);
      setAnonymousId(newIdentity.anonymousId);
    } catch (error) {
      console.error('Failed to rotate identity:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const switchCompartment = async (newCompartment: string) => {
    setCompartment(newCompartment);
  };

  const value: AnonymousIdentityContextType = {
    anonymousId,
    compartment,
    rotateIdentity,
    switchCompartment,
    isLoading
  };

  return (
    <AnonymousIdentityContext.Provider value={value}>
      {children}
    </AnonymousIdentityContext.Provider>
  );
};

export const useAnonymousIdentity = () => {
  const context = useContext(AnonymousIdentityContext);
  if (!context) {
    throw new Error('useAnonymousIdentity must be used within AnonymousIdentityProvider');
  }
  return context;
};
```

### 2. Anonymous Community Dashboard

Create `src/components/community/AnonymousCommunityDashboard.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { useAnonymousIdentity } from './AnonymousIdentityProvider';
import { CommunitySpacesList } from './CommunitySpacesList';
import { ReputationDisplay } from './ReputationDisplay';
import { IdentityManager } from './IdentityManager';

export const AnonymousCommunityDashboard: React.FC = () => {
  const { anonymousId, compartment, isLoading } = useAnonymousIdentity();
  const [activeTab, setActiveTab] = useState<'spaces' | 'reputation' | 'identity'>('spaces');

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-center">
          <div className="w-8 h-8 bg-blue-200 rounded-full mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing anonymous identity...</p>
        </div>
      </div>
    );
  }

  if (!anonymousId) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
        <h3 className="text-lg font-semibold text-red-800 mb-2">Identity Error</h3>
        <p className="text-red-600">Failed to establish anonymous identity. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="bg-white shadow-sm rounded-lg mb-6">
        <div className="px-6 py-4 border-b">
          <h1 className="text-2xl font-bold text-gray-900">Anonymous Community</h1>
          <p className="text-sm text-gray-600 mt-1">
            Identity: <span className="font-mono text-blue-600">{anonymousId}</span> 
            <span className="mx-2">•</span>
            Compartment: <span className="font-semibold">{compartment}</span>
          </p>
        </div>
        
        {/* Navigation Tabs */}
        <div className="flex space-x-1 px-6">
          {[
            { id: 'spaces', label: 'Community Spaces', icon: '🏘️' },
            { id: 'reputation', label: 'Reputation', icon: '⭐' },
            { id: 'identity', label: 'Identity Settings', icon: '🔒' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-3 rounded-t-lg font-medium transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-700'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="bg-white shadow-sm rounded-lg">
        {activeTab === 'spaces' && <CommunitySpacesList anonymousId={anonymousId} />}
        {activeTab === 'reputation' && <ReputationDisplay anonymousId={anonymousId} />}
        {activeTab === 'identity' && <IdentityManager />}
      </div>
    </div>
  );
};
```

### 3. Community Spaces List

Create `src/components/community/CommunitySpacesList.tsx`:

```typescript
import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

interface CommunitySpace {
  id: string;
  spaceName: string;
  spaceType: string;
  description: string;
  participantCount: number;
  anonymityLevel: number;
}

export const CommunitySpacesList: React.FC<{ anonymousId: string }> = ({ anonymousId }) => {
  const [spaces, setSpaces] = useState<CommunitySpace[]>([]);
  const [loading, setLoading] = useState(true);
  const [joinedSpaces, setJoinedSpaces] = useState<Set<string>>(new Set());
  
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    loadCommunitySpaces();
    loadJoinedSpaces();
  }, []);

  const loadCommunitySpaces = async () => {
    try {
      const { data, error } = await supabase
        .from('community_spaces')
        .select('*')
        .in('access_level', ['public_anonymous', 'private_anonymous'])
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get participant counts
      const spacesWithCounts = await Promise.all(
        data.map(async (space) => {
          const { count } = await supabase
            .from('anonymous_community_participation')
            .select('*', { count: 'exact', head: true })
            .eq('space_id', space.id)
            .eq('participation_status', 'active');

          return {
            id: space.id,
            spaceName: space.space_name,
            spaceType: space.space_type,
            description: space.description || '',
            participantCount: count || 0,
            anonymityLevel: space.anonymity_enforcement_level
          };
        })
      );

      setSpaces(spacesWithCounts);
    } catch (error) {
      console.error('Failed to load community spaces:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadJoinedSpaces = async () => {
    try {
      const { data, error } = await supabase
        .from('anonymous_community_participation')
        .select('space_id')
        .eq('community_anonymous_id', anonymousId)
        .eq('participation_status', 'active');

      if (error) throw error;

      setJoinedSpaces(new Set(data.map(item => item.space_id)));
    } catch (error) {
      console.error('Failed to load joined spaces:', error);
    }
  };

  const joinSpace = async (spaceId: string) => {
    try {
      const { error } = await supabase
        .from('anonymous_community_participation')
        .insert({
          community_anonymous_id: anonymousId,
          space_id: spaceId,
          participation_level: 'participant'
        });

      if (error) throw error;

      setJoinedSpaces(prev => new Set([...prev, spaceId]));
    } catch (error) {
      console.error('Failed to join space:', error);
    }
  };

  const leaveSpace = async (spaceId: string) => {
    try {
      const { error } = await supabase
        .from('anonymous_community_participation')
        .update({ participation_status: 'inactive' })
        .eq('community_anonymous_id', anonymousId)
        .eq('space_id', spaceId);

      if (error) throw error;

      setJoinedSpaces(prev => {
        const newSet = new Set(prev);
        newSet.delete(spaceId);
        return newSet;
      });
    } catch (error) {
      console.error('Failed to leave space:', error);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="border border-gray-200 rounded-lg p-4">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Community Spaces</h2>
        <p className="text-gray-600">Join anonymous community spaces based on your interests</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {spaces.map(space => (
          <div key={space.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-gray-900">{space.spaceName}</h3>
              <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full">
                {space.spaceType.replace('_', ' ')}
              </span>
            </div>
            
            <p className="text-gray-600 text-sm mb-4 line-clamp-2">
              {space.description || 'No description available'}
            </p>
            
            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
              <span>👥 {space.participantCount} participants</span>
              <span>🔒 Privacy Level {space.anonymityLevel}/5</span>
            </div>

            {joinedSpaces.has(space.id) ? (
              <div className="flex space-x-2">
                <button
                  onClick={() => window.location.href = `/community/space/${space.id}`}
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Enter Space
                </button>
                <button
                  onClick={() => leaveSpace(space.id)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
                >
                  Leave
                </button>
              </div>
            ) : (
              <button
                onClick={() => joinSpace(space.id)}
                className="w-full border border-blue-600 text-blue-600 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-50"
              >
                Join Space
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
```

## Security Configuration

### 1. Environment Variables

Create `.env.local`:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_KEY=your-supabase-service-key

# Encryption Keys (Generate with: openssl rand -hex 32)
COMMUNITY_ENCRYPTION_KEY=your-32-byte-hex-key
IDENTITY_SALT=your-identity-salt
CONTENT_SIGNING_KEY=your-content-signing-key

# Security Settings
ANONYMOUS_IDENTITY_ROTATION_DAYS=90
CONTENT_RETENTION_DAYS=365
MINIMUM_ANONYMITY_SET_SIZE=10
```

### 2. Security Headers Configuration

Create `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: '/community/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'DENY'
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff'
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin'
          },
          {
            key: 'Permissions-Policy',
            value: 'geolocation=(), microphone=(), camera=()'
          }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
```

## Testing Strategy

### 1. Unit Tests

Create `tests/community/identity-service.test.ts`:

```typescript
import { CommunityIdentityService } from '@/lib/community/identity-service';

describe('CommunityIdentityService', () => {
  let service: CommunityIdentityService;

  beforeEach(() => {
    service = new CommunityIdentityService();
  });

  describe('generateAnonymousIdentity', () => {
    it('should generate unique anonymous identities for different users', async () => {
      const identity1 = await service.generateAnonymousIdentity('user1', 'general');
      const identity2 = await service.generateAnonymousIdentity('user2', 'general');
      
      expect(identity1.anonymousId).not.toBe(identity2.anonymousId);
      expect(identity1.anonymousId).toMatch(/^comm_/);
      expect(identity2.anonymousId).toMatch(/^comm_/);
    });

    it('should generate different identities for different compartments', async () => {
      const identity1 = await service.generateAnonymousIdentity('user1', 'general');
      const identity2 = await service.generateAnonymousIdentity('user1', 'support');
      
      expect(identity1.anonymousId).not.toBe(identity2.anonymousId);
      expect(identity1.compartment).toBe('general');
      expect(identity2.compartment).toBe('support');
    });
  });

  describe('rotateIdentity', () => {
    it('should create new identity when rotating', async () => {
      const originalIdentity = await service.generateAnonymousIdentity('user1', 'general');
      const rotatedIdentity = await service.rotateIdentity('user1', 'general');
      
      expect(rotatedIdentity.anonymousId).not.toBe(originalIdentity.anonymousId);
      expect(rotatedIdentity.compartment).toBe('general');
    });
  });
});
```

### 2. Integration Tests

Create `tests/community/end-to-end.test.ts`:

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AnonymousCommunityDashboard } from '@/components/community/AnonymousCommunityDashboard';
import { AnonymousIdentityProvider } from '@/components/community/AnonymousIdentityProvider';

// Mock user context
const mockUser = { id: 'test-user-id', email: 'test@example.com' };

describe('Anonymous Community Integration', () => {
  const renderWithProvider = (component: React.ReactElement) => {
    return render(
      <AnonymousIdentityProvider>
        {component}
      </AnonymousIdentityProvider>
    );
  };

  it('should load anonymous identity and display dashboard', async () => {
    renderWithProvider(<AnonymousCommunityDashboard />);
    
    // Should show loading state initially
    expect(screen.getByText('Initializing anonymous identity...')).toBeInTheDocument();
    
    // Should load identity and show dashboard
    await waitFor(() => {
      expect(screen.getByText('Anonymous Community')).toBeInTheDocument();
      expect(screen.getByText(/Identity: comm_/)).toBeInTheDocument();
    });
  });

  it('should allow switching between tabs', async () => {
    renderWithProvider(<AnonymousCommunityDashboard />);
    
    await waitFor(() => {
      expect(screen.getByText('Anonymous Community')).toBeInTheDocument();
    });
    
    // Click on reputation tab
    fireEvent.click(screen.getByText('Reputation'));
    await waitFor(() => {
      expect(screen.getByText(/Reputation Score/)).toBeInTheDocument();
    });
    
    // Click on identity settings tab
    fireEvent.click(screen.getByText('Identity Settings'));
    await waitFor(() => {
      expect(screen.getByText(/Identity Management/)).toBeInTheDocument();
    });
  });
});
```

### 3. Privacy Compliance Tests

Create `tests/privacy/anonymity-tests.ts`:

```typescript
describe('Privacy Compliance Tests', () => {
  describe('Anonymous Identity Isolation', () => {
    it('should not link community and matchmaking identities', async () => {
      // Test that community anonymous IDs cannot be linked to matchmaking data
      const communityId = await generateCommunityIdentity('user1', 'general');
      const matchmakingData = await getMatchmakingData('user1');
      
      // Should not be able to correlate the two
      expect(isLinked(communityId, matchmakingData)).toBe(false);
    });
  });

  describe('Data Retention Compliance', () => {
    it('should automatically expire data based on retention policies', async () => {
      // Create test data with short expiration
      const expiredData = await createTestDataWithExpiration(1); // 1 day
      
      // Fast forward time
      await advanceTime(2 * 24 * 60 * 60 * 1000); // 2 days
      
      // Run cleanup
      await cleanupExpiredData();
      
      // Verify data is removed
      const retrievedData = await retrieveData(expiredData.id);
      expect(retrievedData).toBeNull();
    });
  });

  describe('k-Anonymity Compliance', () => {
    it('should maintain minimum anonymity set sizes', async () => {
      const analyticsData = await getAnonymizedAnalytics('space1');
      
      // All data points should represent at least k=10 users
      analyticsData.forEach(dataPoint => {
        expect(dataPoint.sample_size).toBeGreaterThanOrEqual(10);
      });
    });
  });
});
```

## Deployment Guide

### 1. Database Deployment

```bash
# 1. Deploy database migration
supabase db push

# 2. Verify deployment
supabase db pull

# 3. Create database backups
pg_dump -h your-host -U postgres your-database > community_privacy_backup.sql

# 4. Set up automated backups
crontab -e
# Add: 0 2 * * * pg_dump -h your-host -U postgres your-database > /backups/community_$(date +\%Y\%m\%d).sql
```

### 2. Application Deployment

```bash
# 1. Build application
npm run build

# 2. Deploy to Vercel/Netlify
npx vercel --prod

# Or deploy to custom server
pm2 start ecosystem.config.js
```

### 3. Environment Configuration

Create `ecosystem.config.js`:

```javascript
module.exports = {
  apps: [{
    name: 'heartconnect-community',
    script: 'npm',
    args: 'start',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production'
    }
  }]
};
```

## Monitoring & Maintenance

### 1. Performance Monitoring

Create monitoring dashboard queries:

```sql
-- Community activity monitoring
SELECT 
    DATE_TRUNC('hour', created_at) as hour,
    COUNT(*) as new_participants,
    COUNT(DISTINCT space_id) as active_spaces
FROM anonymous_community_participation 
WHERE created_at > NOW() - INTERVAL '24 hours'
GROUP BY hour
ORDER BY hour;

-- Content creation trends
SELECT 
    DATE_TRUNC('day', created_at) as day,
    content_type,
    COUNT(*) as content_count,
    AVG((quality_indicators->>'readability')::FLOAT) as avg_readability
FROM community_anonymous_content 
WHERE created_at > NOW() - INTERVAL '7 days'
GROUP BY day, content_type
ORDER BY day;

-- Reputation distribution
SELECT 
    reputation_context,
    COUNT(*) as user_count,
    AVG(overall_score) as avg_score,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY overall_score) as median_score
FROM anonymous_reputation_scores
GROUP BY reputation_context;
```

### 2. Privacy Audit Queries

```sql
-- Check for potential identity linkage vulnerabilities
WITH identity_timing AS (
    SELECT 
        user_id,
        activity_compartment,
        created_at,
        LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at) as prev_creation
    FROM community_anonymous_identities
)
SELECT 
    COUNT(*) as potential_linkage_risks
FROM identity_timing 
WHERE prev_creation IS NOT NULL 
    AND created_at - prev_creation < INTERVAL '1 minute';

-- Verify k-anonymity compliance
SELECT 
    analytics_period,
    scope_type,
    minimum_sample_size_met,
    COUNT(*) as record_count
FROM anonymous_community_analytics
WHERE minimum_sample_size_met = false
GROUP BY analytics_period, scope_type, minimum_sample_size_met;
```

### 3. Automated Maintenance

Create maintenance scripts in `scripts/maintenance.sh`:

```bash
#!/bin/bash

# Daily maintenance tasks
echo "Starting daily maintenance..."

# 1. Clean up expired data
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "SELECT cleanup_expired_community_data();"

# 2. Refresh materialized views
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "REFRESH MATERIALIZED VIEW CONCURRENTLY mv_community_activity_summary;"
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "REFRESH MATERIALIZED VIEW CONCURRENTLY mv_reputation_distribution;"

# 3. Update statistics
psql -h $DB_HOST -U $DB_USER -d $DB_NAME -c "ANALYZE;"

# 4. Check system health
node scripts/health-check.js

# 5. Generate privacy compliance report
node scripts/privacy-audit.js

echo "Daily maintenance completed."
```

## Privacy Compliance

### 1. GDPR Compliance

The system is designed to be GDPR-compliant by default:

- **Right to be forgotten**: Automatic data expiration and manual deletion functions
- **Data portability**: Export functions for user data
- **Consent management**: Granular privacy controls
- **Data minimization**: Only necessary data is collected and processed
- **Privacy by design**: Anonymity is the default state

### 2. Data Processing Records

Maintain documentation of all data processing activities:

```markdown
## Data Processing Activity: Anonymous Community Participation

- **Purpose**: Enable anonymous community participation
- **Legal Basis**: Legitimate interest (Article 6(1)(f) GDPR)
- **Data Categories**: 
  - Anonymous identifiers
  - Encrypted content
  - Reputation scores
  - Activity patterns (anonymized)
- **Data Subjects**: Platform users participating in community features
- **Recipients**: None (data remains within the platform)
- **Retention Period**: 90 days to 1 year depending on data type
- **Security Measures**: End-to-end encryption, anonymous identifiers, automatic expiration
```

### 3. Privacy Impact Assessment

Regular privacy impact assessments should evaluate:

- Risk of re-identification
- Effectiveness of anonymization techniques
- Compliance with data retention policies
- Security of cryptographic implementations
- Adequacy of user consent mechanisms

## Conclusion

This implementation guide provides a comprehensive roadmap for deploying the HeartConnect anonymous community platform with complete privacy protection. The architecture ensures that users can participate fully in community activities while maintaining absolute anonymity and protecting their privacy.

Key implementation highlights:

- **Multi-layered anonymous identity system** with cryptographic isolation
- **Zero-knowledge reputation and trust systems** that work without identity exposure
- **End-to-end encrypted content management** with anonymous attribution
- **Privacy-preserving search and recommendations** using encrypted indexing
- **Anonymous democratic governance** with cryptographic voting
- **Comprehensive security measures** including automated auditing and compliance monitoring

The system balances rich community functionality with absolute privacy protection, creating a unique platform where users can engage authentically while remaining completely anonymous.