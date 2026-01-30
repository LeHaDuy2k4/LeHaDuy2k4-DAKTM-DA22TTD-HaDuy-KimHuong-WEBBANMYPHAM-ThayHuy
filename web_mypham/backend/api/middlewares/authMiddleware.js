const jwt = require("jsonwebtoken");
const User = require("../models/nguoidungModels");

// 1️⃣ Hàm xác thực đăng nhập (PROTECT)
const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Tìm user và bỏ qua trường password
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({ message: "User không tồn tại" });
      }

      next();
    } catch (error) {
      console.error(error);
      res.status(401).json({ message: "Token không hợp lệ" });
    }
  }

  if (!token) {
    res.status(401).json({ message: "Không có token, chưa đăng nhập" });
  }
};

// 2️⃣ Hàm kiểm tra quyền Admin (ADMIN)
const admin = (req, res, next) => {
  if (req.user && req.user.isAdmin) {
    next(); // Cho qua
  } else {
    res.status(403).json({ message: "Không có quyền Admin" }); // Chặn lại
  }
};

// Xuất ra cả 2 hàm cùng lúc
module.exports = { protect, admin };