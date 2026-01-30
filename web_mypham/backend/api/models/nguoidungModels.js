const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const nguoiDungSchema = new mongoose.Schema(
  {
    // ===========================
    // 🔹 THÔNG TIN ĐĂNG NHẬP
    // ===========================
    username: {
      type: String,
      required: [true, "Vui lòng nhập tên đăng nhập"],
      unique: true,
      trim: true,
      index: true
    },

    email: {
      type: String,
      required: [true, "Vui lòng nhập Email"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        "Email không hợp lệ"
      ]
    },

    password: {
      type: String,
      required: [true, "Vui lòng nhập mật khẩu"],
      minlength: [6, "Mật khẩu phải có ít nhất 6 ký tự"],
      select: false // 🔒 Quan trọng: Mặc định không lấy field này khi query
    },

    // ===========================
    // 🔹 THÔNG TIN CÁ NHÂN
    // ===========================
    fullname: {
      type: String,
      required: [true, "Vui lòng nhập họ tên đầy đủ"],
      trim: true
    },

    phone: {
      type: String,
      required: [true, "Vui lòng nhập số điện thoại"],
      trim: true
    },

    gender: {
      type: String,
      enum: ["Nam", "Nữ", "Khác"],
      default: "Khác"
    },

    address: {
      type: String,
      default: "", // Địa chỉ giao hàng
      trim: true
    },

    avatar: {
      type: String,
      default: "" // URL ảnh đại diện
    },

    // ===========================
    // 🔹 PHÂN QUYỀN
    // ===========================
    isAdmin: {
      type: Boolean,
      default: false,
    }
  },
  {
    timestamps: true, // Tự động tạo createdAt và updatedAt
    
    // 🔴 SỬA QUAN TRỌNG TẠI ĐÂY:
    // Đổi từ "nguoidungs" thành "users" để khớp với dữ liệu đã seed
    collection: "users" 
  }
);

// =================================================
// 🔐 MIDDLEWARE: Hash mật khẩu trước khi lưu
// =================================================
nguoiDungSchema.pre("save", async function (next) {
  // Chỉ hash nếu mật khẩu bị thay đổi (hoặc tạo mới)
  if (!this.isModified("password")) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// =================================================
// 🔑 METHOD: So sánh mật khẩu (Dùng khi đăng nhập)
// =================================================
nguoiDungSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// =================================================
// 🛡️ OUTPUT: Tự động xóa password khi trả về JSON
// =================================================
const deleteSensitiveInfo = (doc, ret) => {
  delete ret.password; // Xóa mật khẩu
  delete ret.__v;      // Xóa version key
  return ret;
};

nguoiDungSchema.set("toJSON", { transform: deleteSensitiveInfo });
nguoiDungSchema.set("toObject", { transform: deleteSensitiveInfo });

const NguoiDung = mongoose.model("NguoiDung", nguoiDungSchema);

module.exports = NguoiDung;