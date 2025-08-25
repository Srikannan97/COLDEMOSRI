import { describe, it, expect, beforeEach, afterEach, jest } from '@jest/globals';
import { supabase } from '../../src/lib/database';
import { ResourceMarketplace } from '../../src/lib/marketplace/resource-marketplace';
import { PaymentProcessor } from '../../src/lib/marketplace/payment-processor';
import { ReviewSystem } from '../../src/lib/marketplace/review-system';
import { RevenueSharing } from '../../src/lib/marketplace/revenue-sharing';
import { SearchDiscovery } from '../../src/lib/marketplace/search-discovery';
import Stripe from 'stripe';

// Mock dependencies
jest.mock('../../src/lib/database');
jest.mock('stripe');

interface MarketplaceResource {
  id: string;
  title: string;
  description: string;
  type: 'worksheet' | 'guide' | 'assessment' | 'video' | 'audio' | 'template' | 'course';
  category: 'therapy-tools' | 'self-help' | 'assessment' | 'educational' | 'wellness';
  price: number;
  currency: 'USD';
  creator_id: string;
  creator_type: 'coach' | 'therapist' | 'organization';
  file_url: string;
  preview_url?: string;
  thumbnail_url?: string;
  tags: string[];
  license_type: 'single-use' | 'multi-use' | 'unlimited' | 'subscription';
  usage_restrictions?: string[];
  average_rating: number;
  review_count: number;
  download_count: number;
  revenue_generated: number;
  status: 'draft' | 'pending_review' | 'approved' | 'rejected' | 'archived';
  created_at: string;
  updated_at: string;
  metadata?: ResourceMetadata;
}

interface ResourceMetadata {
  duration_minutes?: number;
  page_count?: number;
  file_size_mb: number;
  format: string;
  language: string;
  difficulty_level: 'beginner' | 'intermediate' | 'advanced';
  target_audience: string[];
  prerequisites?: string[];
}

interface Transaction {
  id: string;
  buyer_id: string;
  seller_id: string;
  resource_id: string;
  amount: number;
  currency: 'USD';
  payment_method: 'card' | 'paypal' | 'apple_pay' | 'google_pay';
  payment_intent_id: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded' | 'disputed';
  commission_rate: number;
  platform_fee: number;
  seller_earnings: number;
  license_key?: string;
  download_url?: string;
  expires_at?: string;
  created_at: string;
  updated_at: string;
}

interface Review {
  id: string;
  resource_id: string;
  buyer_id: string;
  transaction_id: string;
  rating: number;
  title?: string;
  content?: string;
  helpful_count: number;
  verified_purchase: boolean;
  created_at: string;
  updated_at: string;
  response?: ReviewResponse;
}

interface ReviewResponse {
  id: string;
  creator_id: string;
  content: string;
  created_at: string;
}

describe('Marketplace Functionality - Resource Transactions', () => {
  let marketplace: ResourceMarketplace;
  let paymentProcessor: PaymentProcessor;
  let reviewSystem: ReviewSystem;
  let revenueSharing: RevenueSharing;
  let searchDiscovery: SearchDiscovery;
  let mockStripe: jest.Mocked<Stripe>;

  const mockBuyer = {
    id: 'buyer-123',
    email: 'buyer@example.com',
    stripe_customer_id: 'cus_buyer123'
  };

  const mockSeller = {
    id: 'seller-456',
    email: 'creator@example.com',
    stripe_account_id: 'acct_seller456'
  };

  const mockResource: MarketplaceResource = {
    id: 'resource-123',
    title: 'Couples Communication Workbook',
    description: 'Interactive exercises for improving communication between partners',
    type: 'worksheet',
    category: 'therapy-tools',
    price: 29.99,
    currency: 'USD',
    creator_id: mockSeller.id,
    creator_type: 'therapist',
    file_url: 'storage/resources/communication-workbook.pdf',
    preview_url: 'storage/previews/communication-workbook-preview.pdf',
    thumbnail_url: 'storage/thumbnails/communication-workbook.jpg',
    tags: ['couples', 'communication', 'relationship', 'therapy'],
    license_type: 'single-use',
    average_rating: 4.7,
    review_count: 23,
    download_count: 156,
    revenue_generated: 4679.44,
    status: 'approved',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-20T14:30:00Z',
    metadata: {
      page_count: 45,
      file_size_mb: 2.3,
      format: 'PDF',
      language: 'English',
      difficulty_level: 'intermediate',
      target_audience: ['couples', 'therapists', 'coaches']
    }
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockStripe = new Stripe('test_key', { apiVersion: '2024-06-20' }) as jest.Mocked<Stripe>;
    marketplace = new ResourceMarketplace();
    paymentProcessor = new PaymentProcessor(mockStripe);
    reviewSystem = new ReviewSystem();
    revenueSharing = new RevenueSharing();
    searchDiscovery = new SearchDiscovery();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Resource Upload and Management', () => {
    it('should upload and validate new resource', async () => {
      const resourceData: Omit<MarketplaceResource, 'id' | 'created_at' | 'updated_at' | 'average_rating' | 'review_count' | 'download_count' | 'revenue_generated'> = {
        title: 'Anxiety Management Toolkit',
        description: 'Comprehensive toolkit with exercises and strategies',
        type: 'guide',
        category: 'self-help',
        price: 19.99,
        currency: 'USD',
        creator_id: mockSeller.id,
        creator_type: 'therapist',
        file_url: 'temp/anxiety-toolkit.pdf',
        tags: ['anxiety', 'coping', 'mental-health'],
        license_type: 'multi-use',
        status: 'pending_review',
        metadata: {
          page_count: 32,
          file_size_mb: 1.8,
          format: 'PDF',
          language: 'English',
          difficulty_level: 'beginner',
          target_audience: ['individuals', 'therapists']
        }
      };

      const mockInsert = jest.spyOn(supabase.from('marketplace_resources'), 'insert')
        .mockResolvedValue({
          data: [{ id: 'resource-new', ...resourceData }],
          error: null
        } as any);

      // Mock file validation
      const mockValidateFile = jest.spyOn(marketplace, 'validateResourceFile')
        .mockResolvedValue({
          valid: true,
          fileSize: 1.8,
          contentType: 'application/pdf',
          virusScanClean: true
        });

      const result = await marketplace.uploadResource(resourceData);

      expect(mockValidateFile).toHaveBeenCalledWith('temp/anxiety-toolkit.pdf');
      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        title: 'Anxiety Management Toolkit',
        status: 'pending_review'
      }));
      expect(result.id).toBe('resource-new');
    });

    it('should handle resource moderation and approval workflow', async () => {
      const resourceId = 'resource-pending';
      const moderationResult = {
        approved: true,
        feedback: 'High-quality content, well-structured',
        moderator_id: 'mod-123',
        content_rating: 'appropriate',
        quality_score: 8.5
      };

      const mockUpdate = jest.spyOn(supabase.from('marketplace_resources'), 'update')
        .mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: [{ id: resourceId, status: 'approved' }],
            error: null
          })
        } as any);

      const result = await marketplace.moderateResource(resourceId, moderationResult);

      expect(mockUpdate).toHaveBeenCalledWith({
        status: 'approved',
        moderation_feedback: moderationResult.feedback,
        moderation_date: expect.any(String),
        moderator_id: 'mod-123'
      });
      expect(result.status).toBe('approved');
    });

    it('should generate secure preview URLs', async () => {
      const resourceId = 'resource-123';
      const userId = 'visitor-789';

      const previewUrl = await marketplace.generatePreviewUrl(resourceId, userId);

      expect(previewUrl).toMatch(/^https:\/\/.*\/preview\/.*\?token=.*&expires=\d+$/);
      
      // Verify token is temporary (expires in 1 hour)
      const urlParts = new URL(previewUrl);
      const expiresParam = urlParts.searchParams.get('expires');
      const expiresTime = parseInt(expiresParam || '0');
      const now = Date.now() / 1000;
      
      expect(expiresTime).toBeGreaterThan(now);
      expect(expiresTime).toBeLessThan(now + 3700); // 1 hour + 100 seconds buffer
    });

    it('should track resource analytics and engagement', async () => {
      const analytics = {
        resource_id: 'resource-123',
        event_type: 'preview_viewed',
        user_id: 'visitor-456',
        metadata: {
          duration_seconds: 45,
          pages_viewed: 3,
          user_agent: 'Mozilla/5.0...',
          referrer: 'search'
        }
      };

      const mockInsert = jest.spyOn(supabase.from('resource_analytics'), 'insert')
        .mockResolvedValue({
          data: [analytics],
          error: null
        } as any);

      const result = await marketplace.trackResourceEvent(analytics);

      expect(mockInsert).toHaveBeenCalledWith(analytics);
      expect(result.event_type).toBe('preview_viewed');
    });
  });

  describe('Payment Processing and Transactions', () => {
    it('should process secure payment transaction', async () => {
      const purchaseRequest = {
        resource_id: mockResource.id,
        buyer_id: mockBuyer.id,
        payment_method_id: 'pm_test_card',
        billing_address: {
          line1: '123 Main St',
          city: 'Anytown',
          state: 'ST',
          postal_code: '12345',
          country: 'US'
        }
      };

      // Mock Stripe payment intent creation
      const mockPaymentIntent = {
        id: 'pi_test_123',
        amount: 2999, // $29.99 in cents
        currency: 'usd',
        status: 'requires_confirmation',
        client_secret: 'pi_test_123_secret_test'
      } as Stripe.PaymentIntent;

      jest.spyOn(mockStripe.paymentIntents, 'create')
        .mockResolvedValue(mockPaymentIntent);

      const mockTransaction: Transaction = {
        id: 'txn-123',
        buyer_id: mockBuyer.id,
        seller_id: mockSeller.id,
        resource_id: mockResource.id,
        amount: 29.99,
        currency: 'USD',
        payment_method: 'card',
        payment_intent_id: 'pi_test_123',
        status: 'pending',
        commission_rate: 0.15, // 15%
        platform_fee: 4.50,
        seller_earnings: 25.49,
        created_at: '2025-01-20T15:00:00Z',
        updated_at: '2025-01-20T15:00:00Z'
      };

      const mockInsert = jest.spyOn(supabase.from('transactions'), 'insert')
        .mockResolvedValue({
          data: [mockTransaction],
          error: null
        } as any);

      const result = await paymentProcessor.createPayment(purchaseRequest);

      expect(mockStripe.paymentIntents.create).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 2999,
          currency: 'usd',
          payment_method: 'pm_test_card'
        })
      );
      expect(mockInsert).toHaveBeenCalled();
      expect(result.payment_intent_id).toBe('pi_test_123');
    });

    it('should handle payment confirmation and fulfillment', async () => {
      const paymentIntentId = 'pi_test_123';
      const transactionId = 'txn-123';

      // Mock successful payment confirmation
      jest.spyOn(mockStripe.paymentIntents, 'retrieve')
        .mockResolvedValue({
          id: paymentIntentId,
          status: 'succeeded',
          amount: 2999,
          charges: {
            data: [{
              id: 'ch_test_123',
              receipt_url: 'https://pay.stripe.com/receipts/test_receipt'
            }]
          }
        } as any);

      const mockUpdate = jest.spyOn(supabase.from('transactions'), 'update')
        .mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: [{
              id: transactionId,
              status: 'completed',
              license_key: 'lic_abc123',
              download_url: 'https://secure-download.example.com/resource-123'
            }],
            error: null
          })
        } as any);

      const result = await paymentProcessor.confirmPayment(paymentIntentId);

      expect(mockUpdate).toHaveBeenCalledWith({
        status: 'completed',
        confirmed_at: expect.any(String),
        license_key: expect.any(String),
        download_url: expect.any(String)
      });
      expect(result.status).toBe('completed');
      expect(result.license_key).toBeDefined();
    });

    it('should generate secure download links with expiration', async () => {
      const transactionId = 'txn-123';
      const buyerId = mockBuyer.id;

      jest.spyOn(supabase.from('transactions'), 'select')
        .mockResolvedValue({
          data: [{
            id: transactionId,
            buyer_id: buyerId,
            resource_id: mockResource.id,
            status: 'completed',
            expires_at: null
          }],
          error: null
        } as any);

      const downloadUrl = await paymentProcessor.generateDownloadUrl(transactionId, buyerId);

      expect(downloadUrl).toMatch(/^https:\/\/.*\/download\/.*\?token=.*&expires=\d+$/);
      
      // Verify token expires in 24 hours
      const urlParts = new URL(downloadUrl);
      const expiresParam = urlParts.searchParams.get('expires');
      const expiresTime = parseInt(expiresParam || '0');
      const expectedExpiry = Math.floor(Date.now() / 1000) + (24 * 60 * 60);
      
      expect(Math.abs(expiresTime - expectedExpiry)).toBeLessThan(60); // Within 1 minute
    });

    it('should handle refund processing', async () => {
      const refundRequest = {
        transaction_id: 'txn-123',
        reason: 'customer_request',
        amount: 29.99, // Full refund
        requested_by: mockBuyer.id
      };

      // Mock Stripe refund
      jest.spyOn(mockStripe.refunds, 'create')
        .mockResolvedValue({
          id: 're_test_123',
          amount: 2999,
          status: 'succeeded',
          payment_intent: 'pi_test_123'
        } as any);

      const mockUpdate = jest.spyOn(supabase.from('transactions'), 'update')
        .mockReturnValue({
          eq: jest.fn().mockResolvedValue({
            data: [{ id: 'txn-123', status: 'refunded' }],
            error: null
          })
        } as any);

      const result = await paymentProcessor.processRefund(refundRequest);

      expect(mockStripe.refunds.create).toHaveBeenCalledWith(
        expect.objectContaining({
          payment_intent: expect.any(String),
          amount: 2999
        })
      );
      expect(result.status).toBe('refunded');
    });
  });

  describe('Review and Rating System', () => {
    it('should allow verified purchase reviews only', async () => {
      const reviewData = {
        resource_id: mockResource.id,
        buyer_id: mockBuyer.id,
        transaction_id: 'txn-123',
        rating: 5,
        title: 'Excellent resource!',
        content: 'Very helpful exercises, improved our communication significantly'
      };

      // Verify purchase exists
      jest.spyOn(supabase.from('transactions'), 'select')
        .mockResolvedValue({
          data: [{
            id: 'txn-123',
            buyer_id: mockBuyer.id,
            resource_id: mockResource.id,
            status: 'completed'
          }],
          error: null
        } as any);

      const mockInsert = jest.spyOn(supabase.from('reviews'), 'insert')
        .mockResolvedValue({
          data: [{
            id: 'review-123',
            ...reviewData,
            verified_purchase: true,
            helpful_count: 0,
            created_at: '2025-01-20T16:00:00Z'
          }],
          error: null
        } as any);

      const result = await reviewSystem.submitReview(reviewData);

      expect(mockInsert).toHaveBeenCalledWith(expect.objectContaining({
        verified_purchase: true,
        rating: 5
      }));
      expect(result.verified_purchase).toBe(true);
    });

    it('should calculate accurate review statistics', async () => {
      const reviews = [
        { rating: 5, helpful_count: 10 },
        { rating: 4, helpful_count: 8 },
        { rating: 5, helpful_count: 15 },
        { rating: 3, helpful_count: 2 },
        { rating: 4, helpful_count: 6 }
      ];

      jest.spyOn(supabase.from('reviews'), 'select')
        .mockResolvedValue({
          data: reviews,
          error: null
        } as any);

      const stats = await reviewSystem.calculateReviewStats(mockResource.id);

      expect(stats.averageRating).toBeCloseTo(4.2);
      expect(stats.totalReviews).toBe(5);
      expect(stats.ratingDistribution['5']).toBe(2);
      expect(stats.ratingDistribution['4']).toBe(2);
      expect(stats.ratingDistribution['3']).toBe(1);
      expect(stats.averageHelpfulness).toBe(8.2);
    });

    it('should handle review moderation and filtering', async () => {
      const inappropriateReview = {
        id: 'review-bad',
        content: 'This resource contains offensive content and spam links',
        resource_id: mockResource.id
      };

      const moderationResult = await reviewSystem.moderateReview(inappropriateReview);

      expect(moderationResult.flagged).toBe(true);
      expect(moderationResult.flags).toContain('inappropriate_content');
      expect(moderationResult.action).toBe('hide');
    });

    it('should allow creator responses to reviews', async () => {
      const reviewResponse = {
        review_id: 'review-123',
        creator_id: mockSeller.id,
        content: 'Thank you for the feedback! We\'re glad the exercises helped your relationship.'
      };

      const mockInsert = jest.spyOn(supabase.from('review_responses'), 'insert')
        .mockResolvedValue({
          data: [{
            id: 'response-123',
            ...reviewResponse,
            created_at: '2025-01-20T17:00:00Z'
          }],
          error: null
        } as any);

      const result = await reviewSystem.submitCreatorResponse(reviewResponse);

      expect(mockInsert).toHaveBeenCalledWith(reviewResponse);
      expect(result.id).toBeDefined();
    });
  });

  describe('Search and Discovery Functionality', () => {
    it('should provide advanced search with filtering', async () => {
      const searchQuery = {
        keywords: 'couples communication',
        category: 'therapy-tools',
        priceRange: { min: 0, max: 50 },
        rating: { min: 4.0 },
        tags: ['relationships'],
        creatorType: 'therapist',
        sortBy: 'rating',
        sortOrder: 'desc'
      };

      const mockResults = [
        mockResource,
        {
          ...mockResource,
          id: 'resource-456',
          title: 'Advanced Relationship Dynamics',
          price: 39.99,
          average_rating: 4.8
        }
      ];

      jest.spyOn(supabase.from('marketplace_resources'), 'select')
        .mockReturnValue({
          or: jest.fn().mockReturnValue({
            eq: jest.fn().mockReturnValue({
              gte: jest.fn().mockReturnValue({
                lte: jest.fn().mockReturnValue({
                  gte: jest.fn().mockReturnValue({
                    contains: jest.fn().mockReturnValue({
                      eq: jest.fn().mockReturnValue({
                        order: jest.fn().mockResolvedValue({
                          data: mockResults,
                          error: null
                        })
                      })
                    })
                  })
                })
              })
            })
          })
        } as any);

      const results = await searchDiscovery.searchResources(searchQuery);

      expect(results.resources).toHaveLength(2);
      expect(results.resources[0].average_rating).toBeGreaterThanOrEqual(4.0);
      expect(results.totalCount).toBe(2);
    });

    it('should provide personalized recommendations', async () => {
      const userId = mockBuyer.id;
      const userActivity = {
        purchaseHistory: ['resource-123', 'resource-456'],
        viewHistory: ['resource-789', 'resource-101'],
        searchHistory: ['anxiety management', 'couples therapy'],
        preferences: {
          categories: ['therapy-tools', 'self-help'],
          priceRange: { max: 40 },
          difficulty: ['beginner', 'intermediate']
        }
      };

      jest.spyOn(searchDiscovery, 'getUserActivity')
        .mockResolvedValue(userActivity);

      const recommendations = await searchDiscovery.getPersonalizedRecommendations(userId);

      expect(recommendations).toHaveLength(5); // Typical recommendation count
      expect(recommendations[0]).toHaveProperty('relevanceScore');
      expect(recommendations[0].relevanceScore).toBeGreaterThan(0.5);
    });

    it('should track and improve search relevance', async () => {
      const searchAnalytics = {
        query: 'couples communication',
        userId: mockBuyer.id,
        resultCount: 15,
        clickedResults: ['resource-123', 'resource-456'],
        timeSpent: 180, // 3 minutes
        purchaseMade: true,
        purchasedItem: 'resource-123'
      };

      const mockInsert = jest.spyOn(supabase.from('search_analytics'), 'insert')
        .mockResolvedValue({
          data: [searchAnalytics],
          error: null
        } as any);

      await searchDiscovery.trackSearchEvent(searchAnalytics);

      expect(mockInsert).toHaveBeenCalledWith(searchAnalytics);
      
      // Should use this data to improve future recommendations
      const improvedQuery = searchDiscovery.optimizeSearchQuery(
        'couples communication',
        searchAnalytics
      );

      expect(improvedQuery.boostedTerms).toContain('communication');
    });
  });

  describe('Revenue Sharing and Analytics', () => {
    it('should calculate accurate revenue sharing', async () => {
      const transaction: Transaction = {
        id: 'txn-123',
        buyer_id: mockBuyer.id,
        seller_id: mockSeller.id,
        resource_id: mockResource.id,
        amount: 100.00,
        currency: 'USD',
        payment_method: 'card',
        payment_intent_id: 'pi_test_123',
        status: 'completed',
        commission_rate: 0.15, // 15% platform fee
        platform_fee: 15.00,
        seller_earnings: 85.00,
        created_at: '2025-01-20T15:00:00Z',
        updated_at: '2025-01-20T15:01:00Z'
      };

      const revenueBreakdown = revenueSharing.calculateRevenueSplit(transaction);

      expect(revenueBreakdown.platformEarnings).toBe(15.00);
      expect(revenueBreakdown.sellerEarnings).toBe(85.00);
      expect(revenueBreakdown.processingFees).toBeGreaterThan(0);
      expect(revenueBreakdown.netSellerEarnings).toBeLessThan(85.00);
    });

    it('should generate comprehensive seller analytics', async () => {
      const sellerId = mockSeller.id;
      const dateRange = {
        start: '2025-01-01T00:00:00Z',
        end: '2025-01-31T23:59:59Z'
      };

      const mockTransactions = [
        { amount: 29.99, seller_earnings: 25.49, resource_id: 'resource-123' },
        { amount: 19.99, seller_earnings: 16.99, resource_id: 'resource-456' },
        { amount: 39.99, seller_earnings: 33.99, resource_id: 'resource-123' }
      ];

      jest.spyOn(supabase.from('transactions'), 'select')
        .mockResolvedValue({
          data: mockTransactions,
          error: null
        } as any);

      const analytics = await revenueSharing.getSellerAnalytics(sellerId, dateRange);

      expect(analytics.totalRevenue).toBe(89.97);
      expect(analytics.totalEarnings).toBe(76.47);
      expect(analytics.transactionCount).toBe(3);
      expect(analytics.averageOrderValue).toBeCloseTo(29.99);
      expect(analytics.topSellingResource).toBe('resource-123');
    });

    it('should handle tiered commission structures', async () => {
      const highVolumeCreator = {
        id: 'creator-pro',
        totalSales: 50000, // $50,000 in sales
        tier: 'professional',
        commissionRate: 0.10 // 10% for high-volume creators
      };

      const transaction = {
        amount: 100.00,
        seller_id: highVolumeCreator.id
      };

      const revenueCalc = await revenueSharing.calculateTieredCommission(transaction);

      expect(revenueCalc.commissionRate).toBe(0.10);
      expect(revenueCalc.platformFee).toBe(10.00);
      expect(revenueCalc.sellerEarnings).toBe(90.00);
    });

    it('should process automated payouts to sellers', async () => {
      const payoutData = {
        sellerId: mockSeller.id,
        amount: 500.00,
        currency: 'USD',
        payoutMethod: 'bank_account',
        stripeAccountId: 'acct_seller456'
      };

      // Mock Stripe payout
      jest.spyOn(mockStripe.transfers, 'create')
        .mockResolvedValue({
          id: 'tr_test_123',
          amount: 50000, // $500.00 in cents
          currency: 'usd',
          destination: 'acct_seller456'
        } as any);

      const mockInsert = jest.spyOn(supabase.from('payouts'), 'insert')
        .mockResolvedValue({
          data: [{
            id: 'payout-123',
            status: 'processing',
            transfer_id: 'tr_test_123'
          }],
          error: null
        } as any);

      const result = await revenueSharing.processPayout(payoutData);

      expect(mockStripe.transfers.create).toHaveBeenCalledWith(
        expect.objectContaining({
          amount: 50000,
          currency: 'usd',
          destination: 'acct_seller456'
        })
      );
      expect(result.status).toBe('processing');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle payment failures gracefully', async () => {
      const failedPayment = {
        resource_id: mockResource.id,
        buyer_id: mockBuyer.id,
        payment_method_id: 'pm_card_declined'
      };

      // Mock failed payment intent
      jest.spyOn(mockStripe.paymentIntents, 'create')
        .mockRejectedValue(new Error('Your card was declined'));

      await expect(
        paymentProcessor.createPayment(failedPayment)
      ).rejects.toThrow('Payment failed: Your card was declined');

      // Should log failure for analytics
      const mockInsert = jest.spyOn(supabase.from('payment_failures'), 'insert');
      expect(mockInsert).toHaveBeenCalledWith(
        expect.objectContaining({
          buyer_id: mockBuyer.id,
          resource_id: mockResource.id,
          error_type: 'card_declined'
        })
      );
    });

    it('should handle resource unavailability during purchase', async () => {
      const unavailableResource = {
        ...mockResource,
        status: 'archived'
      };

      jest.spyOn(supabase.from('marketplace_resources'), 'select')
        .mockResolvedValue({
          data: [unavailableResource],
          error: null
        } as any);

      await expect(
        paymentProcessor.createPayment({
          resource_id: unavailableResource.id,
          buyer_id: mockBuyer.id,
          payment_method_id: 'pm_test_card'
        })
      ).rejects.toThrow('Resource is no longer available for purchase');
    });

    it('should prevent duplicate purchases within timeframe', async () => {
      const recentPurchase = {
        resource_id: mockResource.id,
        buyer_id: mockBuyer.id,
        created_at: new Date(Date.now() - 30000).toISOString() // 30 seconds ago
      };

      jest.spyOn(supabase.from('transactions'), 'select')
        .mockResolvedValue({
          data: [recentPurchase],
          error: null
        } as any);

      await expect(
        paymentProcessor.createPayment({
          resource_id: mockResource.id,
          buyer_id: mockBuyer.id,
          payment_method_id: 'pm_test_card'
        })
      ).rejects.toThrow('Duplicate purchase attempt detected');
    });

    it('should handle corrupted file downloads', async () => {
      const corruptedResource = {
        id: 'resource-corrupt',
        file_url: 'storage/corrupted-file.pdf',
        file_hash: 'abc123original'
      };

      // Mock file integrity check
      const mockVerifyIntegrity = jest.spyOn(marketplace, 'verifyFileIntegrity')
        .mockResolvedValue({
          valid: false,
          currentHash: 'def456corrupted',
          originalHash: 'abc123original'
        });

      await expect(
        marketplace.generateDownloadUrl(corruptedResource.id, mockBuyer.id)
      ).rejects.toThrow('File integrity check failed');

      expect(mockVerifyIntegrity).toHaveBeenCalled();
    });
  });
});