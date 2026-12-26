# Usage: DATABASE_URL=postgres://... npm run test:db   (use a NEW, EMPTY local database, never production)
set -e
cd "$(dirname "$0")/.."
for f in tests/stubs.sql migrations/0001_init.sql migrations/0002_event_time.sql seed.sql tests/rls.sql; do psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q -f "$f"; done
