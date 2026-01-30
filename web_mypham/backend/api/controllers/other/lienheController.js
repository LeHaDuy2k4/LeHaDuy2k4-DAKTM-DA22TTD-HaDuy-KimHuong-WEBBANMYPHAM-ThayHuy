const asyncHandler = require("express-async-handler");
const LienHe = require("../../models/lienheModels");

// @desc    Gửi liên hệ mới
// @route   POST /api/lienhe
const sendContact = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !subject || !message) {
    res.status(400);
    throw new Error("Vui lòng điền đầy đủ các trường bắt buộc");
  }
  await LienHe.create({ name, email, phone, subject, message });
  res.status(201).json({ success: true, message: "Gửi lời nhắn thành công!" });
});

// @desc    Lấy danh sách liên hệ (Admin)
// @route   GET /api/lienhe
const getAllContacts = asyncHandler(async (req, res) => {
  const contacts = await LienHe.find({}).sort({ createdAt: -1 });
  res.json(contacts);
});

// @desc    Đánh dấu đã đọc
// @route   PUT /api/lienhe/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  const contact = await LienHe.findById(req.params.id);
  if (contact) {
    contact.isRead = true;
    await contact.save();
    res.json({ success: true });
  } else {
    res.status(404);
    throw new Error("Không tìm thấy");
  }
});

// @desc    Xóa liên hệ
// @route   DELETE /api/lienhe/:id
const deleteContact = asyncHandler(async (req, res) => {
  const contact = await LienHe.findById(req.params.id);
  if (contact) {
    await contact.deleteOne();
    res.json({ success: true });
  } else {
    res.status(404);
    throw new Error("Không tìm thấy");
  }
});

module.exports = { sendContact, getAllContacts, markAsRead, deleteContact };