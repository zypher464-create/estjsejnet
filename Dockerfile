# Step 1: Build Phase
FROM node:18-alpine AS builder

WORKDIR /app

# Copy dependency files first for caching
COPY package*.json ./

# Install dependencies
RUN npm ci

# Copy source files
COPY . .

# Build the production React app (outputs to /app/dist)
RUN npm run build

# Step 2: Serve Phase
FROM nginx:alpine

# Copy the custom Nginx config for SPA routing
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copy production build assets from build phase
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port (Cloud Run, standard hosting, etc.)
EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
