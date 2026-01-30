const asyncHandler = require("express-async-handler");

// ⚠️ LƯU Ý: Kiểm tra đường dẫn import Model
// Nếu file này nằm ở: backend/controllers/products/thuonghieuController.js -> Dùng "../../models/thuonghieuModels"
// Nếu file này nằm ở: backend/controllers/thuonghieuController.js -> Dùng "../models/thuonghieuModels"
const ThuongHieu = require("../../models/thuonghieuModels"); 

// ==================================================
// 1. TẠO THƯƠNG HIỆU MỚI
// @route   POST /api/thuonghieu
// @access  Private/Admin
// ==================================================
const createThuongHieu = asyncHandler(async (req, res) => {
  const { tenTH, moTa, hinhAnh, quocGia } = req.body;

  // 1. Validate cơ bản
  if (!tenTH) {
    res.status(400);
    throw new Error("Vui lòng nhập tên thương hiệu (tenTH)");
  }

  // 2. Kiểm tra trùng tên (Optional)
  const exists = await ThuongHieu.findOne({ tenTH });
  if (exists) {
    res.status(400);
    throw new Error("Thương hiệu này đã tồn tại");
  }

  // 3. Tạo mới
  const thuongHieu = await ThuongHieu.create({
    tenTH,
    moTa,
    hinhAnh,
    quocGia
  });

  res.status(201).json({
    success: true,
    message: "Thêm thương hiệu thành công",
    data: thuongHieu
  });
});

// ==================================================
// 2. LẤY TẤT CẢ THƯƠNG HIỆU
// @route   GET /api/thuonghieu
// @access  Public
// ==================================================
const getAllThuongHieu = asyncHandler(async (req, res) => {
  // Lấy tất cả, sắp xếp mới nhất lên đầu
  const list = await ThuongHieu.find({}).sort({ createdAt: -1 });
  res.json(list);
});

// ==================================================
// 3. LẤY CHI TIẾT THƯƠNG HIỆU THEO ID
// @route   GET /api/thuonghieu/:id
// @access  Public
// ==================================================
const getThuongHieuById = asyncHandler(async (req, res) => {
  const thuongHieu = await ThuongHieu.findById(req.params.id);

  if (!thuongHieu) {
    res.status(404);
    throw new Error("Không tìm thấy thương hiệu");
  }

  res.json(thuongHieu);
});

// ==================================================
// 4. CẬP NHẬT THƯƠNG HIỆU
// @route   PUT /api/thuonghieu/:id
// @access  Private/Admin
// ==================================================
const updateThuongHieu = asyncHandler(async (req, res) => {
  const thuongHieu = await ThuongHieu.findById(req.params.id);

  if (!thuongHieu) {
    res.status(404);
    throw new Error("Không tìm thấy thương hiệu để cập nhật");
  }

  // Cập nhật các trường (nếu có gửi lên)
  thuongHieu.tenTH = req.body.tenTH || thuongHieu.tenTH;
  thuongHieu.moTa = req.body.moTa || thuongHieu.moTa;
  thuongHieu.hinhAnh = req.body.hinhAnh || thuongHieu.hinhAnh;
  thuongHieu.quocGia = req.body.quocGia || thuongHieu.quocGia;

  const updatedThuongHieu = await thuongHieu.save();

  res.json({
    success: true,
    message: "Cập nhật thành công",
    data: updatedThuongHieu
  });
});

// ==================================================
// 5. XÓA THƯƠNG HIỆU
// @route   DELETE /api/thuonghieu/:id
// @access  Private/Admin
// ==================================================
const deleteThuongHieu = asyncHandler(async (req, res) => {
  const thuongHieu = await ThuongHieu.findById(req.params.id);

  if (!thuongHieu) {
    res.status(404);
    throw new Error("Không tìm thấy thương hiệu để xóa");
  }

  await thuongHieu.deleteOne();

  res.json({
    success: true,
    message: "Đã xóa thương hiệu thành công"
  });
});

// Xuất các hàm
module.exports = {
  createThuongHieu,
  getAllThuongHieu,
  getThuongHieuById,
  updateThuongHieu,
  deleteThuongHieu
};