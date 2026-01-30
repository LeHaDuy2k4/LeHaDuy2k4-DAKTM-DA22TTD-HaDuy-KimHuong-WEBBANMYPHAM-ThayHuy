const { body, validationResult } = require("express-validator");

/**
 * =======================
 * HANDLE VALIDATION ERROR
 * =======================
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Dữ liệu không hợp lệ",
      errors: errors.array().map(err => ({
        field: err.param || err.path, // chống undefined
        message: err.msg
      }))
    });
  }

  next();
};

/**
 * =======================
 * REGISTER VALIDATION
 * =======================
 */
exports.validateRegister = [
  body("fullname")
    .trim()
    .notEmpty().withMessage("Họ và tên không được để trống")
    .isLength({ min: 3 }).withMessage("Họ và tên phải có ít nhất 3 ký tự"),

  body("phone")
    .trim()
    .notEmpty().withMessage("Số điện thoại không được để trống")
    .matches(/^(0[3|5|7|8|9])[0-9]{8}$/)
    .withMessage("Số điện thoại không hợp lệ"),

  body("gender")
    .notEmpty().withMessage("Vui lòng chọn giới tính")
    .isIn(["Nam", "Nữ", "Khác"])
    .withMessage("Giới tính không hợp lệ"),

  body("username")
    .trim()
    .notEmpty().withMessage("Tên đăng nhập không được để trống")
    .isLength({ min: 3 }).withMessage("Tên đăng nhập phải ≥ 3 ký tự")
    .matches(/^[a-zA-Z0-9_]+$/)
    .withMessage("Tên đăng nhập chỉ gồm chữ, số và dấu _"),

  body("email")
    .trim()
    .notEmpty().withMessage("Email không được để trống")
    .normalizeEmail()
    .isEmail().withMessage("Email không hợp lệ"),

  body("password")
    .trim()
    .notEmpty().withMessage("Mật khẩu không được để trống")
    .isLength({ min: 6 }).withMessage("Mật khẩu phải có ít nhất 6 ký tự"),

  body("confirmPassword")
    .trim()
    .notEmpty().withMessage("Vui lòng nhập lại mật khẩu")
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Xác nhận mật khẩu không khớp");
      }
      return true;
    }),

  handleValidation
];

/**
 * =======================
 * LOGIN VALIDATION
 * =======================
 */
exports.validateLogin = [
  body("username")
    .trim()
    .notEmpty().withMessage("Tên đăng nhập không được để trống"),

  body("password")
    .trim()
    .notEmpty().withMessage("Mật khẩu không được để trống"),

  handleValidation
];
