import { useState, useEffect, useMemo } from 'react'; // 💡 เพิ่ม useMemo ที่นี่
import ReviewList from './ReviewList';
import ReviewForm from './ReviewForm';
import { getRestaurantById } from '../services/api';

function RestaurantDetail({ restaurantId, onBack }) {
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRestaurantDetail(true); // โหลดครั้งแรกให้มีการแสดง Loading
  }, [restaurantId]);

  // isInitialLoad ถูกเพิ่มมาเพื่อควบคุมการแสดง setLoading(true)
  const fetchRestaurantDetail = async (isInitialLoad = false) => {
    try {
      // เฉพาะการโหลดครั้งแรกเท่านั้นที่จะตั้งค่า setLoading(true)
      if (isInitialLoad) {
        setLoading(true);
      }
      setError(null);
      
      // เรียก getRestaurantById
      const result = await getRestaurantById(restaurantId);
      
      // ตั้งค่า state
      if (result.success) {
        setRestaurant(result.data); // 💡 setRestaurant จะทำให้เกิดการเรนเดอร์ใหม่
      } else {
        setError(result.message || 'ไม่สามารถโหลดข้อมูลร้านได้');
      }
      
    } catch (err) {
      // ถ้าเป็นการรีเฟรชจะไม่เปลี่ยน State error เพื่อไม่ให้หน้าจอทั้งหมดเปลี่ยน
      if (isInitialLoad) {
        setError('ไม่สามารถโหลดข้อมูลร้านได้');
      }
      console.error(err);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  };

  const handleReviewAdded = () => {
    // แก้ไข: เรียก fetchRestaurantDetail โดย **ไม่ส่ง true** เพื่อไม่ให้มีการสลับ State loading
    // สิ่งนี้จะทำหน้าที่เป็น Refresh ข้อมูลโดยไม่ทำให้หน้าจอกระพริบหรือกระโดด
    fetchRestaurantDetail(false); 
  };

  // 💡 การแก้ไข: ใช้ useMemo เพื่อสร้าง Array reviews ที่เสถียร
  const stableReviews = useMemo(() => {
    // Array นี้จะถูกสร้างใหม่ก็ต่อเมื่อ restaurant.reviews มีการเปลี่ยนแปลงจริง ๆ เท่านั้น
    return restaurant?.reviews || [];
  }, [restaurant?.reviews]);
  
  // ในกรณีที่ต้องการให้แน่ใจว่าค่า rating และ review count อัปเดตทันที
  // คุณสามารถสร้าง Object restaurant ใหม่ได้เมื่อมีรีวิวถูกเพิ่มเข้ามา
  // (แต่ในโค้ดปัจจุบัน handleReviewAdded เรียก fetchRestaurantDetail แล้ว ซึ่งถูกต้อง)


  if (loading) return <div className="loading">กำลังโหลด...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!restaurant) return <div className="error">ไม่พบร้านอาหาร</div>;

  return (
    <div className="restaurant-detail">
      <button className="back-button" onClick={onBack}>
        ← กลับ
      </button>
      
      <div className="detail-header">
        <img src={restaurant.image} alt={restaurant.name} />
        <div className="detail-info">
          <h1>{restaurant.name}</h1>
          <p className="category">{restaurant.category}</p>
          <p className="description">{restaurant.description}</p>
          <div className="info-row">
            <span>📍 {restaurant.location}</span>
            <span>📞 {restaurant.phone}</span>
            <span>🕐 {restaurant.openHours}</span>
          </div>
          <div className="rating-info">
            <span className="rating">
              ⭐ {restaurant.averageRating > 0 
                ? restaurant.averageRating.toFixed(1) 
                : 'ยังไม่มีรีวิว'}
            </span>
            <span className="price">{'฿'.repeat(restaurant.priceRange)}</span>
            <span className="total-reviews">({restaurant.totalReviews} รีวิว)</span>
          </div>
        </div>
      </div>

      <ReviewForm 
        restaurantId={restaurantId} 
        onReviewAdded={handleReviewAdded}
      />
      
      <ReviewList reviews={stableReviews} /> {/* 💡 ใช้ stableReviews ที่ถูก Memoize แล้ว */}
    </div>
  );
}

export default RestaurantDetail;