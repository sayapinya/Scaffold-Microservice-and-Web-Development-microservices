# Week 9: Service boundary map

## Catalog Service
- หน้าที่และตาราง/fields: ดูแลข้อมูลสินค้าและราคาปัจจุบัน — ตาราง `products` (id, sku, name, priceCents, createdAt)
- Entry point: `microservices/services/catalog/src/index.ts`
- Config: `microservices/services/catalog/src/config.ts`
- Schema: `microservices/services/catalog/src/db/schema.ts`
- Migration folder: `microservices/services/catalog/drizzle/`
- SQLite path: `microservices/services/catalog/data/catalog.sqlite`
- Port และ health URL: `3101`, `http://localhost:3101/health`

## Order Service
- หน้าที่และตาราง/fields: ดูแลข้อมูลคำสั่งซื้อและราคา ณ เวลาสั่งซื้อ (snapshot) — ตาราง `orders` (id, ownerId, status), `order_items` (orderId, productId, productNameSnapshot, unitPriceCents, quantity) โดยใช้ `productId` เป็น reference ID ไม่สร้าง foreign key ข้ามฐานข้อมูล
- Entry point: `microservices/services/orders/src/index.ts`
- Config: `microservices/services/orders/src/config.ts`
- Schema: `microservices/services/orders/src/db/schema.ts`
- Migration folder: `microservices/services/orders/drizzle/`
- SQLite path: `microservices/services/orders/data/orders.sqlite`
- Port และ health URL: `3102`, `http://localhost:3102/health`

## Dependency ที่อนุญาตและที่ห้าม
- อนุญาต/แผน Week 10: Web เรียก API ตาม contract; การเรียก HTTP ระหว่าง Order และ Catalog เป็นแผนสำหรับ Week 10 (ยังไม่สร้างในสัปดาห์นี้)
- ห้าม: import `schema` / `client` ของอีก Service หรือเปิดไฟล์ SQLite ของอีก Service โดยตรง

## Trade-off
- ประโยชน์: แยกการเปลี่ยนแปลงตามเจ้าของข้อมูล สามารถพัฒนาและ deploy แต่ละ Service แยกกันได้ รวมถึงขยายทรัพยากรเฉพาะ Service ที่มีผู้ใช้งานมากได้
- ต้นทุน: เพิ่มภาระในการดูแลหลาย process/ฐานข้อมูล และต้องจัดการการสื่อสารระหว่าง Service (เช่น network failure) ในอนาคต

## Acceptance cases (สำหรับตรวจใน Action ถัดไป)
| กรณีที่ตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :--- | :--- |
| ฐานข้อมูล | Catalog และ Order ใช้คนละไฟล์ (`catalog.sqlite` และ `orders.sqlite`) | Catalog ใช้ `services/catalog/data/catalog.sqlite` และ Order ใช้ `services/orders/data/orders.sqlite` แยกไฟล์กัน | ผ่าน |
| Port | Catalog ใช้ `3101` และ Order ใช้ `3102` | เปิดรันได้ทั้งสองพอร์ตจริง (`http://localhost:3101` และ `http://localhost:3102`) | ผ่าน |
| Health check | `GET /health` ของทั้งสอง Service ตอบ HTTP `200` และเปิดฐานข้อมูลตัวเองได้ (`SELECT 1`) | ทั้งคู่ตอบ `HTTP/1.1 200 OK` พร้อม `"status":"ok"` และ `"dbReady":true` | ผ่าน |
| ขอบเขตข้อมูล | ไม่เปิดฐานข้อมูล หรือ import `schema`/`client` ข้าม Service โดยตรง | แต่ละ Service import เฉพาะ `../config`, `./db/client`, `./db/schema` และเชื่อมต่อฐานข้อมูลของตนเองเท่านั้น | ผ่าน |