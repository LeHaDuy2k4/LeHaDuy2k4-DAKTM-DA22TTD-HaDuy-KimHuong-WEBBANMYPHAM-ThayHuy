const express = require("express");
const router = express.Router();

// 1. IMPORT MIDDLEWARE
const { protect, admin } = require("../middlewares/authMiddleware");

// 2. IMPORT CONTROLLER
// ⚠️ QUAN TRỌNG: Kiểm tra kỹ đường dẫn file controller của bạn
// Nếu file ở: backend/controllers/products/thuonghieuController.js (như bạn viết)
const controller = require("../controllers/products/thuonghieuController"); 

// Nếu file ở: backend/controllers/thuonghieuController.js (cấu trúc phẳng)
// const controller = require("../controllers/thuonghieuController");

// ==============================
// ĐỊNH NGHĨA ROUTES
// ==============================

// Cụm route gốc: /api/thuonghieu
router.route("/")
  .get(controller.getAllThuongHieu)           // 🔓 Public: Xem danh sách
  .post(protect, admin, controller.createThuongHieu);  // 🔒 Private: Admin thêm mới

// Cụm route theo ID: /api/thuonghieu/:id
router.route("/:id")
  .get(controller.getThuongHieuById)          // 🔓 Public: Xem chi tiết
  .put(protect, admin, controller.updateThuongHieu)    // 🔒 Private: Admin sửa
  .delete(protect, admin, controller.deleteThuongHieu); // 🔒 Private: Admin xóa

module.exports = router;