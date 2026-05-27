# Use a specific Node version for consistency
FROM node:20-alpine

# Set the directory inside the container
WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
# d
RUN npm install

# Copy the rest of your React code
COPY . .

EXPOSE 5173

# We use --host so Vite accepts connections from outside the container
CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]