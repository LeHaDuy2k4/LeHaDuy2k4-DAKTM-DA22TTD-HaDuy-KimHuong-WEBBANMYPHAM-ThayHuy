const asyncHandler = require("express-async-handler");

// IMPORT MODELS
const SanPham = require("../../models/sanphamModels");
const DanhMuc = require("../../models/danhmucModels");
const ThuongHieu = require("../../models/thuonghieuModels");
const DonHang = require("../../models/donhangModels");

// ==============================================================================
// 1. LẤY DANH SÁCH SẢN PHẨM (PUBLIC - CÓ LỌC & PHÂN TRANG)
// ==============================================================================
const getAllSanPham = asyncHandler(async (req, res) => {
  try {
    const { category, brand, search, sort } = req.query;
    let query = { trangThai: 1 };

    if (search) {
      query.tenSP = { $regex: search, $options: "i" };
    }

    if (category && category !== "Tất cả") {
      const dmObj = await DanhMuc.findOne({
        tenDM: { $regex: new RegExp("^" + category + "$", "i") }
      });
      if (dmObj) query.danhMuc = dmObj._id;
      else return res.json([]);
    }

    if (brand && brand !== "Tất cả") {
      const thObj = await ThuongHieu.findOne({
        tenTH: { $regex: new RegExp("^" + brand + "$", "i") }
      });
      if (thObj) query.thuongHieu = thObj._id;
      else return res.json([]);
    }

    let sortOption = { createdAt: -1 };
    if (sort === "price_asc") sortOption = { donGia: 1 };
    else if (sort === "price_desc") sortOption = { donGia: -1 };
    else if (sort === "best_selling") sortOption = { daBan: -1 };

    const list = await SanPham.find(query)
      .populate("danhMuc", "tenDM")
      .populate("thuongHieu", "tenTH")
      .sort(sortOption);

    res.json(list);
  } catch (error) {
    res.status(500);
    throw new Error("Lỗi khi lấy danh sách sản phẩm: " + error.message);
  }
});

// ==============================================================================
// 🔥 1.1 LẤY SẢN PHẨM MỚI VỀ (PUBLIC - TRANG CHỦ)
// ==============================================================================
const getNewProducts = asyncHandler(async (req, res) => {
  // Lấy 8 sản phẩm mới nhất dựa trên thời gian tạo
  const products = await SanPham.find({ trangThai: 1 })
    .sort({ createdAt: -1 })
    .limit(8)
    .populate("thuongHieu", "tenTH");
  res.json(products);
});

// ==============================================================================
// 🔥 1.2 LẤY SẢN PHẨM BÁN CHẠY (PUBLIC - TRANG CHỦ)
// ==============================================================================
const getBestSellingProducts = asyncHandler(async (req, res) => {
  // Lấy 8 sản phẩm có số lượng daBan cao nhất
  const products = await SanPham.find({ trangThai: 1 })
    .sort({ daBan: -1 })
    .limit(8)
    .populate("thuongHieu", "tenTH");
  res.json(products);
});

// ==============================================================================
// 🔥 1.3 LẤY SẢN PHẨM KHUYẾN MÃI (PUBLIC - LỌC THỦ CÔNG)
// ==============================================================================
const getSaleProducts = asyncHandler(async (req, res) => {
  // Lọc sản phẩm có giaGoc > donGia (Khuyến mãi thủ công)
  const products = await SanPham.find({
    trangThai: 1,
    giaGoc: { $gt: 0 },
    $expr: { $gt: ["$giaGoc", "$donGia"] }
  })
    .limit(8)
    .populate("thuongHieu", "tenTH");
  res.json(products);
});

// ==============================================================================
// 2. LẤY CHI TIẾT SẢN PHẨM (PUBLIC)
// ==============================================================================
const getSanPhamById = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.findById(req.params.id)
    .populate("danhMuc", "tenDM")
    .populate("thuongHieu", "tenTH")
    .populate("reviews.user", "fullname avatar");

  if (!sanPham) {
    res.status(404);
    throw new Error("Không tìm thấy sản phẩm");
  }
  res.json(sanPham);
});

// ==============================================================================
// 3. TẠO SẢN PHẨM MỚI (ADMIN)
// ==============================================================================
const createSanPham = asyncHandler(async (req, res) => {
  const { tenSP, donGia, giaGoc, danhMuc, thuongHieu, soluongTon, moTa, hinhAnh } = req.body;

  if (!tenSP || !donGia || !danhMuc || !thuongHieu) {
    res.status(400);
    throw new Error("Vui lòng nhập đầy đủ thông tin bắt buộc");
  }

  const sanPham = await SanPham.create({
    tenSP,
    donGia,
    giaGoc: giaGoc || 0,
    danhMuc,
    thuongHieu,
    soluongTon: soluongTon || 0,
    moTa,
    hinhAnh,
    trangThai: 1
  });

  res.status(201).json({ success: true, message: "Thêm sản phẩm thành công", data: sanPham });
});

// ==============================================================================
// 4. CẬP NHẬT SẢN PHẨM (ADMIN)
// ==============================================================================
const updateSanPham = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.findById(req.params.id);
  if (!sanPham) {
    res.status(404);
    throw new Error("Không tìm thấy sản phẩm");
  }

  const updatedSanPham = await SanPham.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, message: "Cập nhật thành công", data: updatedSanPham });
});

// ==============================================================================
// 5. XÓA SẢN PHẨM (ADMIN)
// ==============================================================================
const deleteSanPham = asyncHandler(async (req, res) => {
  const sanPham = await SanPham.findById(req.params.id);
  if (!sanPham) {
    res.status(404);
    throw new Error("Không tìm thấy sản phẩm");
  }
  await sanPham.deleteOne();
  res.json({ success: true, message: "Xóa sản phẩm thành công" });
});

// ==============================================================================
// 6. LẤY MENU BỘ LỌC (PUBLIC)
// ==============================================================================
const getFilters = asyncHandler(async (req, res) => {
  const categories = await DanhMuc.find({}, "tenDM");
  const brands = await ThuongHieu.find({}, "tenTH");
  res.json({
    categories: categories.map(c => c.tenDM),
    brands: brands.map(b => b.tenTH)
  });
});

// ==============================================================================
// 7. [USER] TẠO ĐÁNH GIÁ (REVIEW)
// ==============================================================================
const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment, orderId } = req.body;
  const productId = req.params.id;

  const order = await DonHang.findOne({
    _id: orderId,
    user: req.user._id,
    "orderItems.product": productId
  });

  if (!order) {
    res.status(404);
    throw new Error("Không tìm thấy đơn hàng chứa sản phẩm này.");
  }

  if (order.status !== "Đã giao" && order.status !== "Đã giao hàng") {
    res.status(400);
    throw new Error("Đơn hàng chưa hoàn thành, bạn chưa thể đánh giá.");
  }

  const orderItem = order.orderItems.find(
    (item) => item.product.toString() === productId.toString()
  );

  if (orderItem.isReviewed) {
    res.status(400);
    throw new Error("Sản phẩm này trong đơn hàng đã được đánh giá rồi.");
  }

  const product = await SanPham.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error("Sản phẩm không tồn tại trong hệ thống.");
  }

  const review = {
    name: req.user.fullname || req.user.username,
    rating: Number(rating),
    comment,
    user: req.user._id,
    order: orderId
  };

  product.reviews.push(review);
  product.numReviews = product.reviews.length;
  product.rating = product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

  await product.save();
  orderItem.isReviewed = true;
  await order.save();

  res.status(201).json({ message: "Đánh giá thành công" });
});

// ==============================================================================
// 8. [ADMIN] QUẢN LÝ REVIEW
// ==============================================================================
const getAllReviewsAdmin = asyncHandler(async (req, res) => {
  const products = await SanPham.find({ "reviews.0": { $exists: true } })
    .select("tenSP hinhAnh reviews")
    .populate("reviews.user", "fullname");

  let allReviews = [];
  products.forEach(product => {
    product.reviews.forEach(review => {
      allReviews.push({
        _id: review._id,
        productId: product._id,
        productName: product.tenSP,
        productImage: product.hinhAnh,
        userName: review.user ? review.user.fullname : review.name,
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt
      });
    });
  });

  allReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(allReviews);
});

const deleteReviewAdmin = asyncHandler(async (req, res) => {
  const { productId, reviewId } = req.params;
  const product = await SanPham.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error("Sản phẩm không tồn tại");
  }

  const reviews = product.reviews.filter((review) => review._id.toString() !== reviewId.toString());
  product.reviews = reviews;
  product.numReviews = reviews.length;
  product.rating = reviews.length === 0 ? 0 : reviews.reduce((acc, item) => item.rating + acc, 0) / reviews.length;

  await product.save();
  res.json({ message: "Đã xóa đánh giá thành công" });
});

// ==============================================================================
// 9. [USER] QUẢN LÝ REVIEW CÁ NHÂN
// ==============================================================================
const getMyReviews = asyncHandler(async (req, res) => {
  const products = await SanPham.find({ "reviews.user": req.user._id })
    .select("tenSP hinhAnh reviews")
    .populate("reviews.user", "fullname avatar");

  let myReviews = [];
  products.forEach((product) => {
    product.reviews.forEach((review) => {
      if (review.user && review.user._id.toString() === req.user._id.toString()) {
        myReviews.push({
          _id: review._id,
          productId: product._id,
          productName: product.tenSP,
          productImage: product.hinhAnh,
          rating: review.rating,
          comment: review.comment,
          createdAt: review.createdAt,
        });
      }
    });
  });

  myReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(myReviews);
});

const deleteMyReview = asyncHandler(async (req, res) => {
  const { productId, reviewId } = req.params;
  const product = await SanPham.findById(productId);
  if (!product) {
    res.status(404);
    throw new Error("Sản phẩm không tồn tại");
  }

  const reviewIndex = product.reviews.findIndex(
    (r) => r._id.toString() === reviewId && r.user.toString() === req.user._id.toString()
  );

  if (reviewIndex === -1) {
    res.status(404);
    throw new Error("Không tìm thấy đánh giá hoặc bạn không có quyền xóa");
  }

  product.reviews.splice(reviewIndex, 1);
  product.numReviews = product.reviews.length;
  product.rating = product.reviews.length === 0 ? 0 : product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length;

  await product.save();
  res.json({ message: "Đã xóa đánh giá thành công" });
});

// 🔥 XUẤT MODULE (NHỚ THÊM 3 HÀM MỚI VÀO ĐÂY)
module.exports = {
  createSanPham,
  getAllSanPham,
  getNewProducts,        // 🔥 Mới
  getBestSellingProducts, // 🔥 Mới
  getSaleProducts,        // 🔥 Mới
  getSanPhamById,
  updateSanPham,
  deleteSanPham,
  getFilters,
  createProductReview,
  getAllReviewsAdmin,
  deleteReviewAdmin,
  getMyReviews,
  deleteMyReview
};