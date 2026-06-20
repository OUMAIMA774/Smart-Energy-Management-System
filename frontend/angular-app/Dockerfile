# Multi-stage Dockerfile for Angular Frontend

# Stage 1: Build
FROM node:20-alpine AS build
WORKDIR /app

# Copy package files
COPY frontend/angular-app/package.json frontend/angular-app/package-lock.json ./

# Install dependencies (including dev dependencies for build)
RUN npm install --legacy-peer-deps

# Copy source code
COPY frontend/angular-app/ ./

# Build the application for production
RUN npm run build

# Stage 2: Production with Nginx
FROM nginx:1.25-alpine

# Copy built application from build stage (Angular 17+ outputs to browser subdirectory)
COPY --from=build /app/dist/angular-app/browser /usr/share/nginx/html

# Copy custom nginx configurations
COPY frontend/angular-app/nginx-main.conf /etc/nginx/nginx.conf
COPY frontend/angular-app/nginx.conf /etc/nginx/conf.d/default.conf

# Create nginx directories and set permissions (nginx user already exists in base image)
RUN mkdir -p /var/cache/nginx /var/log/nginx /var/run && \
    chown -R nginx:nginx /usr/share/nginx/html /var/cache/nginx /var/log/nginx /var/run /etc/nginx/conf.d

# Switch to non-root user
USER nginx

# Expose port 80
EXPOSE 80

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=30s --retries=3 \
    CMD wget --no-verbose --tries=1 --spider http://localhost/ || exit 1

# Start nginx
CMD ["nginx", "-g", "daemon off;"]