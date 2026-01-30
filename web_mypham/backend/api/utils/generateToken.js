// backend/api/utils/generateToken.js
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
    // Ký (sign) token với ID người dùng và JWT_SECRET từ .env
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN, // Thời gian hết hạn
    });
};

module.exports = generateToken;