# Multi-stage build for static site
FROM nginx:alpine AS builder

# Copy game files into nginx
COPY . /usr/share/nginx/html/

# Production stage
FROM nginx:alpine

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD wget --quiet --tries=1 --spider http://localhost/ || exit 1

# Copy nginx config
COPY nginx.conf /etc/nginx/nginx.conf

# Copy built assets from builder
COPY --from=builder /usr/share/nginx/html /usr/share/nginx/html

# Expose port
EXPOSE 80

# Start nginx
CMD ["nginx", "-g", "daemon off;"]
