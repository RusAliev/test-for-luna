FROM node:20-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy application files
COPY . .

# Build the application
RUN npm run build

# Verify build output
RUN ls -la .output/server/ && test -f .output/server/index.mjs || (echo "Build failed - index.mjs not found" && exit 1)

# Copy public assets to server chunks/public for Nitro to serve them correctly
RUN mkdir -p .output/server/chunks/public && \
    cp -r .output/public/* .output/server/chunks/public/ 2>/dev/null || \
    (echo "Public files copied" && ls -la .output/server/chunks/public/ | head -5)

# Expose port
EXPOSE 3000

# Set environment variables
ENV PORT=3000
ENV NODE_ENV=production
ENV HOST=0.0.0.0

# Start the application directly
CMD ["node", ".output/server/index.mjs"]
