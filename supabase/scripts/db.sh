#!/usr/bin/env bash
# Run a Supabase CLI database command against DEV or PROD, using the passwords in .env.db.
#
#   bash supabase/scripts/db.sh dev  migration list
#   bash supabase/scripts/db.sh dev  db push --dry-run
#   bash supabase/scripts/db.sh dev  db push
#   bash supabase/scripts/db.sh prod db push          # only after it worked on dev
#
# It connects through the session pooler (the direct db.* hosts are IPv6-only on the free plan)
# and passes the connection as --remote, so the URL and password never reach the screen.
# The CLI asks for confirmation before it changes a hosted database.
set -euo pipefail

POOLER=aws-1-ap-southeast-1.pooler.supabase.com
env_name=${1:-}
case "$env_name" in
  dev)  var=DEV_DB_URL;  ref=uawzebttvmibyvabcdhq ;;
  prod) var=PROD_DB_URL; ref=vdoixgjyzhloezcxxejd ;;
  *) echo "usage: $0 dev|prod <supabase command...>" >&2; exit 2 ;;
esac
shift

cd "$(dirname "$0")/../.."
url=$(grep "^$var=" .env.db | cut -d= -f2- | tr -d '\r"'"'")
[ -n "$url" ] || { echo "$var missing from .env.db" >&2; exit 1; }
[[ $url == *"$ref"* ]] || { echo "$var does not point at project $ref: refusing" >&2; exit 1; }
rest=${url#*://}; rest=${rest%@*}; password=${rest#*:}
encoded=$(node -e 'process.stdout.write(encodeURIComponent(process.argv[1]))' "$password")

echo "Target: $env_name ($ref)" >&2
npx supabase "$@" --remote="postgresql://postgres.$ref:$encoded@$POOLER:5432/postgres" 2>&1 \
  | sed -E 's#postgres(ql)?://[^ "]*#<db-url>#g'
exit "${PIPESTATUS[0]}"
