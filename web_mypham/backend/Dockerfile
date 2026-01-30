# Sử dụng Node.js bản nhẹ (Alpine)
FROM node:18-alpine

# Thiết lập thư mục làm việc bên trong container
WORKDIR /usr/src/app

# 1. Copy file package từ thư mục api vào root của container
# Làm bước này trước để tận dụng Docker Cache (nếu code đổi mà package.json không đổi thì không cần install lại)
COPY api/package.json api/package-lock.json ./

# 2. Cài đặt dependencies
RUN npm install

# 3. Copy toàn bộ mã nguồn từ thư mục api vào container
COPY api/ .

# Mở port 5000 (Khớp với port trong server.js)
EXPOSE 5000

# 4. QUAN TRỌNG: Dùng "npm start" thay vì "node server.js"
# Lý do: Để chạy được chuỗi lệnh "node seed.js && node server.js" đã cài trong package.json
CMD ["npm", "start"]