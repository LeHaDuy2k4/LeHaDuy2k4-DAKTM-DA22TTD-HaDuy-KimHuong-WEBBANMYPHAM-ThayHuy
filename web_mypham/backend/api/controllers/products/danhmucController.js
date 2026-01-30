const asyncHandler = require("express-async-handler");

// ⚠️ LƯU Ý: Kiểm tra đường dẫn này cho đúng với cấu trúc thư mục của bạn
// Nếu file này ở backend/controllers/danhmucController.js -> dùng "../models/..."
// Nếu file này ở backend/controllers/category/danhmucController.js -> dùng "../../models/..."
const DanhMuc = require("../../models/danhmucModels"); 

// ==================================================
// 1. TẠO DANH MỤC MỚI
// @route   POST /api/danhmuc
// @access  Private/Admin
// ==================================================
const createDanhMuc = asyncHandler(async (req, res) => {
  const { tenDM, moTa, hinhAnh } = req.body;

  // 1. Validate cơ bản
  if (!tenDM) {
    res.status(400);
    throw new Error("Vui lòng nhập tên danh mục (tenDM)");
  }

  // 2. Kiểm tra trùng tên (Optional - Tùy logic của bạn)
  const categoryExists = await DanhMuc.findOne({ tenDM });
  if (categoryExists) {
    res.status(400);
    throw new Error("Danh mục này đã tồn tại");
  }

  // 3. Tạo mới
  const danhMuc = await DanhMuc.create({
    tenDM,
    moTa,
    hinhAnh
  });

  res.status(201).json({
    success: true,
    message: "Thêm danh mục thành công",
    data: danhMuc
  });
});

// ==================================================
// 2. LẤY TẤT CẢ DANH MỤC
// @route   GET /api/danhmuc
// @access  Public
// ==================================================
const getAllDanhMuc = asyncHandler(async (req, res) => {
  // Lấy tất cả và sắp xếp mới nhất lên đầu
  const list = await DanhMuc.find({}).sort({ createdAt: -1 });
  res.json(list);
});

// ==================================================
// 3. LẤY CHI TIẾT DANH MỤC THEO ID
// @route   GET /api/danhmuc/:id
// @access  Public
// ==================================================
const getDanhMucById = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.findById(req.params.id);

  if (!danhMuc) {
    res.status(404);
    throw new Error("Không tìm thấy danh mục");
  }

  res.json(danhMuc);
});

// ==================================================
// 4. CẬP NHẬT DANH MỤC
// @route   PUT /api/danhmuc/:id
// @access  Private/Admin
// ==================================================
const updateDanhMuc = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.findById(req.params.id);

  if (!danhMuc) {
    res.status(404);
    throw new Error("Không tìm thấy danh mục để cập nhật");
  }

  // Cập nhật thông tin (Chỉ cập nhật nếu có dữ liệu gửi lên)
  danhMuc.tenDM = req.body.tenDM || danhMuc.tenDM;
  danhMuc.moTa = req.body.moTa || danhMuc.moTa;
  danhMuc.hinhAnh = req.body.hinhAnh || danhMuc.hinhAnh;

  const updatedDanhMuc = await danhMuc.save();

  res.json({
    success: true,
    message: "Cập nhật thành công",
    data: updatedDanhMuc
  });
});

// ==================================================
// 5. XÓA DANH MỤC
// @route   DELETE /api/danhmuc/:id
// @access  Private/Admin
// ==================================================
const deleteDanhMuc = asyncHandler(async (req, res) => {
  const danhMuc = await DanhMuc.findById(req.params.id);

  if (!danhMuc) {
    res.status(404);
    throw new Error("Không tìm thấy danh mục để xóa");
  }

  // Xóa
  await danhMuc.deleteOne(); 

  res.json({
    success: true,
    message: "Đã xóa danh mục thành công"
  });
});

module.exports = {
  createDanhMuc,
  getAllDanhMuc,
  getDanhMucById,
  updateDanhMuc,
  deleteDanhMuc
};