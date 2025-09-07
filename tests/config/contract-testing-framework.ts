/**
 * Contract Testing Framework
 * Verifies API contracts match actual service behavior
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { createEnvironmentClient, TestEnvironment } from './test-environments';

// Contract Definition Types
export interface APIContract {
  name: string;
  endpoint: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  requestSchema?: any;
  responseSchema?: any;
  errorSchema?: any;
  authentication?: 'required' | 'optional' | 'none';
  rateLimit?: number;
  timeout?: number;
}

export interface DatabaseContract {
  tableName: string;
  operations: ('select' | 'insert' | 'update' | 'delete')[];
  columns: ColumnContract[];
  constraints: ConstraintContract[];
  rlsPolicies: RLSPolicyContract[];
}

export interface ColumnContract {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: any;
}

export interface ConstraintContract {
  name: string;
  type: 'primary_key' | 'foreign_key' | 'unique' | 'check' | 'not_null';
  columns: string[];
  references?: {
    table: string;
    columns: string[];
  };
}

export interface RLSPolicyContract {
  name: string;
  command: 'SELECT' | 'INSERT' | 'UPDATE' | 'DELETE' | 'ALL';
  role: string;
  expression: string;
}

// Contract Test Result
export interface ContractTestResult {
  contractName: string;
  type: 'api' | 'database' | 'realtime' | 'storage';
  passed: boolean;
  violations: ContractViolation[];
  actualBehavior?: any;
  expectedBehavior?: any;
  timestamp: string;
}

export interface ContractViolation {
  field: string;
  expected: any;
  actual: any;
  severity: 'critical' | 'major' | 'minor';
  description: string;
}

// HeartConnect API Contracts
export const HEARTCONNECT_CONTRACTS = {
  // Authentication Contracts
  authentication: {
    signUp: {
      name: 'User Sign Up',
      endpoint: '/auth/signup',
      method: 'POST' as const,
      requestSchema: {
        email: 'string',
        password: 'string',
        firstName: 'string',
        lastName: 'string',
      },
      responseSchema: {
        user: {
          id: 'string',
          email: 'string',
          created_at: 'string',
        },
        session: {
          access_token: 'string',
          refresh_token: 'string',
        },
      },
      authentication: 'none' as const,
    },
    
    signIn: {
      name: 'User Sign In',
      endpoint: '/auth/signin',
      method: 'POST' as const,
      requestSchema: {
        email: 'string',
        password: 'string',
      },
      responseSchema: {
        user: {
          id: 'string',
          email: 'string',
        },
        session: {
          access_token: 'string',
          refresh_token: 'string',
        },
      },
      authentication: 'none' as const,
    },
  },

  // Database Contracts
  database: {
    userProfiles: {
      tableName: 'user_profiles',
      operations: ['select', 'insert', 'update', 'delete'] as const,
      columns: [
        { name: 'id', type: 'uuid', nullable: false },
        { name: 'first_name', type: 'text', nullable: true },
        { name: 'last_name', type: 'text', nullable: true },
        { name: 'email', type: 'text', nullable: false },
        { name: 'created_at', type: 'timestamp', nullable: false },
        { name: 'profile_completeness', type: 'numeric', nullable: true },
        { name: 'relationship_readiness', type: 'numeric', nullable: true },
      ],
      constraints: [
        {
          name: 'user_profiles_pkey',
          type: 'primary_key' as const,
          columns: ['id'],
        },
        {
          name: 'user_profiles_email_unique',
          type: 'unique' as const,
          columns: ['email'],
        },
      ],
      rlsPolicies: [
        {
          name: 'Users can view own profile',
          command: 'SELECT' as const,
          role: 'authenticated',
          expression: 'auth.uid() = id',
        },
        {
          name: 'Users can update own profile',
          command: 'UPDATE' as const,
          role: 'authenticated',
          expression: 'auth.uid() = id',
        },
      ],
    },

    couples: {
      tableName: 'couples',
      operations: ['select', 'insert', 'update', 'delete'] as const,
      columns: [
        { name: 'id', type: 'uuid', nullable: false },
        { name: 'pair_code', type: 'text', nullable: false },
        { name: 'partner1_id', type: 'uuid', nullable: false },
        { name: 'partner2_id', type: 'uuid', nullable: true },
        { name: 'status', type: 'text', nullable: false, defaultValue: 'pending' },
        { name: 'created_at', type: 'timestamp', nullable: false },
      ],
      constraints: [
        {
          name: 'couples_pkey',
          type: 'primary_key' as const,
          columns: ['id'],
        },
        {
          name: 'couples_pair_code_unique',
          type: 'unique' as const,
          columns: ['pair_code'],
        },
        {
          name: 'couples_partner1_fkey',
          type: 'foreign_key' as const,
          columns: ['partner1_id'],
          references: {
            table: 'user_profiles',
            columns: ['id'],
          },
        },
      ],
      rlsPolicies: [
        {
          name: 'Partners can view own couple',
          command: 'SELECT' as const,
          role: 'authenticated',
          expression: 'auth.uid() = partner1_id OR auth.uid() = partner2_id',
        },
      ],
    },
  },

  // Storage Contracts
  storage: {
    profileImages: {
      name: 'Profile Images Bucket',
      bucketName: 'profile-images',
      allowedTypes: ['image/jpeg', 'image/png', 'image/webp'],
      maxFileSize: 5 * 1024 * 1024, // 5MB
      isPublic: false,
    },
    
    spiritualAnalysis: {
      name: 'Spiritual Analysis Bucket',
      bucketName: 'spiritual-analysis',
      allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
      maxFileSize: 10 * 1024 * 1024, // 10MB
      isPublic: false,
    },
  },
};

// Contract Testing Framework
export class ContractTestingFramework {
  private client: SupabaseClient;
  private environment: TestEnvironment;
  private results: ContractTestResult[] = [];

  constructor(environment: TestEnvironment = 'integration') {
    this.environment = environment;
    this.client = createEnvironmentClient(environment);
  }

  // Test API Contract
  async testAPIContract(contract: APIContract): Promise<ContractTestResult> {
    const violations: ContractViolation[] = [];
    let actualBehavior: any = {};

    try {
      // For Supabase, we test auth methods directly
      if (contract.name === 'User Sign Up') {
        const testData = {
          email: `contract-test-${Date.now()}@example.com`,
          password: 'ContractTest123!',
          options: {
            data: {
              firstName: 'Contract',
              lastName: 'Test',
            },
          },
        };

        const { data, error } = await this.client.auth.signUp(testData);
        actualBehavior = { data, error };

        if (error) {
          violations.push({
            field: 'authentication',
            expected: 'successful signup',
            actual: error.message,
            severity: 'critical',
            description: `Authentication failed: ${error.message}`,
          });
        } else {
          // Validate response schema
          if (!data.user?.id) {
            violations.push({
              field: 'user.id',
              expected: 'string (UUID)',
              actual: data.user?.id,
              severity: 'critical',
              description: 'User ID missing in response',
            });
          }

          if (!data.user?.email) {
            violations.push({
              field: 'user.email',
              expected: 'string (email)',
              actual: data.user?.email,
              severity: 'critical',
              description: 'User email missing in response',
            });
          }

          // Clean up test user
          if (data.user?.id) {
            try {
              await this.client.auth.signOut();
            } catch (cleanupError) {
              console.warn('Cleanup failed:', cleanupError);
            }
          }
        }
      }
    } catch (error) {
      violations.push({
        field: 'execution',
        expected: 'successful execution',
        actual: error instanceof Error ? error.message : String(error),
        severity: 'critical',
        description: `Contract test execution failed: ${error}`,
      });
    }

    const result: ContractTestResult = {
      contractName: contract.name,
      type: 'api',
      passed: violations.length === 0,
      violations,
      actualBehavior,
      expectedBehavior: {
        requestSchema: contract.requestSchema,
        responseSchema: contract.responseSchema,
      },
      timestamp: new Date().toISOString(),
    };

    this.results.push(result);
    return result;
  }

  // Test Database Contract
  async testDatabaseContract(contract: DatabaseContract): Promise<ContractTestResult> {
    const violations: ContractViolation[] = [];
    let actualBehavior: any = {};

    try {
      // Test table existence and structure
      const { data: tableInfo, error: tableError } = await this.client
        .rpc('get_table_info', { table_name: contract.tableName });

      if (tableError) {
        violations.push({
          field: 'table_existence',
          expected: `Table ${contract.tableName} exists`,
          actual: tableError.message,
          severity: 'critical',
          description: `Table access failed: ${tableError.message}`,
        });
      } else {
        actualBehavior.tableInfo = tableInfo;

        // Validate columns
        const actualColumns = tableInfo?.columns || [];
        const expectedColumns = contract.columns;

        for (const expectedCol of expectedColumns) {
          const actualCol = actualColumns.find((col: any) => col.column_name === expectedCol.name);
          
          if (!actualCol) {
            violations.push({
              field: `column_${expectedCol.name}`,
              expected: `Column ${expectedCol.name} exists`,
              actual: 'Column missing',
              severity: 'critical',
              description: `Required column ${expectedCol.name} is missing`,
            });
          } else {
            // Validate column type
            if (actualCol.data_type !== expectedCol.type && !this.isTypeCompatible(actualCol.data_type, expectedCol.type)) {
              violations.push({
                field: `column_${expectedCol.name}_type`,
                expected: expectedCol.type,
                actual: actualCol.data_type,
                severity: 'major',
                description: `Column ${expectedCol.name} has wrong type`,
              });
            }

            // Validate nullable
            const actualNullable = actualCol.is_nullable === 'YES';
            if (actualNullable !== expectedCol.nullable) {
              violations.push({
                field: `column_${expectedCol.name}_nullable`,
                expected: expectedCol.nullable,
                actual: actualNullable,
                severity: 'major',
                description: `Column ${expectedCol.name} nullable constraint mismatch`,
              });
            }
          }
        }
      }

      // Test basic operations if allowed
      if (this.environment === 'integration') {
        await this.testBasicCRUDOperations(contract, violations);
      }

    } catch (error) {
      violations.push({
        field: 'execution',
        expected: 'successful execution',
        actual: error instanceof Error ? error.message : String(error),
        severity: 'critical',
        description: `Database contract test failed: ${error}`,
      });
    }

    const result: ContractTestResult = {
      contractName: contract.tableName,
      type: 'database',
      passed: violations.filter(v => v.severity === 'critical').length === 0,
      violations,
      actualBehavior,
      expectedBehavior: {
        columns: contract.columns,
        constraints: contract.constraints,
        rlsPolicies: contract.rlsPolicies,
      },
      timestamp: new Date().toISOString(),
    };

    this.results.push(result);
    return result;
  }

  // Test Storage Contract
  async testStorageContract(bucketContract: any): Promise<ContractTestResult> {
    const violations: ContractViolation[] = [];
    let actualBehavior: any = {};

    try {
      // Test bucket accessibility
      const { data: bucketData, error: bucketError } = await this.client.storage
        .from(bucketContract.bucketName)
        .list('', { limit: 1 });

      if (bucketError) {
        violations.push({
          field: 'bucket_access',
          expected: `Bucket ${bucketContract.bucketName} accessible`,
          actual: bucketError.message,
          severity: 'critical',
          description: `Storage bucket not accessible: ${bucketError.message}`,
        });
      } else {
        actualBehavior.bucketAccessible = true;
        actualBehavior.sampleFiles = bucketData;

        // Test upload if environment allows
        if (this.environment === 'integration') {
          await this.testStorageOperations(bucketContract, violations);
        }
      }

    } catch (error) {
      violations.push({
        field: 'execution',
        expected: 'successful execution',
        actual: error instanceof Error ? error.message : String(error),
        severity: 'critical',
        description: `Storage contract test failed: ${error}`,
      });
    }

    const result: ContractTestResult = {
      contractName: bucketContract.name,
      type: 'storage',
      passed: violations.filter(v => v.severity === 'critical').length === 0,
      violations,
      actualBehavior,
      expectedBehavior: bucketContract,
      timestamp: new Date().toISOString(),
    };

    this.results.push(result);
    return result;
  }

  // Helper Methods
  private isTypeCompatible(actualType: string, expectedType: string): boolean {
    const typeMap: Record<string, string[]> = {
      'text': ['character varying', 'varchar', 'char'],
      'uuid': ['uuid'],
      'timestamp': ['timestamp with time zone', 'timestamp without time zone'],
      'numeric': ['numeric', 'decimal', 'real', 'double precision'],
      'boolean': ['boolean'],
    };

    const compatibleTypes = typeMap[expectedType] || [expectedType];
    return compatibleTypes.some(type => actualType.toLowerCase().includes(type.toLowerCase()));
  }

  private async testBasicCRUDOperations(contract: DatabaseContract, violations: ContractViolation[]): Promise<void> {
    if (!contract.operations.includes('select')) return;

    try {
      // Test basic SELECT operation
      const { data, error } = await this.client
        .from(contract.tableName)
        .select('*')
        .limit(1);

      if (error) {
        violations.push({
          field: 'select_operation',
          expected: 'SELECT operation allowed',
          actual: error.message,
          severity: 'major',
          description: `SELECT operation failed: ${error.message}`,
        });
      }
    } catch (error) {
      violations.push({
        field: 'crud_operations',
        expected: 'Basic CRUD operations work',
        actual: error instanceof Error ? error.message : String(error),
        severity: 'major',
        description: `CRUD operation test failed: ${error}`,
      });
    }
  }

  private async testStorageOperations(bucketContract: any, violations: ContractViolation[]): Promise<void> {
    const testFileName = `contract-test-${Date.now()}.txt`;
    const testContent = 'Contract testing file';

    try {
      // Test upload
      const { data: uploadData, error: uploadError } = await this.client.storage
        .from(bucketContract.bucketName)
        .upload(testFileName, Buffer.from(testContent), {
          contentType: 'text/plain',
        });

      if (uploadError) {
        violations.push({
          field: 'upload_operation',
          expected: 'File upload allowed',
          actual: uploadError.message,
          severity: 'major',
          description: `Upload failed: ${uploadError.message}`,
        });
      } else {
        // Test download
        const { data: downloadData, error: downloadError } = await this.client.storage
          .from(bucketContract.bucketName)
          .download(testFileName);

        if (downloadError) {
          violations.push({
            field: 'download_operation',
            expected: 'File download allowed',
            actual: downloadError.message,
            severity: 'major',
            description: `Download failed: ${downloadError.message}`,
          });
        }

        // Cleanup
        await this.client.storage
          .from(bucketContract.bucketName)
          .remove([testFileName]);
      }
    } catch (error) {
      violations.push({
        field: 'storage_operations',
        expected: 'Storage operations work',
        actual: error instanceof Error ? error.message : String(error),
        severity: 'major',
        description: `Storage operation failed: ${error}`,
      });
    }
  }

  // Run All Contract Tests
  async runAllContractTests(): Promise<ContractTestResult[]> {
    console.log('🔍 Running Contract Tests...');

    const tests: Promise<ContractTestResult>[] = [];

    // Test Authentication Contracts
    for (const contract of Object.values(HEARTCONNECT_CONTRACTS.authentication)) {
      if (this.environment === 'integration') { // Only test auth in integration
        tests.push(this.testAPIContract(contract));
      }
    }

    // Test Database Contracts
    for (const contract of Object.values(HEARTCONNECT_CONTRACTS.database)) {
      tests.push(this.testDatabaseContract(contract));
    }

    // Test Storage Contracts
    for (const contract of Object.values(HEARTCONNECT_CONTRACTS.storage)) {
      tests.push(this.testStorageContract(contract));
    }

    const results = await Promise.all(tests);
    console.log(`✅ Contract Tests Complete: ${results.filter(r => r.passed).length}/${results.length} passed`);

    return results;
  }

  // Generate Contract Test Report
  generateReport() {
    const passed = this.results.filter(r => r.passed).length;
    const failed = this.results.length - passed;
    const criticalViolations = this.results.reduce((sum, r) => 
      sum + r.violations.filter(v => v.severity === 'critical').length, 0);

    return {
      summary: {
        total: this.results.length,
        passed,
        failed,
        criticalViolations,
        environment: this.environment,
        timestamp: new Date().toISOString(),
      },
      results: this.results,
    };
  }
}

export default ContractTestingFramework;