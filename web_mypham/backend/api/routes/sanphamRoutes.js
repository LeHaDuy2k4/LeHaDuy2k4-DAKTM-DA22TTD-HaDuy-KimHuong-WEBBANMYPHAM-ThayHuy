const express = require("express");
const router = express.Router();

// 1. IMPORT CONTROLLER
const {
  createSanPham,
  getAllSanPham,
  getNewProducts,         // 🔥 Mới: Hàng mới về
  getBestSellingProducts, // 🔥 Mới: Bán chạy
  getSaleProducts,        // 🔥 Mới: Khuyến mãi
  getFilters,
  getSanPhamById,
  updateSanPham,
  deleteSanPham,
  createProductReview,
  getAllReviewsAdmin,
  deleteReviewAdmin,
  getMyReviews,
  deleteMyReview
} = require("../controllers/products/sanphamController");

// 2. IMPORT MIDDLEWARE
const { protect, admin } = require("../middlewares/authMiddleware");

// ==============================
// ĐỊNH NGHĨA ROUTES
// ==============================

// -----------------------------------------------------------
// NHÓM 1: CÁC ROUTE TĨNH & TIỆN ÍCH (Đặt trên cùng)
// -----------------------------------------------------------

// A. PUBLIC - LẤY DANH SÁCH THEO DANH MỤC ĐẶC BIỆT
router.get("/new", getNewProducts);           // GET /api/sanpham/new
router.get("/best-selling", getBestSellingProducts); // GET /api/sanpham/best-selling
router.get("/sale", getSaleProducts);         // GET /api/sanpham/sale
router.get("/filters", getFilters);           // Lấy bộ lọc công cụ

// B. ADMIN - QUẢN LÝ ĐÁNH GIÁ
router.get("/admin/reviews", protect, admin, getAllReviewsAdmin);
router.delete("/reviews/:productId/:reviewId", protect, admin, deleteReviewAdmin);

// C. USER - QUẢN LÝ ĐÁNH GIÁ CÁ NHÂN
router.get("/mine/reviews", protect, getMyReviews);
router.delete("/mine/reviews/:productId/:reviewId", protect, deleteMyReview);


// -----------------------------------------------------------
// NHÓM 2: ROUTE GỐC (/api/sanpham)
// -----------------------------------------------------------

router
  .route("/")
  .get(getAllSanPham)                   // 🔓 Public: Xem tất cả/Tìm kiếm
  .post(protect, admin, createSanPham); // 🔒 Admin: Thêm mới (có giaGoc)


// -----------------------------------------------------------
// NHÓM 3: ROUTE CHỨC NĂNG CON
// -----------------------------------------------------------

// [USER] Đánh giá sản phẩm (yêu cầu login & đã mua hàng)
router.route("/:id/reviews").post(protect, createProductReview);


// -----------------------------------------------------------
// NHÓM 4: ROUTE THEO ID (DYNAMIC ROUTES - Đặt cuối cùng)
// -----------------------------------------------------------

router
  .route("/:id")
  .get(getSanPhamById)                    // 🔓 Public: Chi tiết SP
  .put(protect, admin, updateSanPham)     // 🔒 Admin: Cập nhật
  .delete(protect, admin, deleteSanPham); // 🔒 Admin: Xóa SP

module.exports = router;