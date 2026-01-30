const mongoose = require("mongoose");

const thuongHieuSchema = new mongoose.Schema(
  {
    // MongoDB tự tạo _id (tương ứng maTH trong ảnh)
    tenTH: {
      type: String,
      required: [true, "Vui lòng nhập tên thương hiệu"],
      trim: true,
      unique: true, // Tên thương hiệu không được trùng
      maxlength: 100 // Tương ứng varchar(100)
    },
    quocGia: {
      type: String,
      trim: true,
      maxlength: 100 // Tương ứng varchar(100)
    },
    moTa: {
      type: String,
      trim: true,
      maxlength: 255 // Tương ứng varchar(255)
    }
  },
  {
    timestamps: true, // Tự động tạo createdAt, updatedAt
    collection: "thuonghieus",
  }
);

module.exports = mongoose.model("ThuongHieu", thuongHieuSchema);