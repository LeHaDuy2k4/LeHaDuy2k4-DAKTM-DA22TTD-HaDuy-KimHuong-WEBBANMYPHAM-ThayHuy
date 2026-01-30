const mongoose = require("mongoose");

const donHangSchema = new mongoose.Schema(
  {
    // 1. Người đặt hàng
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "NguoiDung",
      required: true
    },

    // 2. Thông tin giao hàng
    shippingInfo: {
      fullname: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      note: { type: String }
    },

    // 3. Danh sách sản phẩm trong đơn
    orderItems: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "SanPham",
          required: true
        },
        tenSP: { type: String, required: true },
        hinhAnh: { type: String, required: true },
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
        isReviewed: { 
          type: Boolean, 
          required: true, 
          default: false 
        }
      }
    ],

    // 4. Tổng tiền đơn hàng
    totalPrice: { type: Number, required: true, default: 0 },

    // 5. Trạng thái đơn hàng
    status: {
      type: String,
      // 🔥 Cập nhật thêm 2 trạng thái mới phục vụ trả hàng
      enum: ["Chờ xác nhận", "Đang giao", "Đã giao", "Đã hủy", "Yêu cầu trả hàng", "Đã trả hàng"],
      default: "Chờ xác nhận"
    },

    // 6. Phương thức thanh toán
    paymentMethod: {
      type: String,
      default: "COD"
    },

    // 🔥 7. [MỚI] THÔNG TIN TRẢ HÀNG (RETURN POLICY)
    returnInfo: {
      isReturnRequested: { type: Boolean, default: false }, // Đã gửi yêu cầu chưa
      reason: { type: String },                             // Lý do khách nhập
      adminNote: { type: String },                          // Phản hồi từ Admin
      requestedAt: { type: Date },                          // Ngày khách gửi yêu cầu
      processedAt: { type: Date },                          // Ngày Admin xử lý (Duyệt/Từ chối)
      returnStatus: {
        type: String,
        enum: ["Chờ duyệt", "Đã duyệt", "Từ chối"],
        default: "Chờ duyệt"
      }
    }
  },
  { 
    timestamps: true, 
    collection: "orders" 
  }
);

// Thêm index để Admin thống kê đơn hàng/trả hàng nhanh hơn
donHangSchema.index({ status: 1 });
donHangSchema.index({ "returnInfo.isReturnRequested": 1 });

module.exports = mongoose.model("DonHang", donHangSchema);