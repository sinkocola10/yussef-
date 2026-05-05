#!/usr/bin/env bash
# Test all API routes used by tij-user and tij-admin via gateway (localhost:8000).
# Usage: ./scripts/test-all-api-routes.sh

set -e
BASE="${TIJ_BASE_URL:-http://localhost:8000}"
ADMIN_AUTH="authenticator=1000&password=123456"
USER_AUTH="authenticator=1001&password=123456"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

pass() { echo -e "${GREEN}PASS${NC} $1"; }
fail() { echo -e "${RED}FAIL${NC} $1 (HTTP $2)"; }
warn() { echo -e "${YELLOW}SKIP${NC} $1 ($2)"; }

# Get token (auth body as JSON)
get_token() {
  local auth="$1"
  local user_id=$(echo "$auth" | sed 's/.*authenticator=\([0-9]*\).*/\1/')
  local pass=$(echo "$auth" | sed 's/.*password=\([^&]*\).*/\1/')
  curl -s -X POST "$BASE/auth/login" \
    -H "Content-Type: application/json" \
    -d "{\"authenticator\":\"$user_id\",\"password\":\"$pass\"}" | grep -o '"token":"[^"]*"' | cut -d'"' -f4
}

# GET and expect 2xx, 404 (no resource), or 403 (forbidden / not your resource)
get_ok() {
  local method="${2:-GET}"
  local code=$(curl -s -o /dev/null -w "%{http_code}" -X "$method" -H "Authorization: Bearer $TOKEN" "$1")
  if [[ "$code" =~ ^[23] ]]; then pass "$method $1 → $code"; return 0; fi
  if [[ "$code" == "404" ]]; then pass "$method $1 → 404 (no resource)"; return 0; fi
  if [[ "$code" == "403" ]]; then pass "$method $1 → 403 (forbidden/expected)"; return 0; fi
  fail "$1" "$code"; return 1
}

# POST and expect 2xx or 4xx (validation)
post_ok() {
  local body="$2"
  local code=$(curl -s -o /dev/null -w "%{http_code}" -X POST -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" -d "$body" "$1")
  if [[ "$code" =~ ^[23] ]]; then pass "POST $1 → $code"; return 0; fi
  if [[ "$code" =~ ^4 ]]; then pass "POST $1 → $code (validation/expected)"; return 0; fi
  fail "POST $1" "$code"; return 1
}

# PUT/PATCH/DELETE
put_ok() {
  local code=$(curl -s -o /dev/null -w "%{http_code}" -X PUT -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" -d "$2" "$1")
  if [[ "$code" =~ ^[234] ]]; then pass "PUT $1 → $code"; return 0; fi
  fail "PUT $1" "$code"; return 1
}
patch_ok() {
  local code=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" -d "$2" "$1")
  if [[ "$code" =~ ^[234] ]]; then pass "PATCH $1 → $code"; return 0; fi
  fail "PATCH $1" "$code"; return 1
}
delete_ok() {
  local code=$(curl -s -o /dev/null -w "%{http_code}" -X DELETE -H "Authorization: Bearer $TOKEN" "$1")
  if [[ "$code" =~ ^[234] ]]; then pass "DELETE $1 → $code"; return 0; fi
  fail "DELETE $1" "$code"; return 1
}

FAIL_COUNT=0

run_test() {
  if ! "$@"; then FAIL_COUNT=$((FAIL_COUNT+1)); fi
}

echo "=============================================="
echo "Base URL: $BASE"
echo "=============================================="

echo ""
echo "--- Auth (login) ---"
# Login to get tokens
ADMIN_TOKEN=$(get_token "$ADMIN_AUTH")
USER_TOKEN=$(get_token "$USER_AUTH")
if [[ -z "$ADMIN_TOKEN" ]]; then echo "Could not get admin token"; exit 1; fi
if [[ -z "$USER_TOKEN" ]]; then echo "Could not get user token"; exit 1; fi
echo "Admin and user tokens obtained."

echo ""
echo "========== ADMIN FLOW (tij-admin) =========="
TOKEN="$ADMIN_TOKEN"

echo "--- Auth ---"
run_test get_ok "$BASE/auth/me"

echo "--- Users (tij-auth) ---"
run_test get_ok "$BASE/admin/users"
run_test post_ok "$BASE/admin/users" '{"firstName":"Test","lastName":"Api","email":"testapi@test.com","phone":"+212600000099","password":"123456","role":"USER"}'
run_test get_ok "$BASE/admin/users/1"
# PUT/DELETE on user 1 might be restricted; use a created user id if needed
run_test get_ok "$BASE/admin/users/999"  # 404 ok

echo "--- Governorates (tij-auth) ---"
run_test get_ok "$BASE/admin/governorates"

echo "--- Agencies (tij-auth) ---"
run_test get_ok "$BASE/admin/agencies"
run_test get_ok "$BASE/admin/agencies/1"
run_test post_ok "$BASE/admin/agencies" '{"code":"AG99","name":"Test Agency","governorateCode":"12","address":"Test"}'
run_test put_ok "$BASE/admin/agencies/1" '{"code":"AG1","name":"Agency 1","governorateCode":"12","address":""}'

echo "--- Audit logs (tij-auth) ---"
run_test get_ok "$BASE/admin/audit-logs?page=0&size=10"

echo "--- Appointments (tij-appointments) ---"
run_test get_ok "$BASE/api/admin/appointments"
run_test patch_ok "$BASE/api/admin/appointments/1/status" '{"status":"completed"}' 2>/dev/null || true
run_test patch_ok "$BASE/api/admin/appointments/99999/status" '{"status":"cancelled"}'  # 404 ok

echo "--- Services (tij-appointments) ---"
run_test get_ok "$BASE/api/admin/services"
run_test post_ok "$BASE/api/admin/services" '{"key":"TEST","name":"Test Service"}'
# Get first service id for PUT/DELETE (optional)
run_test get_ok "$BASE/api/admin/services/1"
run_test put_ok "$BASE/api/admin/services/1" '{"key":"SVC1","name":"Service 1"}'
# run_test delete_ok "$BASE/api/admin/services/1"  # may remove seed data

echo "--- Branches (tij-appointments) ---"
run_test get_ok "$BASE/api/admin/branches"
run_test post_ok "$BASE/api/admin/branches" '{"code":"BR99","name":"Test Branch","address":"Test"}'
run_test get_ok "$BASE/api/admin/branches/1"
run_test put_ok "$BASE/api/admin/branches/1" '{"code":"BR1","name":"Branch 1","address":""}'

echo "--- Cards (tij-api core) ---"
run_test get_ok "$BASE/api/admin/cards"
run_test post_ok "$BASE/api/admin/cards" '{"userId":2,"type":"virtual"}'
run_test get_ok "$BASE/api/admin/cards/1"
run_test put_ok "$BASE/api/admin/cards/1" '{"type":"physical","balanceOrLimit":100}'
run_test patch_ok "$BASE/api/admin/cards/1/status" '{"status":"active"}'

echo "--- Transactions (tij-transfers) ---"
run_test get_ok "$BASE/api/admin/transactions"

echo "--- Transfers (tij-transfers) ---"
run_test get_ok "$BASE/api/admin/transfers"

echo "--- Saving plans admin (tij-savings) ---"
run_test get_ok "$BASE/api/admin/saving-plans"

echo "--- Accounts / Deposit (tij-transfers per nginx) ---"
run_test get_ok "$BASE/api/admin/accounts"
run_test post_ok "$BASE/api/admin/accounts/2/deposit" '{"amount":10}'
run_test post_ok "$BASE/api/admin/accounts/2/withdraw" '{"amount":5}'

echo ""
echo "========== USER FLOW (tij-user) =========="
TOKEN="$USER_TOKEN"

echo "--- Auth ---"
run_test get_ok "$BASE/auth/me"

echo "--- Account (tij-api core) ---"
run_test get_ok "$BASE/api/user/account"

echo "--- Cards (tij-api core) ---"
run_test get_ok "$BASE/api/user/cards"

echo "--- Transactions (tij-transfers) ---"
run_test get_ok "$BASE/api/user/transactions"

echo "--- Beneficiaries search (tij-transfers) ---"
run_test get_ok "$BASE/api/user/beneficiaries/search?q=1"

echo "--- Transfers (tij-transfers) ---"
run_test get_ok "$BASE/api/user/transfers"
run_test post_ok "$BASE/api/user/transfers" '{"recipientUserId":3,"amount":1,"reference":"test"}'

echo "--- Saving plans (tij-savings) ---"
run_test get_ok "$BASE/api/user/saving-plans"
run_test post_ok "$BASE/api/user/saving-plans" '{"name":"Test Plan","monthlySaving":50,"currentAmount":0,"targetAmount":500}'
run_test get_ok "$BASE/api/user/saving-plans/1"
run_test put_ok "$BASE/api/user/saving-plans/1" '{"name":"Plan 1","monthlySaving":50,"currentAmount":0,"targetAmount":500}'
run_test get_ok "$BASE/api/user/saving-plans/1/contributions"
run_test post_ok "$BASE/api/user/saving-plans/1/deposit" '{"amount":10}'
run_test post_ok "$BASE/api/user/saving-plans/1/withdraw" '{"amount":5}'

echo "--- Services (tij-appointments) ---"
run_test get_ok "$BASE/api/user/services"

echo "--- Branches (tij-appointments) ---"
run_test get_ok "$BASE/api/user/branches"

echo "--- Appointments (tij-appointments) ---"
run_test get_ok "$BASE/api/user/appointments"
# Book appointment (serviceId 1, branchId 1, future date)
run_test post_ok "$BASE/api/user/appointments" '{"serviceId":1,"branchId":1,"date":"2026-12-01","time":"10:00"}'
run_test patch_ok "$BASE/api/user/appointments/1/status" '{"status":"cancelled"}'

echo "--- AI / Chat (tij-ai) ---"
run_test get_ok "$BASE/ai/conversations"
run_test get_ok "$BASE/ai/conversations/1/messages"  # 404 ok if no conv
run_test post_ok "$BASE/ai/chat" '{"message":"Hello","conversation_id":null}'

echo ""
echo "=============================================="
if [[ $FAIL_COUNT -eq 0 ]]; then
  echo -e "${GREEN}All route checks passed.${NC}"
  exit 0
else
  echo -e "${RED}$FAIL_COUNT check(s) failed.${NC}"
  exit 1
fi
