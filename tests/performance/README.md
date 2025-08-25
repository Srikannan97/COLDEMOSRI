# HeartConnect Performance Testing Suite

A comprehensive performance and load testing framework for the HeartConnect platform, designed to ensure optimal performance across all components and user scenarios.

## 📋 Overview

This performance testing suite provides:

- **Load Testing**: API endpoints, WebSocket connections, and concurrent user scenarios
- **Database Performance**: Query optimization, connection pooling, and transaction benchmarks
- **Frontend Performance**: Lighthouse audits, component rendering, and user interaction testing
- **Memory Analysis**: Leak detection, usage monitoring, and optimization recommendations
- **Network Simulation**: Different connection speeds, geographic latency, and offline behavior
- **Regression Testing**: Automated baseline comparison and performance tracking
- **Real-time Monitoring**: Continuous performance monitoring and alerting

## 🚀 Quick Start

### Prerequisites

```bash
# Install dependencies
cd tests/performance
npm install

# Install K6 (macOS)
brew install k6

# Or download K6 manually
curl https://github.com/grafana/k6/releases/download/v0.47.0/k6-v0.47.0-macos-amd64.tar.gz -L | tar xvz --strip-components 1
```

### Environment Setup

```bash
# Set environment variables
export VITE_SUPABASE_URL="http://localhost:54321"
export DATABASE_URL="postgresql://postgres:postgres@localhost:54322/postgres"
export TEST_AUTH_TOKEN="your-test-token"
```

### Run All Performance Tests

```bash
# Run complete performance test suite
npm run all:performance

# Or run individual test categories
npm run load:moderate      # API load testing
npm run db:benchmark       # Database performance
npm run frontend:lighthouse # Frontend audits
npm run memory:leak-detection # Memory testing
npm run network:simulation  # Network conditions
```

## 📊 Test Categories

### 1. Load Testing (`/load/`)

**API Load Tests**
```bash
npm run load:light     # 10 users, 30s
npm run load:moderate  # 50 users, 2m
npm run load:heavy     # 100 users, 5m
npm run load:stress    # 500 users, 10m
npm run load:spike     # 1000 users, 30s
```

**WebSocket Load Tests**
```bash
npm run websocket:load
```

**Features:**
- Concurrent user simulation (10-1000+ users)
- API endpoint throughput testing
- Real-time messaging scalability
- Authentication flow performance
- Error rate and response time monitoring

### 2. Database Performance (`/database/`)

```bash
npm run db:benchmark
npm run db:query-performance
```

**Features:**
- Connection pool performance
- Query execution time benchmarks
- Concurrent operation handling
- Bulk operation efficiency
- Index effectiveness analysis
- Migration performance testing

### 3. Frontend Performance (`/frontend/`)

**Lighthouse Audits**
```bash
npm run frontend:lighthouse
```

**Component Performance**
```bash
npm run frontend:bundle-analysis
```

**Features:**
- Page load time optimization
- Core Web Vitals monitoring
- Bundle size analysis
- Component rendering performance
- Mobile responsiveness testing
- Network condition simulation

### 4. Memory Analysis (`/memory/`)

```bash
npm run memory:leak-detection
```

**Features:**
- Browser memory leak detection
- Node.js memory pattern analysis
- Long-running session monitoring
- WebSocket connection memory usage
- Component lifecycle memory tracking
- Garbage collection impact analysis

### 5. Network Simulation (`/network/`)

```bash
npm run network:simulation
```

**Features:**
- Different network conditions (WiFi, 4G, 3G, Edge)
- Geographic latency simulation
- Connection quality variations
- Offline behavior testing
- Recovery and resilience testing

## 🔍 Monitoring and Reporting

### Real-time Performance Monitor

```bash
npm run monitor:start
```

**Features:**
- System resource monitoring (CPU, Memory)
- Application performance tracking
- Database connection monitoring
- Real-time alerting
- Customizable thresholds

### Performance Reports

```bash
# Generate comprehensive reports
npm run report:generate

# Different formats
npm run report:generate -- --format=html
npm run report:generate -- --format=csv
npm run report:generate -- --format=json
```

### Regression Testing

```bash
# Create performance baseline
npm run test:regression -- --create-baseline

# Compare against baseline
npm run test:regression

# With custom threshold (10% degradation)
npm run test:regression -- --threshold=0.1
```

## 📈 Performance Benchmarks and Thresholds

### API Performance
- **Response Time**: <200ms (p50), <500ms (p95), <1000ms (p99)
- **Error Rate**: <1% failures
- **Throughput**: >100 requests/second

### Database Performance
- **Query Duration**: <50ms (p50), <200ms (p95), <500ms (p99)
- **Connection Time**: <100ms (p95)
- **Concurrent Connections**: <100 active

### Frontend Performance
- **First Contentful Paint**: <1.5s
- **Largest Contentful Paint**: <2.5s
- **Time to Interactive**: <3s
- **Cumulative Layout Shift**: <0.1
- **Total Blocking Time**: <300ms

### Memory Usage
- **Memory Growth**: <50MB during normal usage
- **Leak Detection**: No memory leaks during 5-minute sessions
- **Garbage Collection**: Effective cleanup after navigation

## 🛠️ Configuration

### Performance Config (`/config/performance-config.js`)

```javascript
module.exports = {
  // Test Environment
  environment: {
    baseUrl: process.env.VITE_SUPABASE_URL || 'http://localhost:3000',
    apiUrl: process.env.VITE_SUPABASE_URL || 'http://localhost:54321',
    wsUrl: process.env.WS_URL || 'ws://localhost:3001',
    databaseUrl: process.env.DATABASE_URL
  },

  // Performance Thresholds
  thresholds: {
    api: {
      'http_req_duration': ['p(50)<200', 'p(95)<500', 'p(99)<1000'],
      'http_req_failed': ['rate<0.01']
    },
    frontend: {
      first_contentful_paint: 1500,
      largest_contentful_paint: 2500,
      time_to_interactive: 3000
    }
  }
};
```

### Network Conditions

```javascript
networkConditions: {
  '4g': {
    downloadThroughput: 4 * 1024 * 1024 / 8, // 4Mbps
    uploadThroughput: 3 * 1024 * 1024 / 8,   // 3Mbps
    latency: 20
  },
  '3g': {
    downloadThroughput: 1.6 * 1024 * 1024 / 8, // 1.6Mbps
    uploadThroughput: 750 * 1024 / 8,           // 750kbps
    latency: 150
  }
}
```

## 📁 Directory Structure

```
tests/performance/
├── config/
│   └── performance-config.js      # Central configuration
├── load/
│   ├── api-load-test.js          # K6 API load tests
│   ├── websocket-load-test.js    # WebSocket performance
│   ├── stress-test.js            # Stress testing
│   └── spike-test.js             # Spike testing
├── database/
│   ├── db-benchmark.js           # Database benchmarks
│   └── query-performance-test.js # Query optimization
├── frontend/
│   ├── lighthouse-audit.js       # Lighthouse automation
│   ├── component-performance.js  # Component testing
│   └── bundle-analyzer.js        # Bundle analysis
├── memory/
│   └── memory-leak-test.js       # Memory leak detection
├── network/
│   └── network-simulation.js     # Network conditions
├── scripts/
│   ├── performance-monitor.js    # Real-time monitoring
│   ├── regression-test.js        # Regression testing
│   └── generate-performance-report.js # Report generation
├── reports/                      # Generated reports
├── baselines/                    # Performance baselines
└── utils/                        # Utility functions
```

## 🔧 Advanced Usage

### Custom Test Scenarios

Create custom K6 test scenarios:

```javascript
// custom-scenario.js
import { check } from 'k6';
import http from 'k6/http';

export let options = {
  scenarios: {
    custom_load: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: [
        { duration: '30s', target: 20 },
        { duration: '1m', target: 20 },
        { duration: '30s', target: 0 },
      ],
    },
  },
};

export default function() {
  const response = http.get('http://localhost:3000/api/custom-endpoint');
  check(response, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });
}
```

### Custom Performance Monitors

```javascript
// custom-monitor.js
const PerformanceMonitor = require('./scripts/performance-monitor');

const monitor = new PerformanceMonitor();

// Custom thresholds
monitor.thresholds = {
  cpu: 70,
  memory: 85,
  responseTime: 800,
  errorRate: 0.02
};

monitor.start({
  interval: 3000,        // 3 seconds
  enableAlerts: true,
  logToFile: true
});
```

### CI/CD Integration

```yaml
# .github/workflows/performance.yml
name: Performance Tests

on:
  push:
    branches: [ main ]
  pull_request:
    branches: [ main ]

jobs:
  performance:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install K6
      run: |
        sudo apt-key adv --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
        echo "deb https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
        sudo apt-get update
        sudo apt-get install k6
        
    - name: Install dependencies
      run: |
        cd tests/performance
        npm install
        
    - name: Run performance tests
      run: |
        cd tests/performance
        npm run test:regression
        
    - name: Upload performance reports
      uses: actions/upload-artifact@v3
      with:
        name: performance-reports
        path: tests/performance/reports/
```

## 📊 Report Examples

### Executive Summary
- **Overall Health Score**: 87/100
- **API Performance**: 92/100 (excellent)
- **Database Performance**: 89/100 (good)
- **Frontend Performance**: 84/100 (good)
- **System Stability**: 83/100 (good)

### Key Metrics Dashboard
- Average API response time: 156ms
- Database query performance: P95 < 180ms
- Frontend First Contentful Paint: 1.2s
- Memory leak detected: 0 patterns
- Network error rate: 0.3%

## 🚨 Alerting and Monitoring

### Alert Thresholds
- **CPU Usage > 80%**: Warning
- **Memory Usage > 80%**: Warning  
- **Response Time > 1000ms**: Warning
- **Error Rate > 5%**: Critical
- **Application Unavailable**: Critical

### Monitoring Intervals
- **Real-time metrics**: Every 5 seconds
- **Report generation**: Every 60 seconds
- **Baseline comparison**: Daily
- **Comprehensive reports**: Weekly

## 🤝 Contributing

1. Add new test scenarios in appropriate directories
2. Update configuration files for new thresholds
3. Ensure all tests include proper error handling
4. Add documentation for new features
5. Include baseline updates for new metrics

## 📞 Support

For questions or issues with the performance testing suite:

1. Check existing reports in `/tests/performance/reports/`
2. Review configuration in `/tests/performance/config/`
3. Run diagnostic tests: `npm run test:diagnostic`
4. Generate fresh baseline: `npm run test:regression -- --create-baseline`

## 📜 License

This performance testing suite is part of the HeartConnect project and follows the same licensing terms.