const express = require("express");
const router = express.Router();

// 1. IMPORT MIDDLEWARE
const { protect, admin } = require("../middlewares/authMiddleware");

// 2. IMPORT CONTROLLER
// ⚠️ QUAN TRỌNG: Kiểm tra kỹ đường dẫn file controller của bạn
// Nếu file ở: backend/controllers/products/danhmucController.js (như bạn viết)
const controller = require("../controllers/products/danhmucController"); 

// Nếu file ở: backend/controllers/danhmucController.js (cấu trúc phẳng)
// const controller = require("../controllers/danhmucController");

// ==============================
// ĐỊNH NGHĨA ROUTES
// ==============================

// Cụm route gốc: /api/danhmuc
router.route("/")
  .get(controller.getAllDanhMuc)          // 🔓 Public: Xem danh sách
  .post(protect, admin, controller.createDanhMuc); // 🔒 Private: Admin thêm mới

// Cụm route theo ID: /api/danhmuc/:id
router.route("/:id")
  .get(controller.getDanhMucById)         // 🔓 Public: Xem chi tiết
  .put(protect, admin, controller.updateDanhMuc)   // 🔒 Private: Admin sửa
  .delete(protect, admin, controller.deleteDanhMuc); // 🔒 Private: Admin xóa

module.exports = router;