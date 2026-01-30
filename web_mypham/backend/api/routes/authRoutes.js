const express = require("express");
const router = express.Router();

// 👇 Lưu ý: Kiểm tra lại đường dẫn này xem có đúng với cấu trúc thư mục của bạn không
// Nếu file controller nằm ngay trong folder controllers thì bỏ chữ "/auth" đi
const { register, login, logout } = require("../controllers/auth/authController"); 
// Hoặc nếu bạn đã gom vào thư mục con auth thì giữ nguyên: require("../controllers/auth/authController");

const { validateRegister, validateLogin } = require("../middlewares/authValidation");

// 👇 SỬA DÒNG NÀY: Thêm dấu ngoặc nhọn { }
const { protect } = require("../middlewares/authMiddleware");

router.post("/register", validateRegister, register);
router.post("/login", validateLogin, login);

// Bây giờ biến 'protect' là một hàm, nên dòng này sẽ chạy ngon lành
router.post("/logout", protect, logout);

module.exports = router;