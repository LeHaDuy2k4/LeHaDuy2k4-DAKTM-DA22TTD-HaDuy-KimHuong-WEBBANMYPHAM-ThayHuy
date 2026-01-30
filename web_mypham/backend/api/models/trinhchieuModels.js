const mongoose = require("mongoose");

const trinhChieuSchema = new mongoose.Schema(
  {
    image: { type: String, required: true }, // Link ảnh (Base64 hoặc URL)
    title: { type: String }, // Tiêu đề (VD: Sale 50%)
    link: { type: String }, // Link khi bấm vào (VD: /khuyenmai.html)
    isActive: { type: Boolean, default: true }, // Hiển thị hay ẩn
    order: { type: Number, default: 0 } // Thứ tự sắp xếp
  },
  { timestamps: true }
);

// Đổi tên Model thành "TrinhChieu"
module.exports = mongoose.model("TrinhChieu", trinhChieuSchema);