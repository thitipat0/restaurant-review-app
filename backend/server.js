const express = require('express');
const cors = require('cors');
require('dotenv').config();

const restaurantRoutes = require('./routes/restaurants');
const reviewRoutes = require('./routes/reviews');
const { readJsonFile } = require('./utils/fileManager');

const app = express();
// แก้ไข PORT ให้ตรงกับ Frontend (8080) เพื่อแก้ปัญหา Connection Refused
const PORT = process.env.PORT || 8080; 

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
  res.json({
    message: '🍜 Restaurant Review API',
    version: '1.0.0',
    endpoints: {
      restaurants: '/api/restaurants',
      reviews: '/api/reviews',
      stats: '/api/stats'
    }
  });
});

app.use('/api/restaurants', restaurantRoutes);
app.use('/api/reviews', reviewRoutes);

// ========================================
// TODO: GET /api/stats - ดึงสถิติทั้งหมด
// ========================================
app.get('/api/stats', async (req, res) => {
  try {
    // 1. อ่านข้อมูล
    const restaurants = await readJsonFile('restaurants.json');
    const reviews = await readJsonFile('reviews.json');

    // 2. คำนวณสถิติ
    const totalRestaurants = restaurants.length;
    const totalReviews = reviews.length;

    // คำนวณคะแนนเฉลี่ยของร้านทั้งหมด
    // รวมคะแนนจากร้านอาหารทั้งหมด และนับจำนวนร้านที่มีคะแนนเพื่อหาค่าเฉลี่ย
    const totalRatingSum = restaurants.reduce((sum, r) => sum + (r.averageRating || 0), 0);
    const averageRating = totalRestaurants > 0 ? parseFloat((totalRatingSum / totalRestaurants).toFixed(1)) : 0;

    // หา Top 5 (จัดอันดับตาม averageRating)
    const topRatedRestaurants = restaurants
        .map(r => ({
            id: r.id,
            name: r.name,
            category: r.category,
            averageRating: r.averageRating || 0 // ใช้ 0 สำหรับร้านที่ไม่มีรีวิว
        }))
        .sort((a, b) => b.averageRating - a.averageRating) // เรียงจากมากไปน้อย
        .slice(0, 5); // เอา 5 อันดับแรก

    const statsData = {
      totalRestaurants,
      totalReviews,
      averageRating,
      topRatedRestaurants
    };

    // 3. ส่งข้อมูลกลับ
    res.json({ success: true, data: statsData });
    
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงสถิติ'
    });
  }
});

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  });
});

// Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Environment: ${process.env.NODE_ENV}`);
});
