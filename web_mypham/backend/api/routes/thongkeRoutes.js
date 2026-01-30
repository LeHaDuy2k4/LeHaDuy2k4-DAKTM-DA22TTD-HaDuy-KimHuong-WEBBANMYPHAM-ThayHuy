const express = require("express");
const router = express.Router();
const { getDashboardStats } = require("../controllers/other/thongkeController");
const { protect, admin } = require("../middlewares/authMiddleware");

// Chỉ Admin mới được xem các con số này
router.get("/", protect, admin, getDashboardStats);

module.exports = router;