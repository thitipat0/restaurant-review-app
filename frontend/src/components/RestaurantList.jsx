import { useState, useEffect, useCallback, useRef } from 'react'; // 💡 แก้ไข imports
import RestaurantCard from './RestaurantCard';
import SearchBar from './SearchBar';
import FilterPanel from './FilterPanel';
import { getRestaurants } from '../services/api';
import { debounce } from 'lodash'; 

function RestaurantList({ onSelectRestaurant }) {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    minRating: '',
    priceRange: ''
  });

  // สร้างฟังก์ชัน fetchRestaurants ที่เสถียรด้วย useCallback
  const fetchRestaurants = useCallback(async () => {
    // โค้ด fetchRestaurants เหมือนเดิม
    try {
      setLoading(true);
      setError(null);
      
      const result = await getRestaurants(filters);
      
      if (result && result.data) {
          setRestaurants(result.data);
      } else {
          setRestaurants([]); 
      }
      
    } catch (err) {
      setError('ไม่สามารถโหลดข้อมูลได้ กรุณาตรวจสอบการเชื่อมต่อเซิร์ฟเวอร์');
      console.error(err);
      setRestaurants([]);
    } finally {
      setLoading(false);
    }
  }, [filters]); // 💡 Dependency: ต้องเรียกใหม่เมื่อ filters เปลี่ยนเท่านั้น

  // 1. useEffect เพื่อ fetch ข้อมูล
  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]); // 💡 รันเมื่อ fetchRestaurants เปลี่ยน (ซึ่งเปลี่ยนเมื่อ filters เปลี่ยน)


  // 💡 4. การจัดการ Debounce ด้วย useRef และ useCallback
  
  // 1. สร้าง Reference สำหรับ Debounced Search
  const debouncedSetSearchRef = useRef(
    debounce((searchTerm) => {
      setFilters(prev => ({ ...prev, search: searchTerm }));
    }, 300)
  );

  // 2. สร้าง Reference สำหรับ Debounced Filters
  const debouncedSetFiltersRef = useRef(
    debounce((newFilters) => {
      setFilters(prev => ({ ...prev, ...newFilters }));
    }, 300)
  );

  // 3. ฟังก์ชันเรียกใช้ที่เสถียรสำหรับส่งเป็น Prop
  const handleSearch = useCallback((searchTerm) => {
    // เรียกใช้ Debounced function ที่อยู่ใน Ref
    debouncedSetSearchRef.current(searchTerm);
  }, []); // 💡 ไม่ต้องมี Dependency

  const handleFilterChange = useCallback((newFilters) => {
    // เรียกใช้ Debounced function ที่อยู่ใน Ref
    debouncedSetFiltersRef.current(newFilters);
  }, []); // 💡 ไม่ต้องมี Dependency
  
  // 💡 5. สำคัญ: ต้องยกเลิก Debounce เมื่อคอมโพเนนต์ถูกถอดออก
  useEffect(() => {
    return () => {
      // ยกเลิกการรัน debounce ที่ยังรออยู่
      debouncedSetSearchRef.current.cancel();
      debouncedSetFiltersRef.current.cancel();
    };
  }, []); // 💡 รันครั้งเดียวเมื่อ Unmount


  return (
    <div className="restaurant-list-container">
      {/* ส่งฟังก์ชันที่เสถียร (useCallback) ลงไป */}
      <SearchBar onSearch={handleSearch} />
      <FilterPanel onFilterChange={handleFilterChange} filters={filters} />
      
      {loading && <div className="loading">กำลังโหลด...</div>}
      {error && <div className="error">{error}</div>}
      
      {!loading && !error && (
        <>
          {restaurants.length === 0 ? (
            <p className="no-results">ไม่พบร้านอาหารที่ค้นหา ลองเปลี่ยนคำค้นหาหรือตัวกรองดูนะครับ</p>
          ) : (
            <div className="restaurant-grid">
              {restaurants.map(restaurant => (
                <RestaurantCard 
                  key={restaurant.id}
                  restaurant={restaurant}
                  onClick={onSelectRestaurant}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default RestaurantList;