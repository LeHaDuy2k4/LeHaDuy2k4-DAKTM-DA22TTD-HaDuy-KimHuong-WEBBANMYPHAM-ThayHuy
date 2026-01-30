const express = require("express");
const router = express.Router();

// 1. IMPORT CONTROLLER
// Lưu ý: Trỏ đúng đường dẫn tới file controller mới đổi tên
const { 
  getTrinhChieu, 
  getAllTrinhChieuAdmin, 
  createTrinhChieu, 
  deleteTrinhChieu, 
  toggleTrinhChieuStatus 
} = require("../controllers/other/trinhchieuController");

// 2. IMPORT MIDDLEWARE
const { protect, admin } = require("../middlewares/authMiddleware");

// ==============================
// ĐỊNH NGHĨA ROUTES
// ==============================

// A. PUBLIC (Cho người dùng xem)
// GET /api/trinhchieu
router.get("/", getTrinhChieu);


// B. ADMIN (Quản lý)
// GET /api/trinhchieu/admin - Lấy tất cả (kể cả ẩn)
router.get("/admin", protect, admin, getAllTrinhChieuAdmin);

// POST /api/trinhchieu - Thêm ảnh mới
router.post("/", protect, admin, createTrinhChieu);

// DELETE /api/trinhchieu/:id - Xóa ảnh
router.delete("/:id", protect, admin, deleteTrinhChieu);

// PUT /api/trinhchieu/:id/toggle - Ẩn/Hiện ảnh
router.put("/:id/toggle", protect, admin, toggleTrinhChieuStatus);

module.exports = router;