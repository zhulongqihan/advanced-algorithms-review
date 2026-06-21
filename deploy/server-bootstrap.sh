#!/usr/bin/env bash
set -euo pipefail

APP_ROOT="/var/www/advanced-algorithms-review"
CONF_PATH="/etc/nginx/conf.d/advanced-algorithms-review.conf"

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
    listen 80;
    server_name cyruszhang.online www.cyruszhang.online;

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

sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx

echo "Nginx is ready. Point cyruszhang.online and www.cyruszhang.online to this server, then push to main."
