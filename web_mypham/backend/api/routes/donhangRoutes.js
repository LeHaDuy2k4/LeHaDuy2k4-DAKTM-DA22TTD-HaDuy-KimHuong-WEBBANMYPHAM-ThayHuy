const express = require("express");
const router = express.Router();

// Import Middleware
const { protect, admin } = require("../middlewares/authMiddleware");

// Import Controller
const { 
    createOrder, 
    getMyOrders, 
    getOrderById, 
    getAllOrders, 
    updateOrderStatus, 
    deleteOrder, 
    cancelMyOrder,
    requestReturnOrder, // <-- Hàm mới thêm cho User
    processReturnRequest // <-- Hàm mới thêm cho Admin
} = require("../controllers/orders/donhangController"); 

// ==================================================
// ĐỊNH NGHĨA CÁC ROUTE
// ==================================================

// 1. Thao tác gốc (POST: Đặt hàng / GET: Lấy tất cả đơn cho Admin)
router.route("/")
    .post(protect, createOrder)
    .get(protect, admin, getAllOrders);

// 2. Lấy đơn hàng CỦA TÔI (User đang login)
router.route("/mine").get(protect, getMyOrders);

// 3. Lấy TẤT CẢ đơn hàng (Admin) - Cách 2 nếu bạn dùng đường dẫn /all
router.route("/all").get(protect, admin, getAllOrders);

// 4. Các thao tác cập nhật trạng thái đơn hàng (Admin)
// URL: /api/orders/:id/status
router.route("/:id/status").put(protect, admin, updateOrderStatus);

// 🔥 5. QUY TRÌNH TRẢ HÀNG (RETURN LOGIC)
// User gửi yêu cầu trả hàng: PUT /api/orders/:id/return-request
router.route("/:id/return-request").put(protect, requestReturnOrder);

// Admin xử lý yêu cầu trả hàng: PUT /api/orders/:id/return-process
router.route("/:id/return-process").put(protect, admin, processReturnRequest);

// 6. Hủy đơn hàng (User tự hủy khi đơn còn đang "Chờ xác nhận")
router.route("/:id/cancel").put(protect, cancelMyOrder);

// 7. Thao tác xem chi tiết hoặc xóa theo ID đơn hàng
router.route("/:id")
    .get(protect, getOrderById)             // Xem chi tiết (Admin hoặc Chính chủ)
    .delete(protect, admin, deleteOrder);   // Xóa đơn hàng (Chỉ Admin)

module.exports = router;