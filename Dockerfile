# Build
FROM node:18-alpine AS builder
WORKDIR /app

# Define build arguments
ARG VITE_API_URL
ARG VITE_WS_API
ARG VITE_ENABLE_TYPING_EFFECT
ARG VITE_MOBILE_MENU_SIDE_LEFT
ARG VITE_FILE_FORMAT

# Set environment variables from build args
ENV VITE_API_URL=$VITE_API_URL
ENV VITE_WS_API=$VITE_WS_API
ENV VITE_ENABLE_TYPING_EFFECT=$VITE_ENABLE_TYPING_EFFECT
ENV VITE_MOBILE_MENU_SIDE_LEFT=$VITE_MOBILE_MENU_SIDE_LEFT
ENV VITE_FILE_FORMAT=$VITE_FILE_FORMAT

COPY . .
RUN npm install && npm run build

# Serve
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
