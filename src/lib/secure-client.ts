// =========================================================
// SECURE CLIENT OPERATIONS
// File: src/lib/secure-client.ts
// Purpose: Client-side interface for secure server operations
// =========================================================

import { supabase } from './supabase';
import { publicConfig } from './config';

/**
 * Call secure server-side operations that require elevated privileges
 */
export class SecureClient {
  private async callSecureFunction(operation: string, data: any) {
    // Get current user session token
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session?.access_token) {
      throw new Error('Authentication required');
    }

    const response = await fetch(`${publicConfig.supabase.url}/functions/v1/secure-operations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${session.access_token}`,
      },
      body: JSON.stringify({
        operation,
        data,
        userToken: session.access_token
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Operation failed');
    }

    return result.data;
  }

  async createCoachingPlan(planData: any) {
    return this.callSecureFunction('create_coaching_plan', planData);
  }

  async sendBulkMessages(messageData: any) {
    return this.callSecureFunction('send_bulk_messages', messageData);
  }

  async generateAnalysisReport(coupleId: string) {
    return this.callSecureFunction('generate_analysis_report', { coupleId });
  }

  async performAdminOperation(operationData: any) {
    return this.callSecureFunction('admin_user_management', operationData);
  }
}

export const secureClient = new SecureClient();