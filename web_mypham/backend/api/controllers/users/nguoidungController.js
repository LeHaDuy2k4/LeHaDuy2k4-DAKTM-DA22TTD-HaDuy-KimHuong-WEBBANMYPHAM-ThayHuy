const asyncHandler = require("express-async-handler");
// ⚠️ Kiểm tra kỹ đường dẫn này. Nếu file controller nằm trong folder 'controllers', thì models thường ở '../models'
const User = require("../../models/nguoidungModels"); 

// ==================================================
// 1. LẤY TẤT CẢ USER (Dành cho Admin)
// GET /api/nguoidung
// ==================================================
const getAllUsers = asyncHandler(async (req, res) => {
  // Logic từ Service cũ: tìm tất cả, bỏ field password, sort mới nhất
  const users = await User.find({})
    .select("-password")
    .sort({ createdAt: -1 });

  res.json(users);
});

// ==================================================
// 2. LẤY USER THEO ID (Xem chi tiết)
// GET /api/nguoidung/:id
// ==================================================
const getUserById = asyncHandler(async (req, res) => {
  // Logic từ Service cũ
  const user = await User.findById(req.params.id).select("-password");

  if (user) {
    res.json(user);
  } else {
    res.status(404);
    throw new Error("Người dùng không tồn tại");
  }
});

// ==================================================
// 3. CẬP NHẬT USER (Admin/Manager sửa người khác)
// PUT /api/nguoidung/:id
// ==================================================
const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);

  if (!user) {
    res.status(404);
    throw new Error("User không tồn tại");
  }

  // 🛡️ BẢO MẬT: Chỉ cho phép update các trường này
  // Tuyệt đối không cho sửa 'password' hay 'isAdmin' ở đây nếu không cần thiết
  const allowedUpdates = ["fullname", "phone", "gender", "address", "avatar", "email"];
  
  let hasChange = false;

  allowedUpdates.forEach((field) => {
    if (req.body[field] !== undefined) {
      user[field] = req.body[field];
      hasChange = true;
    }
  });

  if (!hasChange) {
    res.status(400);
    throw new Error("Không có dữ liệu hợp lệ để cập nhật");
  }

  // Lưu vào DB
  const updatedUser = await user.save();

  // Trả về kết quả (bỏ password)
  const userResponse = updatedUser.toObject();
  delete userResponse.password;

  res.json(userResponse);
});

// ==================================================
// 4. NGƯỜI DÙNG TỰ CẬP NHẬT HỒ SƠ
// PUT /api/nguoidung/profile
// ==================================================
const updateUserProfile = asyncHandler(async (req, res) => {
  // Lấy ID từ token (người đang đăng nhập)
  const user = await User.findById(req.user._id);

  if (!user) {
    res.status(404);
    throw new Error("User không tìm thấy");
  }

  // 🛡️ BẢO MẬT CAO: User thường chỉ được sửa thông tin cá nhân
  user.fullname = req.body.fullname || user.fullname;
  user.phone = req.body.phone || user.phone;
  user.gender = req.body.gender || user.gender;
  user.address = req.body.address || user.address;
  user.avatar = req.body.avatar || user.avatar;
  
  // Nếu muốn cho đổi password tại đây (tùy chọn)
  if (req.body.password) {
    user.password = req.body.password;
  }

  const updatedUser = await user.save();

  res.json({
    _id: updatedUser._id,
    username: updatedUser.username,
    email: updatedUser.email,
    fullname: updatedUser.fullname,
    phone: updatedUser.phone,
    gender: updatedUser.gender,
    address: updatedUser.address,
    avatar: updatedUser.avatar,
    isAdmin: updatedUser.isAdmin,
    token: generateToken(updatedUser._id), // Tùy chọn: cấp lại token mới nếu cần
  });
});

// ==================================================
// 5. XÓA USER (Admin)
// DELETE /api/nguoidung/:id
// ==================================================
const deleteUser = asyncHandler(async (req, res) => {
  // 🛡️ Chặn Admin tự xóa chính mình
  if (req.user._id.toString() === req.params.id) {
    res.status(400);
    throw new Error("Bạn không thể tự xóa tài khoản của chính mình khi đang đăng nhập");
  }

  const user = await User.findById(req.params.id);

  if (user) {
    await user.deleteOne(); // Hoặc user.remove() tùy phiên bản Mongoose
    res.json({ message: "Đã xóa người dùng thành công" });
  } else {
    res.status(404);
    throw new Error("User không tồn tại");
  }
});

// Hàm phụ trợ (nếu chưa có trong file auth)
const jwt = require("jsonwebtoken");
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

// 🔥 XUẤT MODULE
module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  updateUserProfile,
  deleteUser,
};