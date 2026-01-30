FROM nginx:alpine

# Copy frontend files
COPY pages/ /usr/share/nginx/html/
COPY image/ /usr/share/nginx/html/image/

# Copy nginx config để proxy API
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
