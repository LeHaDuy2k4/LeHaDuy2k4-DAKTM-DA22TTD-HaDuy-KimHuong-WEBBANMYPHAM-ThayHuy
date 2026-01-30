const mongoose = require("mongoose");

const danhMucSchema = new mongoose.Schema(
  {
    // MongoDB tự tạo _id (tương ứng maDM trong ảnh)
    tenDM: {
      type: String,
      required: [true, "Vui lòng nhập tên danh mục"],
      trim: true,
      unique: true // Tên danh mục không được trùng
    },
    moTa: {
      type: String,
      trim: true
    }
  },
  {
    timestamps: true, // Tự động tạo createdAt, updatedAt
    collection: "danhmucs",
  }
);

module.exports = mongoose.model("DanhMuc", danhMucSchema);