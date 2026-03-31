# Build stage - Use Node 20
FROM node:20-alpine AS build

WORKDIR /app

# Copy package files
COPY package*.json ./

# Clean install
RUN npm ci --legacy-peer-deps

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install http-server globally
RUN npm install -g http-server

# Copy built files from build stage
COPY --from=build /app/dist/amanah/browser ./dist

EXPOSE 8080

# Run http-server without SSL
CMD ["http-server", "./dist", "-p", "8080", "-a", "0.0.0.0", "--cors", "-c-1", "--proxy", "http://localhost:8080?"]
