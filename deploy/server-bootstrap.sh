#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="/var/www/advanced-algorithms-review"
CONF_PATH="/etc/nginx/conf.d/advanced-algorithms-review.conf"
CERT_ROOT="/etc/nginx/ssl/algo.cyruszhang.online"

if command -v dnf >/dev/null 2>&1; then
  sudo dnf install -y nginx
elif command -v yum >/dev/null 2>&1; then
  sudo yum install -y nginx
else
  echo "Neither dnf nor yum was found. Please install nginx manually." >&2
  exit 1
fi

sudo mkdir -p "$APP_ROOT"

sudo tee "$CONF_PATH" >/dev/null <<'NGINX'
server {
    listen 443 ssl http2;
    server_name algo.cyruszhang.online;

    ssl_certificate     /etc/nginx/ssl/algo.cyruszhang.online/fullchain.pem;
    ssl_certificate_key /etc/nginx/ssl/algo.cyruszhang.online/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 1d;

    add_header Strict-Transport-Security "max-age=31536000" always;

    access_log /var/log/nginx/algo.cyruszhang.online.access.log;
    error_log  /var/log/nginx/algo.cyruszhang.online.error.log warn;

    root /var/www/advanced-algorithms-review;
    index index.html;

    location / {
        try_files $uri /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
        try_files $uri =404;
    }
}
NGINX

if [ ! -f "$CERT_ROOT/fullchain.pem" ] || [ ! -f "$CERT_ROOT/privkey.pem" ]; then
  echo "Missing certificate for algo.cyruszhang.online under $CERT_ROOT." >&2
  echo "Issue the certificate first, then rerun this script." >&2
  exit 1
fi

sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx

echo "Nginx is ready. Point algo.cyruszhang.online to this server, then open https://algo.cyruszhang.online/."
