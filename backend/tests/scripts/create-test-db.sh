#!/usr/bin/env bash
# Bootstraps the Postgres test database used by `npm test`.
#
# Defaults match backend/.env.test:
#   host=localhost  port=55432  user=admin  password=warehouse_pass  db=inventory_test
#
# Usage:
#   PGHOST=localhost PGPORT=55432 PGUSER=admin PGPASSWORD=warehouse_pass \
#     bash backend/tests/scripts/create-test-db.sh
#
# Or, if the postgres container is named `web_app_warehouse-db-1`:
#   docker exec -i web_app_warehouse-db-1 \
#     psql -U admin -d postgres -c "CREATE DATABASE inventory_test;"

set -e

PGHOST="${PGHOST:-localhost}"
PGPORT="${PGPORT:-55432}"
PGUSER="${PGUSER:-admin}"
PGPASSWORD="${PGPASSWORD:-warehouse_pass}"
TEST_DB="${TEST_DB:-inventory_test}"

export PGPASSWORD

echo "Creating test database '$TEST_DB' on $PGHOST:$PGPORT as $PGUSER..."

psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d postgres \
  -tc "SELECT 1 FROM pg_database WHERE datname = '$TEST_DB'" \
  | grep -q 1 \
  || psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d postgres \
       -c "CREATE DATABASE $TEST_DB;"

echo "Test database '$TEST_DB' is ready."
