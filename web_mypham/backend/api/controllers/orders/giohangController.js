const asyncHandler = require("express-async-handler");
const GioHang = require("../../models/giohangModels");
const SanPham = require("../../models/sanphamModels");

// ==================================================
// 1. LẤY GIỎ HÀNG
// ==================================================
const getCart = asyncHandler(async (req, res) => {
  // Tìm giỏ hàng của user
  let cart = await GioHang.findOne({ user: req.user._id });

  // Nếu chưa có, tạo mới giỏ rỗng ngay lập tức
  if (!cart) {
    cart = await GioHang.create({
      user: req.user._id,
      products: [],
      totalPrice: 0
    });
  }

  // Populate để lấy thông tin chi tiết sản phẩm (Tên, Hình ảnh, Tồn kho)
  await cart.populate("products.product", "tenSP hinhAnh donGia soluongTon");

  res.json(cart);
});

// ==================================================
// 2. THÊM SẢN PHẨM VÀO GIỎ
// ==================================================
const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const qty = parseInt(quantity) || 1;

  // 1. Kiểm tra sản phẩm
  const productDB = await SanPham.findById(productId);
  if (!productDB) {
    res.status(404);
    throw new Error("Sản phẩm không tồn tại");
  }
  
  if (productDB.soluongTon < qty) {
    res.status(400);
    throw new Error(`Kho chỉ còn ${productDB.soluongTon} sản phẩm`);
  }

  // 2. Tìm giỏ hàng
  let cart = await GioHang.findOne({ user: req.user._id });

  // 3. Nếu chưa có giỏ -> Tạo mới
  if (!cart) {
    cart = await GioHang.create({
      user: req.user._id,
      products: [{ 
        product: productId, 
        quantity: qty, 
        price: productDB.donGia,
        name: productDB.tenSP,
        image: productDB.hinhAnh 
      }],
      totalPrice: productDB.donGia * qty
    });
  } else {
    // 4. Nếu đã có giỏ -> Cập nhật
    const itemIndex = cart.products.findIndex(p => p.product.toString() === productId);

    if (itemIndex > -1) {
      // Sản phẩm đã có -> Tăng số lượng
      cart.products[itemIndex].quantity += qty;
    } else {
      // Sản phẩm chưa có -> Thêm mới
      cart.products.push({
        product: productId,
        quantity: qty,
        price: productDB.donGia, // Lưu giá tại thời điểm thêm
        name: productDB.tenSP,
        image: productDB.hinhAnh
      });
    }

    // 🔥 Tính lại tổng tiền thủ công để đảm bảo chính xác
    cart.totalPrice = cart.products.reduce((acc, item) => acc + item.quantity * item.price, 0);
    
    await cart.save();
  }

  res.json(cart);
});

// ==================================================
// 3. CẬP NHẬT SỐ LƯỢNG (Tăng/Giảm trong giỏ)
// ==================================================
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body; 
  const productId = req.params.id;

  const cart = await GioHang.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error("Giỏ hàng không tồn tại");
  }

  // Tìm vị trí sản phẩm
  const itemIndex = cart.products.findIndex(p => p.product.toString() === productId);

  if (itemIndex === -1) {
    res.status(404);
    throw new Error("Sản phẩm không có trong giỏ hàng");
  }

  if (quantity <= 0) {
    // Nếu số lượng <= 0 thì xóa luôn
    cart.products.splice(itemIndex, 1);
  } else {
    // Cập nhật số lượng
    cart.products[itemIndex].quantity = quantity;
  }

  // Tính lại tổng tiền
  cart.totalPrice = cart.products.reduce((acc, item) => acc + item.quantity * item.price, 0);

  await cart.save();
  res.json(cart);
});

// ==================================================
// 4. XÓA SẢN PHẨM KHỎI GIỎ
// ==================================================
const removeCartItem = asyncHandler(async (req, res) => {
  const productId = req.params.id;

  const cart = await GioHang.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error("Giỏ hàng không tồn tại");
  }

  // Lọc giữ lại những sản phẩm KHÔNG phải là sản phẩm cần xóa
  cart.products = cart.products.filter(p => p.product.toString() !== productId);

  // Tính lại tổng tiền
  cart.totalPrice = cart.products.reduce((acc, item) => acc + item.quantity * item.price, 0);

  await cart.save();
  res.json(cart);
});

// ==================================================
// 5. LÀM TRỐNG GIỎ HÀNG
// ==================================================
const clearCart = asyncHandler(async (req, res) => {
  const cart = await GioHang.findOne({ user: req.user._id });
  
  if (cart) {
    cart.products = [];
    cart.totalPrice = 0;
    await cart.save();
  }

  res.json({ success: true, message: "Đã làm trống giỏ hàng" });
});

// 🔥 QUAN TRỌNG: Xuất tất cả các hàm
module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart
};