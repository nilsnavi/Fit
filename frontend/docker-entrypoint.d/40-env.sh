#!/bin/sh
set -eu

cat > /usr/share/nginx/html/env.js <<EOF
window.__APP_CONFIG__ = {
  API_URL: "${API_URL:-/api}"
};
EOF
