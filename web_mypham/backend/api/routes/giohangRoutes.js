const express = require("express");
const router = express.Router();
const { protect } = require("../middlewares/authMiddleware"); // Bắt buộc phải đăng nhập
const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
} = require("../controllers/orders/giohangController");

// Tất cả thao tác giỏ hàng đều cần đăng nhập
router.use(protect);

router.route("/")
  .get(getCart)       // Xem giỏ
  .post(addToCart)    // Thêm vào giỏ
  .delete(clearCart); // Xóa sạch giỏ

router.route("/item/:id")
  .put(updateCartItem)    // Sửa số lượng (ID là ID sản phẩm)
  .delete(removeCartItem); // Xóa 1 món (ID là ID sản phẩm)

module.exports = router;