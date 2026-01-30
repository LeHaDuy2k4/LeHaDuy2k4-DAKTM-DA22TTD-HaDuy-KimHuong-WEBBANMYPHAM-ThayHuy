const asyncHandler = require("express-async-handler");
const DonHang = require("../../models/donhangModels");
const GioHang = require("../../models/giohangModels");
const SanPham = require("../../models/sanphamModels");

// ==================================================
// 1. TẠO ĐƠN HÀNG (User đặt hàng)
// ==================================================
const createOrder = asyncHandler(async (req, res) => {
  const { shippingInfo, paymentMethod } = req.body;
  const cart = await GioHang.findOne({ user: req.user._id }).populate("products.product");

  if (!cart || cart.products.length === 0) {
    res.status(400);
    throw new Error("Giỏ hàng trống");
  }

  let orderItems = [];
  for (const item of cart.products) {
    const productDB = await SanPham.findById(item.product._id);
    if (!productDB) {
      res.status(404);
      throw new Error(`Sản phẩm ${item.product.tenSP} không còn tồn tại`);
    }

    if (productDB.soluongTon < item.quantity) {
      res.status(400);
      throw new Error(`Sản phẩm "${productDB.tenSP}" không đủ hàng (Còn: ${productDB.soluongTon})`);
    }

    // Trừ tồn kho tạm thời khi đặt hàng
    productDB.soluongTon -= item.quantity;
    await productDB.save();

    orderItems.push({
      product: productDB._id,
      tenSP: productDB.tenSP,
      hinhAnh: productDB.hinhAnh || "https://via.placeholder.com/150",
      quantity: item.quantity,
      price: item.price
    });
  }

  const order = await DonHang.create({
    user: req.user._id,
    shippingInfo,
    orderItems,
    totalPrice: cart.totalPrice,
    status: "Chờ xác nhận",
    paymentMethod: paymentMethod || "COD"
  });

  cart.products = [];
  cart.totalPrice = 0;
  await cart.save();

  res.status(201).json(order);
});

// ==================================================
// 2. LẤY CHI TIẾT ĐƠN HÀNG
// ==================================================
const getOrderById = asyncHandler(async (req, res) => {
  const order = await DonHang.findById(req.params.id).populate("user", "fullname email phone");
  if (order) {
    if (req.user.isAdmin || order.user._id.equals(req.user._id)) {
      res.json(order);
    } else {
      res.status(403);
      throw new Error("Không có quyền xem đơn hàng này");
    }
  } else {
    res.status(404);
    throw new Error("Không tìm thấy đơn hàng");
  }
});

// ==================================================
// 3. CẬP NHẬT TRẠNG THÁI (Admin) - Tích hợp thống kê daBan
// ==================================================
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await DonHang.findById(req.params.id);

  if (!order) {
    res.status(404);
    throw new Error("Không tìm thấy đơn hàng");
  }

  // Nếu chuyển sang "Đã giao" -> Tăng số lượng daBan cho sản phẩm
  if (status === "Đã giao" && order.status !== "Đã giao") {
    for (const item of order.orderItems) {
      await SanPham.findByIdAndUpdate(item.product, {
        $inc: { daBan: item.quantity }
      });
    }
  }

  // Nếu chuyển từ các trạng thái khác sang "Đã hủy" -> Hoàn lại tồn kho
  if (status === "Đã hủy" && order.status !== "Đã hủy") {
    for (const item of order.orderItems) {
      await SanPham.findByIdAndUpdate(item.product, {
        $inc: { soluongTon: item.quantity }
      });
    }
  }

  order.status = status;
  const updatedOrder = await order.save();
  res.json(updatedOrder);
});

// ==================================================
// 4. [USER] GỬI YÊU CẦU TRẢ HÀNG
// ==================================================
const requestReturnOrder = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const order = await DonHang.findById(req.params.id);

  if (!order || order.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error("Không tìm thấy đơn hàng");
  }

  if (order.status !== "Đã giao") {
    res.status(400);
    throw new Error("Chỉ đơn hàng đã giao mới có thể trả hàng");
  }

  order.status = "Yêu cầu trả hàng";
  order.returnInfo = {
    isReturnRequested: true,
    reason: reason,
    requestedAt: Date.now(),
    returnStatus: "Chờ duyệt"
  };

  await order.save();
  res.json({ message: "Đã gửi yêu cầu trả hàng, vui lòng chờ Admin xử lý" });
});

// ==================================================
// 5. [ADMIN] DUYỆT/TỪ CHỐI TRẢ HÀNG
// ==================================================
const processReturnRequest = asyncHandler(async (req, res) => {
  const { returnStatus, adminNote } = req.body; // "Đã duyệt" hoặc "Từ chối"
  const order = await DonHang.findById(req.params.id);

  if (!order || !order.returnInfo.isReturnRequested) {
    res.status(400);
    throw new Error("Yêu cầu không hợp lệ");
  }

  order.returnInfo.returnStatus = returnStatus;
  order.returnInfo.adminNote = adminNote;
  order.returnInfo.processedAt = Date.now();

  if (returnStatus === "Đã duyệt") {
    order.status = "Đã trả hàng";
    // 🔥 Hoàn tồn kho và trừ số lượng đã bán
    for (const item of order.orderItems) {
      await SanPham.findByIdAndUpdate(item.product, {
        $inc: { soluongTon: item.quantity, daBan: -item.quantity }
      });
    }
  } else {
    order.status = "Đã giao"; // Nếu từ chối, đơn hàng quay lại trạng thái Đã giao
  }

  await order.save();
  res.json({ message: `Đã xử lý: ${returnStatus}`, order });
});

// ==================================================
// 6. CÁC HÀM KHÁC
// ==================================================
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await DonHang.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await DonHang.find({}).sort({ createdAt: -1 }).populate("user", "fullname email");
  res.json(orders);
});

const deleteOrder = asyncHandler(async (req, res) => {
  const order = await DonHang.findById(req.params.id);
  if (order) {
    await order.deleteOne();
    res.json({ message: "Đã xóa đơn hàng" });
  } else {
    res.status(404);
    throw new Error("Không tìm thấy");
  }
});

const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await DonHang.findById(req.params.id);
  if (!order || order.user.toString() !== req.user._id.toString()) {
    res.status(404);
    throw new Error("Không tìm thấy");
  }
  if (order.status !== "Chờ xác nhận") {
    res.status(400);
    throw new Error("Đơn hàng đang xử lý không thể hủy");
  }
  
  // Hoàn lại tồn kho khi hủy
  for (const item of order.orderItems) {
    await SanPham.findByIdAndUpdate(item.product, { $inc: { soluongTon: item.quantity } });
  }

  order.status = "Đã hủy";
  await order.save();
  res.json({ message: "Hủy đơn thành công" });
});

module.exports = {
  createOrder,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  deleteOrder,
  cancelMyOrder,
  requestReturnOrder, // 🔥 Mới
  processReturnRequest // 🔥 Mới
};