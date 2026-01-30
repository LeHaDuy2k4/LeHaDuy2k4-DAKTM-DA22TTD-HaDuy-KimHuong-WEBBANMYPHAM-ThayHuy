const asyncHandler = require("express-async-handler");
const SanPham = require("../../models/sanphamModels"); // Kiểm tra lại đường dẫn file của bạn
const NguoiDung = require("../../models/nguoidungModels");
const DonHang = require("../../models/donhangModels");

// @desc    Lấy toàn bộ số liệu cho trang Admin Dashboard
// @route   GET /api/thongke
// @access  Private/Admin
const getDashboardStats = asyncHandler(async (req, res) => {
    // 1. Lấy tổng số người dùng và sản phẩm
    const countUsers = await NguoiDung.countDocuments();
    const countProducts = await SanPham.countDocuments();

    // 2. Tính toán doanh thu và đơn hàng
    // Chỉ tính những đơn hàng đã giao thành công (hoặc "Đã hoàn thành")
    const completedOrders = await DonHang.find({ status: "Đã giao" });
    const totalRevenue = completedOrders.reduce((acc, item) => acc + item.totalPrice, 0);

    // 3. THỐNG KÊ BIỂU ĐỒ: Nhóm doanh thu theo từng tháng
    const chartData = await DonHang.aggregate([
        { $match: { status: "Đã giao" } },
        {
            $group: {
                _id: {
                    month: { $month: "$createdAt" },
                    year: { $year: "$createdAt" }
                },
                revenue: { $sum: "$totalPrice" }
            }
        },
        { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    // Định dạng lại kết quả trả về cho đẹp (Ví dụ: "01/2026")
    const formattedChartData = chartData.map(item => ({
        month: `${item._id.month < 10 ? '0' + item._id.month : item._id.month}/${item._id.year}`,
        revenue: item.revenue
    }));

    // 4. Lấy 5 đơn hàng mới nhất để hiển thị ở bảng
    const recentOrders = await DonHang.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("user", "fullname");

    res.json({
        users: countUsers,
        products: countProducts,
        orders: completedOrders.length,
        revenue: totalRevenue,
        recentOrders,
        chartData: formattedChartData
    });
});

module.exports = { getDashboardStats };