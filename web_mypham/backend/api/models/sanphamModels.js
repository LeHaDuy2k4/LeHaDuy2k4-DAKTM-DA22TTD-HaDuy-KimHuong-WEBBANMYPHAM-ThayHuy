const mongoose = require("mongoose");

// ==================================================
// 1. SCHEMA CON: ĐÁNH GIÁ (REVIEW)
// ==================================================
const reviewSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "NguoiDung", 
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "DonHang",
    }
  },
  { timestamps: true }
);

// ==================================================
// 2. SCHEMA CHÍNH: SẢN PHẨM
// ==================================================
const sanPhamSchema = new mongoose.Schema(
  {
    tenSP: {
      type: String,
      required: [true, "Vui lòng nhập tên sản phẩm"],
      trim: true,
      maxlength: 150
    },
    donGia: {
      type: Number,
      required: [true, "Vui lòng nhập đơn giá bán"],
      min: 0
    },
    // 🔥 GIÁ GỐC: Dùng để lọc hàng KHUYẾN MÃI (giaGoc > donGia)
    giaGoc: { 
      type: Number, 
      required: true, 
      default: 0,
      min: 0
    },
    soluongTon: {
      type: Number,
      required: [true, "Vui lòng nhập số lượng tồn"],
      min: 0,
      default: 0
    },
    moTa: { type: String, trim: true },
    hinhAnh: { type: String },
    
    danhMuc: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "DanhMuc",
      required: [true, "Sản phẩm phải thuộc một danh mục"]
    },
    thuongHieu: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ThuongHieu",
      required: [true, "Sản phẩm phải thuộc một thương hiệu"]
    },

    trangThai: {
      type: Number,
      default: 1 // 1: Hiện, 0: Ẩn
    },

    reviews: [reviewSchema],
    rating: { type: Number, required: true, default: 0 },
    numReviews: { type: Number, required: true, default: 0 },

    // 🔥 ĐÃ BÁN: Dùng để lọc hàng BÁN CHẠY
    daBan: {
      type: Number,
      required: true,
      default: 0,
      index: true // Thêm index để lọc nhanh hơn
    }
  },
  {
    timestamps: true, // 🔥 Tạo createdAt để lọc HÀNG MỚI VỀ
    collection: "sanphams",
  }
);

// Tạo index để tìm kiếm và lọc nhanh
sanPhamSchema.index({ tenSP: 'text' });
sanPhamSchema.index({ createdAt: -1 }); // Index cho hàng mới về

module.exports = mongoose.model("SanPham", sanPhamSchema);