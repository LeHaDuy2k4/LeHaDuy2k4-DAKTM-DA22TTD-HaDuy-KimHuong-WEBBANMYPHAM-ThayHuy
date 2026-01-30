const mongoose = require("mongoose");

const gioHangSchema = new mongoose.Schema(
  {
    // ===========================
    // 🔹 LIÊN KẾT NGƯỜI DÙNG
    // ===========================
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NguoiDung", 
      required: [true, "Giỏ hàng phải thuộc về một người dùng"],
      unique: true // Mỗi người dùng chỉ có 1 giỏ hàng Active (đang mua)
    },

    // ===========================
    // 🔹 DANH SÁCH SẢN PHẨM
    // ===========================
    products: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "SanPham", // Liên kết chính xác với model SanPham bạn cung cấp
          required: true
        },
        quantity: {
          type: Number,
          required: true,
          default: 1,
          min: [1, "Số lượng phải ít nhất là 1"]
        },
        // Lưu lại giá tại thời điểm thêm vào giỏ (Lấy từ SanPham.donGia)
        // Lý do: Nếu giá sản phẩm gốc thay đổi, giá trong giỏ của khách không nên đổi đột ngột khi chưa thanh toán
        price: {
          type: Number,
          required: true,
          min: 0
        }
      }
    ],

    // ===========================
    // 🔹 TRẠNG THÁI GIỎ HÀNG
    // ===========================
    status: {
      type: Number,
      default: 0, // 0: Active (Đang chọn mua), 1: Completed (Đã đặt hàng/Chuyển thành hóa đơn)
      enum: [0, 1] 
    },

    // ===========================
    // 🔹 TỔNG TIỀN (Tự động tính toán)
    // ===========================
    totalPrice: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true, // Tự động tạo createdAt, updatedAt
    collection: "carts" 
  }
);

/**
 * 🛠 MIDDLEWARE: TỰ ĐỘNG TÍNH TỔNG TIỀN TRƯỚC KHI LƯU
 * Mỗi khi lệnh .save() được gọi, hàm này sẽ chạy để cộng dồn tiền.
 */
gioHangSchema.pre("save", function(next) {
  if (this.products && this.products.length > 0) {
    // Tính tổng: (Số lượng * Đơn giá) của từng món
    this.totalPrice = this.products.reduce((total, item) => {
      return total + (item.quantity * item.price);
    }, 0);
  } else {
    this.totalPrice = 0;
  }
  next();
});

const GioHang = mongoose.model("GioHang", gioHangSchema);

module.exports = GioHang;