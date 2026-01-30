const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

// 1. IMPORT MIDDLEWARE
const { protect, admin } = require("../middlewares/authMiddleware");

// Middleware ownerOrAdmin (Giữ nguyên logic fallback của bạn)
let ownerOrAdmin; 
try {
  ownerOrAdmin = require("../middlewares/ownerOrAdmin");
} catch (e) {
  console.warn("⚠️ Chưa có middleware ownerOrAdmin, đang dùng tạm quyền Admin.");
  ownerOrAdmin = admin; 
}


const controller = require("../controllers/users/nguoidungController"); 

// =====================
// Validate ObjectId (Middleware kiểm tra ID)
// =====================
const validateObjectId = (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    return res.status(400).json({ message: "ID người dùng không hợp lệ" });
  }
  next();
};

// =====================
// Routes
// =====================

// 1. Lấy danh sách user – chỉ admin
// GET /api/nguoidung
router.get(
  "/",
  protect,
  admin,
  controller.getAllUsers // ✅ Đã sửa từ getAll -> getAllUsers
);

// 🔥 [MỚI] Cập nhật Profile cá nhân (User tự sửa mình)
// ⚠️ QUAN TRỌNG: Phải đặt route này TRƯỚC route /:id
// PUT /api/nguoidung/profile
router.put(
  "/profile",
  protect, 
  controller.updateUserProfile // ✅ Hàm này tên vẫn giữ nguyên
);

// 2. Lấy thông tin 1 user – chủ tài khoản hoặc admin
// GET /api/nguoidung/:id
router.get(
  "/:id",
  protect,
  validateObjectId,
  ownerOrAdmin,
  controller.getUserById // ✅ Đã sửa từ getById -> getUserById
);

// 3. Cập nhật user (Admin/Manager sửa user khác)
// PUT /api/nguoidung/:id
router.put(
  "/:id",
  protect,
  validateObjectId,
  ownerOrAdmin,
  controller.updateUser // ✅ Đã sửa từ update -> updateUser
);

// 4. Xoá user – chỉ admin
// DELETE /api/nguoidung/:id
router.delete(
  "/:id",
  protect,
  validateObjectId,
  admin,
  controller.deleteUser // ✅ Đã sửa từ remove -> deleteUser
);

module.exports = router;