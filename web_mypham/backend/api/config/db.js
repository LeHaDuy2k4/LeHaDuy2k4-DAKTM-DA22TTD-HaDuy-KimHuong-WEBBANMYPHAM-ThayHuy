const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        // 👇 In ra để kiểm tra xem biến môi trường có nhận đúng không
        // (Rất hữu ích để check xem nó đang nhận 'localhost' hay 'mongo')
        console.log(`📡 Đang thử kết nối tới Database...`);
        
        const conn = await mongoose.connect(process.env.MONGO_URI, {
            // Tùy chọn này giúp Mongoose không bị treo mãi nếu DB chưa sẵn sàng
            // Nó sẽ thử trong 5 giây, nếu không được thì báo lỗi để Docker restart lại
            serverSelectionTimeoutMS: 5000, 
        });

        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
        // 👇 In ra tên Database để chắc chắn bạn không đang dùng db 'test'
        console.log(`🗄️  Database Name: ${conn.connection.name}`); 

    } catch (error) {
        console.error(`❌ Lỗi kết nối: ${error.message}`);
        
        // In thêm gợi ý để bạn dễ sửa lỗi
        if (error.message.includes('ECONNREFUSED')) {
            console.error('👉 Gợi ý: Kiểm tra lại MONGO_URI trong docker-compose.yml. Đảm bảo port 27017 đang mở.');
        }
        
        // Thoát ứng dụng để Docker biết là có lỗi và tự khởi động lại (Restart)
        process.exit(1);
    }
};

module.exports = connectDB;