const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { testConnection } = require('./config/database-sqlite');

// 导入路由
const userRoutes = require('./routes/user');
const productRoutes = require('./routes/product');
const orderRoutes = require('./routes/order');
const couponRoutes = require('./routes/coupon');
const adminRoutes = require('./routes/admin');
const payRoutes = require('./routes/pay');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// 静态文件 - 上传的图片
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API路由
app.use('/api/user', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/pay', payRoutes);
app.use('/api/stats', statsRoutes);

// 商家管理后台页面
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// 商家管理后台静态文件（用于 css/js/图片等）
app.use('/admin', express.static(path.join(__dirname, 'public')));

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在' });
});

// 全局错误处理
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({ code: 500, message: '服务器内部错误', error: err.message });
});

// 启动服务器
async function startServer() {
  try {
    // 测试数据库连接
    const dbOk = await testConnection();
    if (!dbOk) {
      console.warn('⚠️ 数据库未连接，部分功能不可用');
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log('');
      console.log('🚀 ==============================');
      console.log(`   点餐系统后端服务已启动`);
      console.log(`   本地地址: http://localhost:${PORT}`);
      console.log(`   局域网地址: http://192.168.106.54:${PORT}`);
      console.log(`   API: http://localhost:${PORT}/api`);
      console.log(`   管理后台: http://192.168.106.54:${PORT}/admin`);
      console.log('   ==============================');
      console.log('');
    });
  } catch (error) {
    console.error('启动失败:', error);
    process.exit(1);
  }
}

startServer();

module.exports = app;
