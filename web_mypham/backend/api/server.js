require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

// 1. IMPORT MODEL ĐỂ CHECK DỮ LIỆU SEED
const NguoiDung = require("./models/nguoidungModels");

// 2. IMPORT ROUTES
const authRoutes = require("./routes/authRoutes");
const nguoidungRoutes = require("./routes/nguoidungRoutes");
const danhmucRoutes = require("./routes/danhmucRoutes"); // ✅ Mới thêm
const thuonghieuRoutes = require("./routes/thuonghieuRoutes");
const sanphamRoutes = require("./routes/sanphamRoutes"); // ✅ Mới thêm (nhớ tạo file này nếu chưa có)
const giohangRoutes = require("./routes/giohangRoutes");
const donhangRoutes = require("./routes/donhangRoutes");
const trinhchieuRoutes = require("./routes/trinhchieuRoutes");
const lienheRoutes = require("./routes/lienheRoutes");
const thongkeRoutes = require("./routes/thongkeRoutes");
const app = express();
const port = process.env.PORT || 5000;

// ==========================================
// 3. MIDDLEWARE
// ==========================================
app.use(cors());
// Tăng giới hạn json lên 50mb để upload ảnh base64 thoải mái
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Log request (để debug)
app.use((req, res, next) => {
  console.log(`>>> ${req.method} ${req.originalUrl}`);
  next();
});

// ==========================================
// 4. ROUTES
// ==========================================
app.use("/api/auth", authRoutes);
app.use("/api/nguoidung", nguoidungRoutes);
app.use("/api/danhmuc", danhmucRoutes); // ✅ Đã kích hoạt API Danh mục
app.use("/api/thuonghieu", thuonghieuRoutes);
app.use("/api/sanpham", sanphamRoutes); // ✅ Đã kích hoạt API Sản phẩm
app.use("/api/giohang", giohangRoutes);
app.use("/api/donhang", donhangRoutes);
app.use("/api/trinhchieu", trinhchieuRoutes);
app.use("/api/lienhe", lienheRoutes);
app.use("/api/thongke", thongkeRoutes);
// Route mặc định kiểm tra server
app.get("/", (req, res) => {
  res.send("API is running...");
});

// ==========================================
// 5. ERROR HANDLING
// ==========================================
app.use((req, res, next) => {
  res.status(404);
  next(new Error(`Not Found - ${req.originalUrl}`));
});

app.use((err, req, res, next) => {
  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;
  console.error("GLOBAL ERROR:", err.message);
  res.status(statusCode).json({
    success: false,
    message: err.message,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
});

// ==========================================
// 6. KHỞI ĐỘNG SERVER & SEED DATA
// ==========================================
connectDB().then(() => {
  
  // 🔥 TỰ ĐỘNG TẠO ADMIN NẾU DB TRỐNG
  seedAdminUser();

  app.listen(port, () => {
    console.log(`🚀 Server running at http://localhost:${port}`);
  });
});

// ==========================================
// 🛠 HÀM: TỰ ĐỘNG TẠO ADMIN (SEED)
// ==========================================
const seedAdminUser = async () => {
  try {
    const count = await NguoiDung.countDocuments();
    
    if (count === 0) {
      console.log("⚡ Database đang trống! Đang tạo tài khoản Admin mặc định...");
      
      await NguoiDung.create({
        username: "admin",
        password: "123456", 
        email: "admin@gmail.com",
        fullname: "Super Admin",
        phone: "0909000111",
        gender: "Nam",
        address: "Trụ sở chính",
        isAdmin: true
      });

      console.log("✅ Đã tạo Admin thành công!");
      console.log("👉 Tài khoản: admin | Pass: 123456");
    } else {
      console.log("👍 Database đã có dữ liệu. Bỏ qua bước tạo Admin.");
    }
  } catch (error) {
    console.error("❌ Lỗi khi tạo Admin seed:", error.message);
  }
};