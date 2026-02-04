# Use Bun base image
FROM oven/bun:1 as base
WORKDIR /app

# Install dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy application files
COPY . .

# Expose port
EXPOSE 3001

# Start the server
CMD ["bun", "run", "index.ts"]
