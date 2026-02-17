#!/bin/bash
# =============================================================================
# Full Database Backup Script
# =============================================================================
# This script creates a complete backup of the HeartConnect database
# including schema, data, and all database objects
#
# Usage:
#   ./create_full_backup.sh
#   ./create_full_backup.sh --with-description "Before Phase 1 migration"
#
# Output:
#   - Custom format dump (.dump) for pg_restore
#   - SQL format dump (.sql) for inspection
#   - Compressed SQL (.sql.gz) for archival
#   - Metadata JSON file with backup information
# =============================================================================

set -e  # Exit on error
set -u  # Exit on undefined variable

# =============================================================================
# CONFIGURATION
# =============================================================================

# Timestamp for unique backup naming
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Backup directory (create if doesn't exist)
BACKUP_DIR="${BACKUP_DIR:-/backups/heartconnect}"
mkdir -p "$BACKUP_DIR"

# Database connection details (should be set as environment variables)
DB_HOST="${DB_HOST:-localhost}"
DB_PORT="${DB_PORT:-5432}"
DB_NAME="${DB_NAME:-heartconnect}"
DB_USER="${DB_USER:-postgres}"

# Backup description (optional)
BACKUP_DESCRIPTION="${1:-Full backup}"

# File naming
BACKUP_PREFIX="heartconnect_full_backup_${TIMESTAMP}"
CUSTOM_DUMP="${BACKUP_DIR}/${BACKUP_PREFIX}.dump"
SQL_DUMP="${BACKUP_DIR}/${BACKUP_PREFIX}.sql"
SQL_DUMP_GZ="${BACKUP_DIR}/${BACKUP_PREFIX}.sql.gz"
METADATA_JSON="${BACKUP_DIR}/${BACKUP_PREFIX}_metadata.json"

# =============================================================================
# COLORS FOR OUTPUT
# =============================================================================
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# =============================================================================
# FUNCTIONS
# =============================================================================

log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# =============================================================================
# PRE-BACKUP CHECKS
# =============================================================================

log_info "Starting database backup process..."
log_info "Timestamp: $TIMESTAMP"
log_info "Backup directory: $BACKUP_DIR"

# Check if pg_dump is available
if ! command -v pg_dump &> /dev/null; then
    log_error "pg_dump not found. Please install PostgreSQL client tools."
    exit 1
fi

# Check database connection
log_info "Testing database connection..."
if ! pg_isready -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" &> /dev/null; then
    log_warn "Cannot verify database connection. Proceeding anyway..."
fi

# Get database size before backup
DB_SIZE=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT pg_size_pretty(pg_database_size('$DB_NAME'));" 2>/dev/null | xargs || echo "Unknown")
log_info "Database size: $DB_SIZE"

# =============================================================================
# CREATE CUSTOM FORMAT DUMP
# =============================================================================

log_info "Creating custom format dump (for pg_restore)..."

pg_dump \
    -h "$DB_HOST" \
    -p "$DB_PORT" \
    -U "$DB_USER" \
    -d "$DB_NAME" \
    --format=custom \
    --compress=9 \
    --verbose \
    --file="$CUSTOM_DUMP" \
    2>&1 | grep -v "^pg_dump:"

if [ $? -eq 0 ]; then
    CUSTOM_SIZE=$(du -h "$CUSTOM_DUMP" | cut -f1)
    log_info "Custom dump created: $CUSTOM_DUMP ($CUSTOM_SIZE)"
else
    log_error "Custom dump failed!"
    exit 1
fi

# =============================================================================
# CREATE SQL FORMAT DUMP
# =============================================================================

log_info "Creating SQL format dump (for inspection)..."

pg_dump \
    -h "$DB_HOST" \
    -p "$DB_PORT" \
    -U "$DB_USER" \
    -d "$DB_NAME" \
    --format=plain \
    --no-owner \
    --no-acl \
    --file="$SQL_DUMP" \
    2>&1 | grep -v "^pg_dump:"

if [ $? -eq 0 ]; then
    SQL_SIZE=$(du -h "$SQL_DUMP" | cut -f1)
    log_info "SQL dump created: $SQL_DUMP ($SQL_SIZE)"
else
    log_error "SQL dump failed!"
    exit 1
fi

# =============================================================================
# COMPRESS SQL DUMP
# =============================================================================

log_info "Compressing SQL dump..."
gzip -9 "$SQL_DUMP"

if [ $? -eq 0 ]; then
    GZ_SIZE=$(du -h "$SQL_DUMP_GZ" | cut -f1)
    log_info "Compressed SQL dump: $SQL_DUMP_GZ ($GZ_SIZE)"
else
    log_warn "Compression failed, but uncompressed SQL dump is available"
fi

# =============================================================================
# CREATE METADATA FILE
# =============================================================================

log_info "Creating metadata file..."

# Get table count
TABLE_COUNT=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null | xargs || echo "Unknown")

# Get row count for major tables
ROW_COUNTS=$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "
SELECT json_object_agg(tablename, n_live_tup)
FROM pg_stat_user_tables
WHERE schemaname = 'public'
ORDER BY n_live_tup DESC
LIMIT 10;
" 2>/dev/null | xargs || echo "{}")

# Create metadata JSON
cat > "$METADATA_JSON" <<EOF
{
  "backup_info": {
    "timestamp": "$TIMESTAMP",
    "description": "$BACKUP_DESCRIPTION",
    "database_name": "$DB_NAME",
    "database_host": "$DB_HOST",
    "database_size": "$DB_SIZE",
    "table_count": $TABLE_COUNT,
    "created_by": "$(whoami)",
    "server_version": "$(psql -h "$DB_HOST" -p "$DB_PORT" -U "$DB_USER" -d "$DB_NAME" -t -c "SELECT version();" 2>/dev/null | xargs || echo "Unknown")"
  },
  "backup_files": {
    "custom_dump": {
      "file": "$CUSTOM_DUMP",
      "size": "$CUSTOM_SIZE",
      "format": "custom",
      "restore_command": "pg_restore -h HOST -U USER -d DB $CUSTOM_DUMP"
    },
    "sql_dump": {
      "file": "$SQL_DUMP_GZ",
      "size": "$GZ_SIZE",
      "format": "sql.gz",
      "restore_command": "gunzip -c $SQL_DUMP_GZ | psql -h HOST -U USER -d DB"
    }
  },
  "top_tables_row_counts": $ROW_COUNTS,
  "checksum": {
    "custom_dump": "$(md5sum "$CUSTOM_DUMP" 2>/dev/null | cut -d' ' -f1 || echo "N/A")",
    "sql_dump_gz": "$(md5sum "$SQL_DUMP_GZ" 2>/dev/null | cut -d' ' -f1 || echo "N/A")"
  }
}
EOF

log_info "Metadata file created: $METADATA_JSON"

# =============================================================================
# VERIFY BACKUP
# =============================================================================

log_info "Verifying backup integrity..."

# Test custom dump
if pg_restore --list "$CUSTOM_DUMP" > /dev/null 2>&1; then
    log_info "Custom dump verified: ✓"
else
    log_error "Custom dump verification failed!"
    exit 1
fi

# Test compressed SQL
if gunzip -t "$SQL_DUMP_GZ" 2>/dev/null; then
    log_info "Compressed SQL verified: ✓"
else
    log_warn "Compressed SQL verification failed"
fi

# =============================================================================
# CLEANUP OLD BACKUPS (Optional)
# =============================================================================

# Keep only last 30 days of backups
RETENTION_DAYS=30

log_info "Cleaning up backups older than $RETENTION_DAYS days..."
find "$BACKUP_DIR" -name "heartconnect_full_backup_*" -type f -mtime +$RETENTION_DAYS -delete

# =============================================================================
# SUMMARY
# =============================================================================

echo ""
log_info "=========================================="
log_info "BACKUP COMPLETED SUCCESSFULLY"
log_info "=========================================="
echo ""
echo "  Timestamp:        $TIMESTAMP"
echo "  Database:         $DB_NAME"
echo "  Database Size:    $DB_SIZE"
echo "  Table Count:      $TABLE_COUNT"
echo ""
echo "  Custom Dump:      $CUSTOM_DUMP ($CUSTOM_SIZE)"
echo "  SQL Dump (GZ):    $SQL_DUMP_GZ ($GZ_SIZE)"
echo "  Metadata:         $METADATA_JSON"
echo ""
log_info "Backup files are ready for archival or disaster recovery."
echo ""

# =============================================================================
# RESTORE INSTRUCTIONS
# =============================================================================

cat <<EOF
To restore this backup:

  Method 1 - Using custom dump (faster):
    pg_restore -h HOST -U USER -d DB_NAME -c --if-exists $CUSTOM_DUMP

  Method 2 - Using SQL dump:
    gunzip -c $SQL_DUMP_GZ | psql -h HOST -U USER -d DB_NAME

  IMPORTANT:
  - Create an empty database first
  - Ensure no active connections to the target database
  - Review and test the restore in a staging environment first

EOF

exit 0
