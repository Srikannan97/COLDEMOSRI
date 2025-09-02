# Database Documentation

## 🗄️ Overview
This section contains complete database documentation including schema, migrations, and performance optimization.

## 📁 Contents

### Core Documentation
- **[current-schema.md](current-schema.md)** - Complete database schema with 70+ tables
- **[migration-cleanup.md](migration-cleanup.md)** - Database migration management

## 📊 Database Architecture

### Schema Overview
The HeartConnect database comprises **70+ tables** across 8 major system categories:

1. **Core User Management (8 tables)** - User profiles, authentication, privacy
2. **Assessment & Analysis (12 tables)** - Psychological assessments, AI analysis
3. **Spiritual Analysis (6 tables)** - Palmistry, astrology, numerology
4. **Communication (8 tables)** - Messaging, file sharing, sessions
5. **Coaching (8 tables)** - Professional coaching management
6. **Matchmaking (15 tables)** - Individual matchmaking system
7. **Storage (6 buckets)** - File management with security
8. **Analytics (8 tables)** - Performance metrics and monitoring

### Key Features
- **Row Level Security (RLS)** - All tables with comprehensive policies
- **Real-time Subscriptions** - WebSocket integration for live updates
- **JSONB Fields** - Flexible data storage for complex objects
- **Optimized Indexes** - Performance-tuned for common queries
- **Audit Logging** - Complete transaction history

### Performance
- **Query Optimization** - Sub-500ms response times
- **Connection Pooling** - Efficient resource management
- **Caching Strategy** - Redis integration for hot data
- **Backup & Recovery** - Automated daily backups

## 🔒 Security Implementation
- **Encryption at Rest** - AES-256 for all sensitive data
- **Encryption in Transit** - TLS 1.3 for all connections
- **Access Control** - Role-based permissions
- **Privacy Compliance** - GDPR/CCPA data protection
- **Audit Trails** - Complete access logging