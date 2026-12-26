# Week 8 Order Rules

## Goal
สร้างคำสั่งซื้อสินค้า และรองรับการยกเลิกคำสั่งซื้อ ให้บันทึกข้อมูลเกิดขึ้นใน transaction เดียว (สำเร็จหรือ rollback พร้อมกัน)
เก็บราคา ณ เวลาสั่งซื้อ ตรวจสิทธิ์เจ้าของคำสั่งซื้อ และอนุญาตให้เปลี่ยนสถานะตามกฎที่กำหนดเท่านั้น

## Trusted inputs
- `productId` และ `quantity` มาจากคำขอ (Request/Input)
- ชื่อสินค้าและราคา (`products.priceCents`) ต้องอ่านจากตาราง `products` ในฐานข้อมูล
- ผู้เป็นเจ้าของ (`ownerId`) ต้องมาจากข้อมูลยืนยันตัวตนที่เชื่อถือได้ (`actorId` จาก trusted auth context หรือ test fixture)

## Rules
- input มี `productId` และ `quantity` (ไม่รับราคา ชื่อสินค้า หรือ `ownerId` จาก client)
- `product` ต้องมีอยู่จริงในตาราง `products`
- `quantity` เป็นจำนวนเต็ม 1–5 รวมปลายทั้งสอง
- ใช้ `products.priceCents` และชื่อสินค้าที่อ่านจาก DB เท่านั้น
- เก็บ `productNameSnapshot` และ `unitPriceCents` ณ เวลาสั่งซื้อ
- การบันทึก `orders` และ `order_items` ต้องสำเร็จหรือย้อนกลับ (rollback) พร้อมกัน
- `order` เริ่มต้นด้วยสถานะ `pending` เสมอ
- การอ่าน/ยกเลิกต้องตรวจ `owner`: `actor` คนอื่นอ่านหรือยกเลิกไม่ได้ และสถานะต้องไม่เปลี่ยน
- เจ้าของยกเลิกได้เฉพาะสถานะ `pending` เท่านั้น (`pending` → `cancelled`); สถานะ `confirmed` และ `cancelled` ยกเลิกไม่ได้

## Transaction boundary
- ขอบเขต transaction ครอบคลุมการสร้างแถวในตาราง `orders` (สถานะ `pending`) และการอ่านสินค้าจาก `products` เพื่อบันทึกรายการในตาราง `order_items`
- **สำเร็จ (Commit):** บันทึกทั้ง `orders` และ `order_items` พร้อมกัน
- **ล้มเหลว (Rollback):** หากไม่พบสินค้า หรือบันทึกรายการใน `order_items` ไม่สำเร็จ ต้องย้อนกลับการเปลี่ยนแปลงทั้งหมด เพื่อไม่ให้เหลือคำสั่งซื้อค้างอยู่ในตาราง `orders`

## Price snapshot
- เมื่อสร้างคำสั่งซื้อ ระบบจะคัดลอกชื่อสินค้าและราคาต่อหน่วย (`products.priceCents`) ณ เวลาสั่งซื้อมาบันทึกไว้ใน `order_items.productNameSnapshot` และ `order_items.unitPriceCents`
- ถ้าภายหลังร้านค้าเปลี่ยนชื่อหรือปรับราคาสินค้าในตาราง `products` คำสั่งซื้อเดิมยังเก็บชื่อและราคาตาม snapshot เดิม ไม่เปลี่ยนแปลงตาม catalog

## Ownership and allowed state transitions
- **สิทธิ์เจ้าของ (Ownership):** เฉพาะ `actorId` ที่ตรงกับ `orders.ownerId` เท่านั้นที่อ่านหรือยกเลิกคำสั่งซื้อได้ ผู้ใช้อื่นต้องถูกปฏิเสธ (`order_not_found`) และสถานะคำสั่งซื้อต้องไม่เปลี่ยน
- **สถานะที่อนุญาตให้เปลี่ยน (State transitions):**
  - สร้างคำสั่งซื้อสำเร็จ → `pending`
  - เจ้าของยกเลิก `pending` → `cancelled` (ผลลัพธ์: `cancelled`)
  - สถานะ `confirmed` หรือ `cancelled` → ไม่อนุญาตให้ยกเลิกซ้ำ (ผลลัพธ์: `invalid_transition`)

## Acceptance cases
| Case | Input | Expected result | Must not happen |
| --- | --- | --- | --- |
| 1. สั่งซื้อสำเร็จ (ตัวอย่างคำนวณ) | `actorId=buyer-a`, `productId=pen-01`, `quantity=2` (สมมติราคาใน DB `12,900` สตางค์) | คืน `created`, บันทึก `orders` สถานะ `pending` และ `order_items` ราคาต่อหน่วย `12,900` สตางค์ ยอดรวม `25,800` สตางค์ | ห้ามใช้ราคา ชื่อสินค้า หรือ `ownerId` จาก client; ห้ามมีสถานะอื่นนอกจาก `pending` |
| 2. สั่งซื้อสำเร็จ (ขอบล่างและขอบบน) | `actorId=buyer-a`, `productId=pen-01`, `quantity=1` และกรณี `quantity=5` | ทั้งสองกรณีผ่านการตรวจจำนวนและคืน `created` พร้อมบันทึก `orders` และ `order_items` ครบถ้วน | ห้ามปฏิเสธจำนวน `1` หรือ `5` |
| 3. ปฏิเสธจำนวน 0 | `actorId=buyer-a`, `productId=pen-01`, `quantity=0` | คืน `invalid_input` และปฏิเสธก่อนเริ่มบันทึกข้อมูล | ห้ามบันทึกแถวใหม่ลงตาราง `orders` หรือ `order_items` |
| 4. ปฏิเสธจำนวนนอกช่วง/ทศนิยม | `actorId=buyer-a`, `productId=pen-01`, `quantity=6` (รวมถึง `-1` และ `1.5`) | คืน `invalid_input` และปฏิเสธก่อนเริ่มบันทึกข้อมูล | ห้ามบันทึกแถวใหม่ลงตาราง `orders` หรือ `order_items` |
| 5. ปฏิเสธเมื่อไม่พบสินค้า | `actorId=buyer-a`, `productId=missing-01`, `quantity=2` | คืน `product_not_found` | ห้ามเหลือคำสั่งซื้อค้างในตาราง `orders` หรือ `order_items` |
| 6. ไม่ใช้ราคาจาก browser/client | `actorId=buyer-a`, `productId=pen-01`, `quantity=2`, ส่ง `priceCents=1` มาในคำขอ (ราคาใน DB `12,900`) | คืน `created` และบันทึก `unitPriceCents=12900` ตาม DB | ห้ามนำราคา `1` สตางค์จากคำขอมาบันทึก |
| 7. Price snapshot ไม่เปลี่ยนภายหลัง | หลังสั่งซื้อ `pen-01` ที่ราคา `12,900` สตางค์ ร้านเปลี่ยนราคาใน `products` เป็น `14,900` สตางค์ | เมื่ออ่านคำสั่งซื้อเดิม ยังคงได้ `unitPriceCents=12900` และชื่อสินค้า ณ เวลาสั่งซื้อ | ราคาและชื่อใน `order_items` ของคำสั่งซื้อเดิมห้ามเปลี่ยนเป็น `14,900` |
| 8. Rollback เมื่อบันทึก item ไม่สำเร็จ | `actorId=buyer-a`, `productId=pen-01`, `quantity=2` (จำลอง error ระหว่างบันทึก `order_items`) | ทำ rollback transaction ทั้งหมด | ห้ามเหลือแถวคำสั่งซื้อใหม่ค้างในตาราง `orders` |
| 9. เจ้าของยกเลิกสถานะ `pending` | `actorId=buyer-a`, `orderId=order-001` (เจ้าของคือ `buyer-a`, สถานะ `pending`) | คืน `cancelled` และเปลี่ยนสถานะเป็น `cancelled` | ห้ามกระทบข้อมูลคำสั่งซื้ออื่น |
| 10. ผู้อื่นพยายามยกเลิก | `actorId=buyer-b`, `orderId=order-001` (เจ้าของคือ `buyer-a`, สถานะ `pending`) | คืน `order_not_found` (ถูกปฏิเสธ) | สถานะของ `order-001` ห้ามเปลี่ยน ต้องยังเป็น `pending` |
| 11. ยกเลิกสถานะ `confirmed` หรือ `cancelled` | `actorId=buyer-a`, `orderId=order-002` (เจ้าของคือ `buyer-a`, สถานะ `confirmed` หรือ `cancelled`) | คืน `invalid_transition` (ถูกปฏิเสธ) | สถานะเดิมห้ามเปลี่ยน และต้องไม่เกิด side effect ในฐานข้อมูล |