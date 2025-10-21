# Restaurant Review Website

## รายละเอียดโปรเจค
เว็บสำหรับค้นหาและรีวิวร้านอาหารแบบง่าย ใช้ข้อมูลจากไฟล์ JSON ไม่ต้องตั้งฐานข้อมูลให้ยุ่งยาก ผู้ใช้สามารถค้นหา กรอง ดูรายละเอียดร้าน และเพิ่มรีวิว ซึ่งระบบจะคำนวณคะแนนเฉลี่ยให้แบบอัตโนมัติ

## เทคโนโลยีที่ใช้
- Frontend: React 18 + Vite
- Backend: Node.js + Express
- Database: JSON File Storage

## Features ที่ทำได้
### Required Features (70 คะแนน)
- [✅] แสดงรายการร้านอาหาร
- [✅] ค้นหาร้าน
- [✅] กรองตามหมวด/rating/ราคา
- [✅] ดูรายละเอียดร้าน
- [✅] เพิ่มรีวิว
- [✅] Validation
- [✅] อัพเดท rating อัตโนมัติ

### Bonus Features (ถ้ามี)
- [ ] Sort restaurants
- [ ] Responsive design
- [ ] Animations

## วิธีติดตั้งและรัน

### Backend
\`\`\`bash
cd backend
npm install
cp .env.example .env
npm run dev
\`\`\`

### Frontend
\`\`\`bash
cd frontend
npm install
npm run dev
\`\`\`

## API Endpoints
- GET `/api/restaurants` - ดึงรายการร้านทั้งหมด
- GET `/api/restaurants/:id` - ดึงร้านตาม ID
- POST `/api/reviews` - เพิ่มรีวิว
- GET `/api/stats` - ดึงสถิติ

## Screenshots
### หน้าแรก
<img width="1885" height="907" alt="image" src="https://github.com/user-attachments/assets/8fbf5be4-c6e0-48dd-b063-81d5fb0ef7b1" />


### รายละเอียดร้าน
<img width="1894" height="902" alt="image" src="https://github.com/user-attachments/assets/9c654b98-1cbe-4014-be39-9c9988197206" />


### ฟอร์มรีวิว
<img width="1126" height="688" alt="image" src="https://github.com/user-attachments/assets/bc0042c3-8d3b-4c66-85dc-858868cfdb77" />

<img width="1148" height="586" alt="image" src="https://github.com/user-attachments/assets/c6adc8e8-c692-422c-bb34-6f176790ec2a" />

<img width="1130" height="171" alt="image" src="https://github.com/user-attachments/assets/9f3f8697-5f8a-4ba9-95aa-d2b21fd1fe14" />


## ผู้พัฒนา
- ฐิติภัทร์ ชุ่มมา
- 67543210053-4
- Thitipat_ch67@live.rmutl.ac.th

## License
MIT License
