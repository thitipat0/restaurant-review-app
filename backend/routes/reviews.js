const express = require('express');
const router = express.Router();
const { readJsonFile, writeJsonFile } = require('../utils/fileManager');
const { validateReview } = require('../middleware/validation');

// ========================================
// GET /api/reviews/:restaurantId - ดึงรีวิวทั้งหมดของร้านนั้น
// ========================================
router.get('/:restaurantId', async (req, res) => {
  try {
    const { restaurantId } = req.params;
    const reviews = await readJsonFile('reviews.json');
    
    // กรองรีวิวเฉพาะร้านนี้
    const restaurantReviews = reviews.filter(r => r.restaurantId === parseInt(restaurantId));
    
    // เรียงจากใหม่สุดไปเก่าสุด
    restaurantReviews.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json({
      success: true,
      data: restaurantReviews,
      total: restaurantReviews.length
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการดึงรีวิว'
    });
  }
});

// ========================================
// POST /api/reviews - เพิ่มรีวิวใหม่
// ========================================
router.post('/', validateReview, async (req, res) => {
  try {
    const { restaurantId, userName, rating, comment, visitDate } = req.body;
    
    // อ่านข้อมูลปัจจุบัน
    const reviews = await readJsonFile('reviews.json');
    const restaurants = await readJsonFile('restaurants.json');
    
    // ตรวจสอบว่า restaurant ID มีอยู่จริงไหม
    const targetRestaurantId = parseInt(restaurantId);
    const restaurantIndex = restaurants.findIndex(r => r.id === targetRestaurantId);
    
    if (restaurantIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบร้านอาหารนี้'
      });
    }
    
    // 💡 การแก้ไข: สร้าง ID ใหม่ที่เสถียร (Max ID + 1) แทน Date.now()
    const maxId = reviews.length > 0 ? Math.max(...reviews.map(r => r.id)) : 0;
    const newId = maxId + 1;

    // สร้างรีวิวใหม่
    const newReview = {
      id: newId, // <--- ใช้ ID ที่เสถียร (Stable ID)
      restaurantId: targetRestaurantId,
      userName: userName.trim(),
      rating: parseInt(rating),
      comment: comment.trim(),
      visitDate: visitDate || new Date().toISOString().split('T')[0], 
      createdAt: new Date().toISOString()
    };
    
    // เพิ่มรีวิวเข้าไปใน array และบันทึก
    reviews.push(newReview);
    await writeJsonFile('reviews.json', reviews);
    
    // อัพเดท averageRating และ totalReviews ของร้าน
    const restaurantReviews = reviews.filter(r => r.restaurantId === targetRestaurantId);
    
    const totalRating = restaurantReviews.reduce((sum, r) => sum + r.rating, 0);
    const newAverageRating = totalRating / restaurantReviews.length;
    
    const currentRestaurant = restaurants[restaurantIndex];
    const updatedRestaurant = {
        ...currentRestaurant,
        averageRating: Math.round(newAverageRating * 10) / 10,
        totalReviews: restaurantReviews.length
    };
    restaurants[restaurantIndex] = updatedRestaurant;
    
    await writeJsonFile('restaurants.json', restaurants);
    
    // ส่งข้อมูลกลับ
    res.status(201).json({
      success: true,
      message: 'เพิ่มรีวิวสำเร็จ',
      data: newReview,
      restaurant: {
        id: updatedRestaurant.id,
        name: updatedRestaurant.name,
        averageRating: updatedRestaurant.averageRating,
        totalReviews: updatedRestaurant.totalReviews
      }
    });
  } catch (error) {
    console.error('Error adding review:', error);
    res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการเพิ่มรีวิว'
    });
  }
});

module.exports = router;