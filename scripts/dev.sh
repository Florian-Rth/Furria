#!/usr/bin/env bash
# Start/stop the local dev stack, reachable from other devices (vite --host).
#
#   scripts/dev.sh up       # postgres + mailpit + WhatsApp bot (WAHA) + media worker + API + website + club-app
#   scripts/dev.sh prod-copy # replace the dev database + DEV_MEDIA with a copy of production, then `up`
#   scripts/dev.sh worker-build # rebuild the media worker image from this worktree
#   scripts/dev.sh down     # stop API + vite servers (postgres/mailpit keep running)
#   scripts/dev.sh down-all # also stop media worker + WAHA + postgres + mailpit
#   scripts/dev.sh status
#   scripts/dev.sh logs [api|website|club-app]
#
# Env overrides: WEBSITE_PORT (3010), CLUB_APP_PORT (3011), DEV_MEDIA (~/furria-dev-media),
# PROD_PROJECT (furria — the live compose project), DEV_BACKUPS (~/furria-dev-backups),
# DEV_KEEP_PEOPLE (person ids, comma-separated) — also read from ~/.config/furria/dev.env.
# prod-copy only reads production, and nothing in the copy reaches a real person: every email
# becomes <kind>-<id>@furria.invalid and every phone a dead +49 0… number, except for
# DEV_KEEP_PEOPLE, who log in with their own email and password. Passkeys, sessions, push
# subscriptions, the WhatsApp group with its posts, every outbox, the club assistant switch and
# production's data-protection keys are gone. A replaced seeded dev database and media go to DEV_BACKUPS.
# The club assistant needs the model key in the API's environment: export ClubAssistant__ApiKey=… before `up`.
# The vite proxies target the API on :5100, so the API port is fixed.
# The dev database is shared by all worktrees, so media files are too: API and the one
# media worker use DEV_MEDIA (not under ~/.herdr — snap docker cannot mount hidden dirs).
# WAHA (dashboard http://127.0.0.1:3100, furria/furria) calls the API back through the docker
# bridge gateway, so the API listens there too - never on the LAN.
set -euo pipefail

DEV_CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/furria/dev.env"
# shellcheck source=/dev/null
[ ! -f "$DEV_CONFIG" ] || . "$DEV_CONFIG"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STATE="$ROOT/.dev"
NODE_IMAGE="node:24.21-alpine"
SLUG="$(basename "$ROOT" | tr -c 'a-zA-Z0-9\n' '-')"
WEBSITE_PORT="${WEBSITE_PORT:-3010}"
CLUB_APP_PORT="${CLUB_APP_PORT:-3011}"
API_PORT=5100
DEV_MEDIA="${DEV_MEDIA:-$HOME/furria-dev-media}"
WORKER_IMAGE=furria-dev-media-worker:latest
WORKER=furria-dev-media-worker
WAHA=furria-dev-waha
WAHA_IMAGE=devlikeapro/waha:gows-2026.10.1
DB_CONNECTION="Host=localhost;Port=5432;Database=furria;Username=furria;Password=furria"
DEV_DB=furria-dev-postgres
PROD_PROJECT="${PROD_PROJECT:-furria}"
DEV_BACKUPS="${DEV_BACKUPS:-$HOME/furria-dev-backups}"
DEV_KEEP_PEOPLE="${DEV_KEEP_PEOPLE:-}"
PRODUCTION_COPY_MARK=".production-copy"

mkdir -p "$STATE" "$DEV_MEDIA"

port_busy() { ss -ltn "sport = :$1" | grep -q LISTEN; }
container_running() { [ "$(docker inspect --type container -f '{{.State.Running}}' "$1" 2>/dev/null)" = "true" ]; }

ensure_container() { # name, port, docker run args...
  local name=$1 port=$2
  shift 2
  if container_running "$name"; then
    echo "✓ $name running"
  elif docker inspect --type container "$name" >/dev/null 2>&1; then
    docker start "$name" >/dev/null && echo "▶ $name started"
  elif port_busy "$port"; then
    echo "✓ :$port already in use — assuming $name is provided elsewhere"
  else
    docker run -d --name "$name" "$@" >/dev/null && echo "▶ $name created"
  fi
}

node_run() { # extra docker args..., -- , command
  docker run --user "$(id -u):$(id -g)" -e HOME=/tmp -e COREPACK_ENABLE_DOWNLOAD_PROMPT=0 \
    -v "$ROOT:$ROOT" -w "$ROOT/web" "$@"
}

start_vite() { # app, port
  local app=$1 port=$2 name="furria-dev-$1-$SLUG"
  if container_running "$name"; then echo "✓ $app running"; return; fi
  if port_busy "$port"; then echo "✗ :$port busy — set ${app^^}_PORT"; return 1; fi
  docker rm -f "$name" >/dev/null 2>&1 || true
  node_run -d --name "$name" --network host "$NODE_IMAGE" \
    sh -c "corepack pnpm --filter @furria/$app dev --host --port $port --strictPort" >/dev/null
  echo "▶ $app on :$port"
}

start_api() {
  if [ -f "$STATE/api.pid" ] && kill -0 "$(cat "$STATE/api.pid")" 2>/dev/null; then
    echo "✓ api running"; return
  fi
  if port_busy "$API_PORT"; then echo "✓ :$API_PORT already in use — assuming API runs elsewhere"; return; fi
  # exec: $! is the session leader, so `down` can kill dotnet run + the API as one group
  local gateway
  gateway="$(docker network inspect bridge -f '{{ (index .IPAM.Config 0).Gateway }}')"
  (cd "$ROOT/server" && Media__RootPath="$DEV_MEDIA" exec setsid dotnet run --project src/Furria.Api \
    --urls "http://localhost:$API_PORT;http://$gateway:$API_PORT" >"$STATE/api.log" 2>&1 </dev/null) &
  echo $! >"$STATE/api.pid"
  echo "▶ api on :$API_PORT (log: .dev/api.log)"
}

stop_api() {
  [ -f "$STATE/api.pid" ] || return 0
  local pid
  pid="$(cat "$STATE/api.pid")"
  kill -- "-$pid" 2>/dev/null && echo "■ api stopped" || true
  rm -f "$STATE/api.pid"
}

build_worker() { # snap docker cannot read ~/.herdr, so the build context is piped as a tar
  echo "… building $WORKER_IMAGE"
  (cd "$ROOT/server" && tar -c --exclude=bin --exclude=obj --exclude=.media --exclude=tests . |
    docker build -q -f src/Furria.MediaWorker/Dockerfile -t "$WORKER_IMAGE" - >/dev/null)
}

start_worker() {
  docker image inspect "$WORKER_IMAGE" >/dev/null 2>&1 || build_worker
  local stray
  stray="$(docker ps --format '{{.Names}}' | grep '^furria-dev-media-worker-' || true)"
  [ -z "$stray" ] || echo "⚠ other dev media workers steal jobs into their own folders — remove: $stray"
  ensure_container "$WORKER" 0 --restart unless-stopped --network host --user "$(id -u):$(id -g)" \
    -e Media__RootPath=/media -e "ConnectionStrings__AppDb=$DB_CONNECTION" \
    -v "$DEV_MEDIA:/media" "$WORKER_IMAGE"
}

start_waha() { # the session volume keeps the linked device across restarts
  ensure_container "$WAHA" 3100 --restart unless-stopped -p 127.0.0.1:3100:3000 \
    --add-host host.docker.internal:host-gateway \
    -e WHATSAPP_DEFAULT_ENGINE=GOWS -e WHATSAPP_RESTART_ALL_SESSIONS=true \
    -e WAHA_API_KEY=furria-development-waha-api-key \
    -e WAHA_DASHBOARD_USERNAME=furria -e WAHA_DASHBOARD_PASSWORD=furria \
    -e "WHATSAPP_HOOK_URL=http://host.docker.internal:$API_PORT/api/whatsapp/webhook" \
    -e WHATSAPP_HOOK_EVENTS=session.status,poll.vote,poll.vote.failed,event.response,group.v2.participants,message \
    -e WHATSAPP_HOOK_HMAC_KEY=furria-development-whatsapp-webhook-key \
    -v furria-dev-waha-sessions:/app/.sessions "$WAHA_IMAGE"
}

start_postgres() {
  ensure_container "$DEV_DB" 5432 -p 127.0.0.1:5432:5432 \
    -e POSTGRES_USER=furria -e POSTGRES_PASSWORD=furria -e POSTGRES_DB=furria \
    -v furria-dev-postgres:/var/lib/postgresql postgres:18.6-alpine
  until docker exec "$DEV_DB" pg_isready -U furria -q; do sleep 1; done
}

dev_psql() { docker exec -i "$DEV_DB" psql -U furria -v ON_ERROR_STOP=1 -q "$@"; }

prod_container() { # compose service
  local id
  id="$(docker ps -q --filter "label=com.docker.compose.project=$PROD_PROJECT" \
    --filter "label=com.docker.compose.service=$1")"
  [ -n "$id" ] || { echo "✗ production $1 is not running (PROD_PROJECT=$PROD_PROJECT)" >&2; return 1; }
  echo "$id"
}

strip_production_copy() { # stamp
  [[ "$DEV_KEEP_PEOPLE" =~ ^[0-9]*(,[0-9]+)*$ ]] || { echo "✗ DEV_KEEP_PEOPLE must be person ids" >&2; return 1; }
  dev_psql -d furria -v keep="{$DEV_KEEP_PEOPLE}" -v mark="production copy $1" <<'SQL'
BEGIN;
DELETE FROM push_subscription;
DELETE FROM outbox_push;
DELETE FROM outbox_calendar_push;
DELETE FROM outbox_mail;
DELETE FROM outbox_whatsapp;
DELETE FROM inbox_whatsapp;
DELETE FROM linked_whatsapp_group;
DELETE FROM whatsapp_group_add;
DELETE FROM whatsapp_message;
DELETE FROM club_assistant_notice;
DELETE FROM club_assistant_question;
UPDATE club_assistant_settings SET is_enabled = false;
DELETE FROM data_protection_keys;
DELETE FROM account_passkey;
DELETE FROM passkey_challenge;
DELETE FROM refresh_token;
DELETE FROM email_confirmation;

UPDATE account
SET email = masked.address, user_name = masked.address,
    normalized_email = upper(masked.address), normalized_user_name = upper(masked.address),
    phone_number = NULL
FROM (SELECT id, coalesce('person-' || person_id, 'account-' || id) || '@furria.invalid' AS address FROM account) masked
WHERE account.id = masked.id AND NOT account.is_managing_login
  AND (account.person_id IS NULL OR account.person_id <> ALL (:'keep'::int[]));
UPDATE person
SET email = CASE WHEN email IS NULL THEN NULL ELSE 'person-' || id || '@furria.invalid' END,
    phone = CASE WHEN phone IS NULL THEN NULL ELSE '+49 0' || lpad(id::text, 9, '0') END
WHERE id <> ALL (:'keep'::int[]);
UPDATE intake
SET email = CASE WHEN email IS NULL THEN NULL ELSE 'intake-' || id || '@furria.invalid' END,
    phone = CASE WHEN phone IS NULL THEN NULL ELSE '+49 0' || lpad(id::text, 9, '0') END;
UPDATE membership_application
SET email = CASE WHEN email IS NULL THEN NULL ELSE 'application-' || id || '@furria.invalid' END,
    phone = CASE WHEN phone IS NULL THEN NULL ELSE '+49 0' || lpad(id::text, 9, '0') END;
UPDATE club_record
SET email = CASE WHEN email IS NULL THEN NULL ELSE 'club-' || id || '@furria.invalid' END,
    phone = CASE WHEN phone IS NULL THEN NULL ELSE '+49 0' || lpad(id::text, 9, '0') END;
COMMENT ON DATABASE furria IS :'mark';
COMMIT;
SQL
  echo "▶ dev database = production copy; real contact details kept only for people: ${DEV_KEEP_PEOPLE:-none}"
}

prod_copy() {
  local database api media stamp dump
  database="$(prod_container postgres)"
  api="$(prod_container api)"
  media="$(docker inspect -f '{{range .Mounts}}{{if eq .Destination "/media"}}{{.Source}}{{end}}{{end}}' "$api")"
  [ -d "$media" ] || { echo "✗ production media folder not found" >&2; return 1; }

  down
  docker stop "$WORKER" >/dev/null 2>&1 || true
  start_postgres
  stamp="$(date +%Y%m%d-%H%M%S)"
  mkdir -p "$DEV_BACKUPS"
  local origin
  origin="$(dev_psql -d postgres -tAc \
    "select coalesce(shobj_description(oid, 'pg_database'), 'seeded') from pg_database where datname = 'furria'")"
  if [ -n "$origin" ] && [ "$origin" = "${origin#production copy}" ]; then
    docker exec "$DEV_DB" pg_dump -U furria -d furria -Fc >"$DEV_BACKUPS/database-$stamp.dump"
    echo "■ seeded dev database kept: $DEV_BACKUPS/database-$stamp.dump"
  fi

  dump="$STATE/production.dump"
  trap "rm -f '$dump'" EXIT
  docker exec "$database" sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' >"$dump"
  docker exec "$DEV_DB" dropdb -U furria --force --if-exists furria
  docker exec "$DEV_DB" createdb -U furria furria
  docker exec -i "$DEV_DB" pg_restore -U furria -d furria --no-owner --exit-on-error <"$dump"
  rm -f "$dump"
  strip_production_copy "$stamp"

  if [ -f "$DEV_MEDIA/$PRODUCTION_COPY_MARK" ]; then
    rm -rf "${DEV_MEDIA:?}"
  elif [ -d "$DEV_MEDIA" ]; then
    mv "$DEV_MEDIA" "$DEV_BACKUPS/media-$stamp"
    echo "■ seeded dev media kept: $DEV_BACKUPS/media-$stamp"
  fi
  cp -r --preserve=mode,timestamps "$media" "$DEV_MEDIA"
  touch "$DEV_MEDIA/$PRODUCTION_COPY_MARK"
  echo "▶ dev media = production copy"

  up
}

up() {
  start_postgres
  ensure_container furria-dev-mailpit 8025 -p 127.0.0.1:1025:1025 -p 127.0.0.1:8025:8025 axllent/mailpit:v1.27

  if [ ! -d "$ROOT/web/node_modules" ]; then
    echo "… pnpm install"
    node_run --rm "$NODE_IMAGE" sh -c "corepack pnpm config set store-dir /tmp/store && corepack pnpm install --frozen-lockfile"
  fi

  start_waha
  start_worker
  start_api
  start_vite website "$WEBSITE_PORT"
  start_vite club-app "$CLUB_APP_PORT"

  local ip
  ip="$(hostname -I | awk '{print $1}')"
  echo
  echo "Website:  http://$ip:$WEBSITE_PORT"
  echo "Club app: http://$ip:$CLUB_APP_PORT"
  echo "Mailpit:  http://127.0.0.1:8025"
}

down() {
  stop_api
  for app in website club-app; do
    docker rm -f "furria-dev-$app-$SLUG" >/dev/null 2>&1 && echo "■ $app stopped" || true
  done
}

down_all() {
  down
  docker stop "$WORKER" "$WAHA" furria-dev-postgres furria-dev-mailpit >/dev/null 2>&1 &&
    echo "■ media worker + WAHA + postgres + mailpit stopped" || true
}

status() {
  for c in furria-dev-postgres furria-dev-mailpit "$WAHA" "$WORKER" "furria-dev-website-$SLUG" "furria-dev-club-app-$SLUG"; do
    container_running "$c" && echo "● $c" || echo "○ $c"
  done
  if [ -f "$STATE/api.pid" ] && kill -0 "$(cat "$STATE/api.pid")" 2>/dev/null; then
    echo "● api (pid $(cat "$STATE/api.pid"))"
  else
    echo "○ api"
  fi
}

logs() {
  case "${1:-api}" in
    api) tail -f "$STATE/api.log" ;;
    website | club-app) docker logs -f "furria-dev-$1-$SLUG" ;;
    *) echo "unknown: $1" >&2; exit 1 ;;
  esac
}

case "${1:-}" in
  up) up ;;
  down) down ;;
  down-all) down_all ;;
  restart) down; up ;;
  prod-copy) prod_copy ;;
  worker-build) build_worker; docker rm -f "$WORKER" >/dev/null 2>&1 || true; start_worker ;;
  status) status ;;
  logs) logs "${2:-}" ;;
  *) sed -n '2,25p' "$0" | sed 's/^# \{0,1\}//'; exit 1 ;;
esac
