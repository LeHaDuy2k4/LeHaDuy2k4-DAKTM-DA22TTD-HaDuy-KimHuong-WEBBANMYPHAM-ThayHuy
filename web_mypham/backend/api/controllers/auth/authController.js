const asyncHandler = require("express-async-handler");
const jwt = require("jsonwebtoken");
const NguoiDung = require("../../models/nguoidungModels"); // Kiểm tra kỹ đường dẫn Model

// Cấu hình JWT
const SECRET_KEY = process.env.JWT_SECRET;
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || "30d";

if (!SECRET_KEY) {
  console.warn("⚠️ CẢNH BÁO: JWT_SECRET chưa được cấu hình trong file .env");
}

// =======================
// HELPER: Tạo Token
// =======================
const generateToken = (id) => {
  return jwt.sign({ id }, SECRET_KEY, { expiresIn: EXPIRES_IN });
};

// ==================================================
// 1. ĐĂNG KÝ (REGISTER)
// ==================================================
const register = asyncHandler(async (req, res) => {
  const {
    fullname,
    phone,
    gender,
    username,
    email,
    password,
    confirmPassword
  } = req.body;

  // 1. Validate đầu vào
  if (!fullname || !phone || !gender || !username || !email || !password) {
    res.status(400);
    throw new Error("Vui lòng nhập đầy đủ thông tin bắt buộc");
  }

  if (password !== confirmPassword) {
    res.status(400);
    throw new Error("Mật khẩu nhập lại không khớp");
  }

  const cleanEmail = email.toLowerCase().trim();
  const cleanUsername = username.trim();

  // 2. Kiểm tra trùng lặp
  const emailExist = await NguoiDung.findOne({ email: cleanEmail });
  if (emailExist) {
    res.status(400);
    throw new Error("Email này đã được sử dụng");
  }

  const usernameExist = await NguoiDung.findOne({ username: cleanUsername });
  if (usernameExist) {
    res.status(400);
    throw new Error("Tên đăng nhập này đã tồn tại");
  }

  // 3. Tạo User mới
  // (Password sẽ được hash tự động trong Model nhờ middleware pre-save)
  const user = await NguoiDung.create({
    fullname,
    phone,
    gender,
    username: cleanUsername,
    email: cleanEmail,
    password,
    isAdmin: false 
  });

  // 4. Tạo token & Phản hồi
  if (user) {
    const token = generateToken(user._id);
    
    // Loại bỏ password trước khi trả về
    const userResponse = user.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      user: userResponse,
      token
    });
  } else {
    res.status(400);
    throw new Error("Không thể tạo tài khoản, vui lòng thử lại");
  }
});

// ==================================================
// 2. ĐĂNG NHẬP (LOGIN)
// ==================================================
const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;

  // 1. Validate
  if (!username || !password) {
    res.status(400);
    throw new Error("Vui lòng nhập tên đăng nhập và mật khẩu");
  }

  // 2. Tìm user (Lấy cả field password để so sánh)
  const user = await NguoiDung.findOne({ username: username.trim() }).select("+password");

  // 3. Kiểm tra user và mật khẩu
  // Hàm matchPassword cần được định nghĩa trong Model (schema.methods.matchPassword)
  if (user && (await user.matchPassword(password))) {
    
    const token = generateToken(user._id);
    
    const userResponse = user.toObject();
    delete userResponse.password; // Xóa hash password

    res.json({
      success: true,
      message: "Đăng nhập thành công",
      user: userResponse,
      token
    });
  } else {
    res.status(401);
    throw new Error("Tên đăng nhập hoặc mật khẩu không đúng");
  }
});

// ==================================================
// 3. ĐĂNG XUẤT (LOGOUT)
// ==================================================
const logout = asyncHandler(async (req, res) => {
  // Với JWT stateless, logout thực chất là xóa token ở client.
  // API này chủ yếu để frontend gọi cho đúng quy trình hoặc xóa cookie nếu dùng.
  res.json({ message: "Đăng xuất thành công" });
});

module.exports = {
  register,
  login,
  logout
};