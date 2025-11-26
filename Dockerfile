# Stage 1: Build Angular application
FROM node:20-alpine AS build

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --legacy-peer-deps

# Copy project files
COPY . .

# Build Angular app for production
RUN npm run build 

# Stage 2: Serve with Nginx
FROM nginx:alpine

# Copy built Angular app from build stage to /app/project
COPY --from=build /app/dist/KsaWebIframe/   /app/project/

# Copy custom nginx configuration (optional)
COPY nginx.conf /etc/nginx/nginx.conf

# Expose port 80
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]