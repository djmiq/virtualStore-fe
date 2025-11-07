#!/bin/sh
# Remove default nginx configuration if it exists
rm -f /etc/nginx/conf.d/default.conf

# Substitute environment variables in nginx config template
envsubst '${PORT}' < /etc/nginx/templates/nginx.conf.template > /etc/nginx/conf.d/default.conf

# Verify index.html exists
if [ ! -f /usr/share/nginx/html/index.html ]; then
    echo "ERROR: index.html not found in /usr/share/nginx/html/"
    ls -la /usr/share/nginx/html/
    exit 1
fi

# Test nginx configuration
nginx -t

# Start nginx
exec nginx -g 'daemon off;'

