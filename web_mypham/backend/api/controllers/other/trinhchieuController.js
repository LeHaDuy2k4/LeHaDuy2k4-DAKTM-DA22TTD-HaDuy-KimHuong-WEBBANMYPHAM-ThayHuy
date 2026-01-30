const asyncHandler = require("express-async-handler");
// 🔥 Import đúng Model TrinhChieu
const TrinhChieu = require("../../models/trinhchieuModels");

// ============================================================
// 1. LẤY DANH SÁCH TRÌNH CHIẾU (PUBLIC - Dùng cho trang chủ)
// ============================================================
const getTrinhChieu = asyncHandler(async (req, res) => {
  // Lấy những cái đang active = true
  const list = await TrinhChieu.find({ isActive: true }).sort({ order: 1, createdAt: -1 });
  res.json(list);
});

// ============================================================
// 2. LẤY TẤT CẢ (ADMIN - Dùng để quản lý)
// ============================================================
const getAllTrinhChieuAdmin = asyncHandler(async (req, res) => {
  // Lấy tất cả (kể cả ẩn)
  const list = await TrinhChieu.find({}).sort({ order: 1, createdAt: -1 });
  res.json(list);
});

// ============================================================
// 3. THÊM TRÌNH CHIẾU MỚI
// ============================================================
const createTrinhChieu = asyncHandler(async (req, res) => {
  const { image, title, link, order } = req.body;

  if (!image) {
    res.status(400);
    throw new Error("Vui lòng chọn ảnh");
  }

  const newItem = await TrinhChieu.create({ 
    image, 
    title, 
    link, 
    order 
  });

  res.status(201).json(newItem);
});

// ============================================================
// 4. XÓA TRÌNH CHIẾU
// ============================================================
const deleteTrinhChieu = asyncHandler(async (req, res) => {
  const item = await TrinhChieu.findById(req.params.id);

  if (item) {
    await item.deleteOne();
    res.json({ message: "Đã xóa hình ảnh trình chiếu" });
  } else {
    res.status(404);
    throw new Error("Không tìm thấy hình ảnh");
  }
});

// ============================================================
// 5. CẬP NHẬT TRẠNG THÁI (ẨN/HIỆN)
// ============================================================
const toggleTrinhChieuStatus = asyncHandler(async (req, res) => {
  const item = await TrinhChieu.findById(req.params.id);

  if (item) {
    item.isActive = !item.isActive;
    await item.save();
    res.json(item);
  } else {
    res.status(404);
    throw new Error("Không tìm thấy hình ảnh");
  }
});

// Xuất các hàm đã đổi tên
module.exports = { 
  getTrinhChieu, 
  getAllTrinhChieuAdmin, 
  createTrinhChieu, 
  deleteTrinhChieu, 
  toggleTrinhChieuStatus 
};