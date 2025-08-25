const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const ora = require('ora');

// Database Performance Benchmark Suite
class DatabaseBenchmark {
  constructor() {
    this.pool = new Pool({
      connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:54322/postgres',
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    
    this.results = {
      connection_tests: [],
      query_performance: [],
      concurrent_operations: [],
      bulk_operations: [],
      index_effectiveness: []
    };
  }

  async runAllBenchmarks() {
    console.log(chalk.blue('🚀 Starting Database Performance Benchmarks'));
    
    try {
      await this.testConnectionPerformance();
      await this.testQueryPerformance();
      await this.testConcurrentOperations();
      await this.testBulkOperations();
      await this.testIndexEffectiveness();
      await this.generateReport();
    } catch (error) {
      console.error(chalk.red('❌ Benchmark failed:'), error.message);
    } finally {
      await this.pool.end();
    }
  }

  async testConnectionPerformance() {
    const spinner = ora('Testing connection performance...').start();
    
    const connectionTimes = [];
    const testCount = 50;
    
    for (let i = 0; i < testCount; i++) {
      const start = process.hrtime.bigint();
      const client = await this.pool.connect();
      const end = process.hrtime.bigint();
      
      connectionTimes.push(Number(end - start) / 1000000); // Convert to milliseconds
      client.release();
    }
    
    const avgConnectionTime = connectionTimes.reduce((a, b) => a + b, 0) / connectionTimes.length;
    const p95ConnectionTime = connectionTimes.sort((a, b) => a - b)[Math.floor(connectionTimes.length * 0.95)];
    
    this.results.connection_tests.push({
      test: 'Connection Pool Performance',
      average_time_ms: avgConnectionTime.toFixed(2),
      p95_time_ms: p95ConnectionTime.toFixed(2),
      total_connections: testCount,
      status: avgConnectionTime < 100 ? 'PASS' : 'FAIL'
    });
    
    spinner.succeed(chalk.green(`Connection test completed - Avg: ${avgConnectionTime.toFixed(2)}ms`));
  }

  async testQueryPerformance() {
    const spinner = ora('Testing query performance...').start();
    
    // Test different query types
    const queries = [
      {
        name: 'Simple SELECT',
        query: 'SELECT id, email, created_at FROM auth.users LIMIT 100',
        threshold: 50
      },
      {
        name: 'JOIN Query - User Profiles',
        query: `
          SELECT up.*, au.email 
          FROM user_profiles up 
          JOIN auth.users au ON up.id = au.id 
          LIMIT 100
        `,
        threshold: 100
      },
      {
        name: 'Complex JOIN - Couple Data',
        query: `
          SELECT cp.*, 
                 up1.display_name as partner1_name,
                 up2.display_name as partner2_name,
                 COUNT(m.id) as message_count
          FROM couple_profiles cp
          LEFT JOIN user_profiles up1 ON cp.partner1_id = up1.id
          LEFT JOIN user_profiles up2 ON cp.partner2_id = up2.id
          LEFT JOIN messages m ON (m.sender_id = cp.partner1_id OR m.sender_id = cp.partner2_id)
          GROUP BY cp.id, up1.display_name, up2.display_name
          LIMIT 50
        `,
        threshold: 200
      },
      {
        name: 'Aggregation Query',
        query: `
          SELECT 
            DATE_TRUNC('day', created_at) as date,
            COUNT(*) as user_count,
            AVG(EXTRACT(EPOCH FROM (updated_at - created_at))) as avg_session_length
          FROM user_profiles 
          WHERE created_at > NOW() - INTERVAL '30 days'
          GROUP BY DATE_TRUNC('day', created_at)
          ORDER BY date DESC
        `,
        threshold: 300
      }
    ];

    for (const queryTest of queries) {
      const times = [];
      const testRuns = 10;
      
      for (let i = 0; i < testRuns; i++) {
        const start = process.hrtime.bigint();
        try {
          await this.pool.query(queryTest.query);
          const end = process.hrtime.bigint();
          times.push(Number(end - start) / 1000000);
        } catch (error) {
          console.warn(chalk.yellow(`Query failed: ${queryTest.name} - ${error.message}`));
          times.push(5000); // 5 second penalty for failed queries
        }
      }
      
      const avgTime = times.reduce((a, b) => a + b, 0) / times.length;
      const p95Time = times.sort((a, b) => a - b)[Math.floor(times.length * 0.95)];
      
      this.results.query_performance.push({
        query_name: queryTest.name,
        average_time_ms: avgTime.toFixed(2),
        p95_time_ms: p95Time.toFixed(2),
        threshold_ms: queryTest.threshold,
        status: avgTime < queryTest.threshold ? 'PASS' : 'FAIL',
        runs: testRuns
      });
    }
    
    spinner.succeed(chalk.green('Query performance tests completed'));
  }

  async testConcurrentOperations() {
    const spinner = ora('Testing concurrent operations...').start();
    
    const concurrencyLevels = [5, 10, 25, 50];
    
    for (const concurrency of concurrencyLevels) {
      const promises = [];
      const start = process.hrtime.bigint();
      
      // Create concurrent SELECT operations
      for (let i = 0; i < concurrency; i++) {
        promises.push(
          this.pool.query('SELECT COUNT(*) FROM user_profiles WHERE id % $1 = 0', [i % 10 + 1])
        );
      }
      
      try {
        await Promise.all(promises);
        const end = process.hrtime.bigint();
        const totalTime = Number(end - start) / 1000000;
        
        this.results.concurrent_operations.push({
          concurrency_level: concurrency,
          total_time_ms: totalTime.toFixed(2),
          average_per_query_ms: (totalTime / concurrency).toFixed(2),
          status: totalTime < (concurrency * 100) ? 'PASS' : 'FAIL'
        });
      } catch (error) {
        this.results.concurrent_operations.push({
          concurrency_level: concurrency,
          total_time_ms: 'FAILED',
          average_per_query_ms: 'FAILED',
          status: 'FAIL',
          error: error.message
        });
      }
    }
    
    spinner.succeed(chalk.green('Concurrent operations tests completed'));
  }

  async testBulkOperations() {
    const spinner = ora('Testing bulk operations...').start();
    
    // Test bulk insert performance
    const bulkSizes = [100, 500, 1000];
    
    for (const size of bulkSizes) {
      try {
        // Create test data
        const testData = Array.from({ length: size }, (_, i) => 
          `('test_user_${Date.now()}_${i}', 'test_${i}@performance.test', '${new Date().toISOString()}')`
        ).join(', ');
        
        const start = process.hrtime.bigint();
        
        // Use a transaction for bulk insert
        await this.pool.query('BEGIN');
        await this.pool.query(`
          INSERT INTO auth.users (id, email, created_at) 
          VALUES ${testData}
          ON CONFLICT (email) DO NOTHING
        `);
        await this.pool.query('COMMIT');
        
        const end = process.hrtime.bigint();
        const totalTime = Number(end - start) / 1000000;
        
        this.results.bulk_operations.push({
          operation: 'Bulk Insert',
          record_count: size,
          total_time_ms: totalTime.toFixed(2),
          records_per_second: (size / (totalTime / 1000)).toFixed(0),
          status: totalTime < (size * 10) ? 'PASS' : 'FAIL' // 10ms per record threshold
        });
        
        // Clean up test data
        await this.pool.query(`DELETE FROM auth.users WHERE email LIKE 'test_%@performance.test'`);
        
      } catch (error) {
        await this.pool.query('ROLLBACK');
        this.results.bulk_operations.push({
          operation: 'Bulk Insert',
          record_count: size,
          total_time_ms: 'FAILED',
          records_per_second: 'FAILED',
          status: 'FAIL',
          error: error.message
        });
      }
    }
    
    spinner.succeed(chalk.green('Bulk operations tests completed'));
  }

  async testIndexEffectiveness() {
    const spinner = ora('Testing index effectiveness...').start();
    
    // Test queries with and without expected indexes
    const indexTests = [
      {
        name: 'User Profile by ID',
        query: 'SELECT * FROM user_profiles WHERE id = $1',
        params: ['00000000-0000-0000-0000-000000000001'],
        expected_index: 'user_profiles_pkey'
      },
      {
        name: 'Messages by Sender',
        query: 'SELECT * FROM messages WHERE sender_id = $1 ORDER BY created_at DESC LIMIT 50',
        params: ['00000000-0000-0000-0000-000000000001'],
        expected_index: 'messages_sender_id_idx'
      },
      {
        name: 'Couple by Partner',
        query: 'SELECT * FROM couple_profiles WHERE partner1_id = $1 OR partner2_id = $1',
        params: ['00000000-0000-0000-0000-000000000001'],
        expected_index: 'couple_profiles_partners_idx'
      }
    ];

    for (const indexTest of indexTests) {
      try {
        // Get query execution plan
        const planResult = await this.pool.query(
          `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${indexTest.query}`,
          indexTest.params
        );
        
        const plan = planResult.rows[0]['QUERY PLAN'][0];
        const executionTime = plan['Execution Time'];
        const planningTime = plan['Planning Time'];
        const usesIndex = JSON.stringify(plan).includes('Index Scan');
        
        this.results.index_effectiveness.push({
          test_name: indexTest.name,
          execution_time_ms: executionTime.toFixed(2),
          planning_time_ms: planningTime.toFixed(2),
          uses_index: usesIndex,
          expected_index: indexTest.expected_index,
          status: usesIndex && executionTime < 50 ? 'PASS' : 'WARN'
        });
        
      } catch (error) {
        this.results.index_effectiveness.push({
          test_name: indexTest.name,
          execution_time_ms: 'FAILED',
          planning_time_ms: 'FAILED',
          uses_index: false,
          expected_index: indexTest.expected_index,
          status: 'FAIL',
          error: error.message
        });
      }
    }
    
    spinner.succeed(chalk.green('Index effectiveness tests completed'));
  }

  async generateReport() {
    const reportPath = path.join(__dirname, '..', 'reports', `db-benchmark-${Date.now()}.json`);
    
    const report = {
      timestamp: new Date().toISOString(),
      database_info: {
        connection_string: process.env.DATABASE_URL ? '[CONFIGURED]' : '[NOT SET]',
        pool_size: this.pool.options.max
      },
      results: this.results,
      summary: {
        total_tests: Object.values(this.results).flat().length,
        passed_tests: Object.values(this.results).flat().filter(r => r.status === 'PASS').length,
        failed_tests: Object.values(this.results).flat().filter(r => r.status === 'FAIL').length,
        warning_tests: Object.values(this.results).flat().filter(r => r.status === 'WARN').length
      }
    };
    
    // Ensure reports directory exists
    const reportsDir = path.dirname(reportPath);
    if (!fs.existsSync(reportsDir)) {
      fs.mkdirSync(reportsDir, { recursive: true });
    }
    
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    
    console.log(chalk.blue('\n📊 Database Benchmark Results:'));
    console.log(chalk.green(`✅ Passed: ${report.summary.passed_tests}`));
    console.log(chalk.yellow(`⚠️  Warnings: ${report.summary.warning_tests}`));
    console.log(chalk.red(`❌ Failed: ${report.summary.failed_tests}`));
    console.log(chalk.gray(`📁 Report saved: ${reportPath}`));
  }
}

// Run benchmarks if called directly
if (require.main === module) {
  const benchmark = new DatabaseBenchmark();
  benchmark.runAllBenchmarks().catch(console.error);
}

module.exports = DatabaseBenchmark;