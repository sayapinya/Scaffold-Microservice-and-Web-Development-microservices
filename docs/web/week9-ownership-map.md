# Ownership 

Page และ state: `web/src/routes/week8/+page.svelte` ดูแลการประกอบ form (ใช้ข้อมูลสินค้าจาก `mockCatalog`), ทำ client validation ด้วย `parseValidQuantity` (จำนวนเต็ม 1–99), จัดการ UI state (`productId`, `quantityInput`, `status`: `"idle" | "submitting" | "success" | "error"`, `errorMessage`, `orderSummary`, `isSubmitting`) และเรียกใช้ API client โดยย้าย `globalThis.fetch` ออกจาก page และห้าม import Microservice/SQLite

API client: `web/src/lib/api/week9OrdersClient.ts` ทำหน้าที่ส่ง `POST` request ไปยัง `/api/week8/orders` ด้วย `Content-Type: application/json` โดยส่ง body เฉพาะ `productId` และ `quantity` และแปลงผลลัพธ์ (success `201` พร้อม `OrderSummary`, HTTP error `422`/`500`, และ network error) กลับให้ page โดยห้ามเก็บ form state, เข้าถึง DOM, เปลี่ยน contract หรือเรียกฐานข้อมูล

Web mock: `web/src/routes/api/week8/orders/+server.ts` (`POST /api/week8/orders`) ทำหน้าที่รับ JSON, ตรวจ `productId` (ต้องเป็น string ที่ไม่ว่างและพบใน `findMockProduct`), ตรวจ `quantity` (ต้องเป็น number จำนวนเต็ม 1–99), คำนวณ `totalPrice = product.price * quantity` และคืนค่า response ตาม contract เดิม (`week8-web-mock-v1`) โดยไม่อ่าน SQLite และไม่อ้างว่าเป็น Elysia service

Component: ยังไม่แยกเพิ่ม เพราะ form นี้ใช้งานเเค่หน้าเดียว ยังไม่จำเป็นต้องแยก UI เพื่อป้องกันการกระจาย state โดยไม่มีเหตุผล

Request body: `{ productId: string, quantity: number }` เท่านั้น (ไม่ส่ง `price`, `total`, `ownerId` หรือ `status` จากฝั่ง browser)

Response และข้อผิดพลาด:
- Success (`201`): mock ตอบกลับข้อมูล `OrderSummary` (`orderId: "MOCK-..."`, `orderStatus: "created"`, `productId`, `productName`, `unit`, `unitPrice`, `quantity`, `totalPrice`) ให้ page เก็บลง `orderSummary`, ตั้ง `status = "success"` และแสดงสรุปคำสั่งซื้อ
- HTTP error (`422`): ได้รับ response แต่ไม่ผ่าน mock validation (JSON ไม่ถูกต้อง, `productId` ว่าง/ไม่พบสินค้า หรือ `quantity` ไม่ใช่จำนวนเต็ม 1–99) โดย mock ส่ง `{ error: string }` client คืน status `422` พร้อมข้อความจาก `data.error` (ถ้าไม่มีให้ใช้ `"กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง"`) แล้ว page ตั้ง `status = "error"`
- HTTP error (`500` หรือ status อื่นที่ไม่ใช่ `201`/`422`): client คืน HTTP error พร้อม status ให้ page แสดง `"เกิดข้อผิดพลาดจากระบบ กรุณาลองใหม่อีกครั้ง"` และตั้ง `status = "error"`
- Network error: ไม่ได้รับ HTTP response (เช่น การเชื่อมต่อล้มเหลว / `route.abort`) client แยกผลเป็น network error ให้ page แสดง `"ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่"` แยกจาก HTTP error และตั้ง `status = "error"`

# Acceptance cases

| กรณี | ข้อมูลเข้า | ส่ง request หรือไม่ | ผลที่คาดบนหน้าจอ |
| :--- | :--- | :--- | :--- |
| ข้อมูลถูกต้อง | `productId` จาก `mockCatalog`, `quantity = 1` (จำนวนเต็ม 1–99) | ส่ง request (`POST /api/week8/orders`) | ระหว่างรอแสดง `"กำลังส่งคำสั่งซื้อ..."` (`disabled` ปุ่ม/ฟอร์ม), เมื่อ mock ตอบ `201` หน้าแสดงสรุปคำสั่งซื้อครบทุก field พร้อม `orderId` ขึ้นต้นด้วย `MOCK-` และ `orderStatus: "created"` |
| ข้อมูลไม่ผ่าน client validation | `quantity` เป็นค่าว่าง, ทศนิยม, `< 1` หรือ `> 99` | ไม่ส่ง request | `status = "error"`, หน้าแสดง `"ข้อผิดพลาด: กรุณาระบุจำนวนตั้งแต่ 1 ถึง 99"` |
| ข้อมูลไม่ผ่าน mock validation (`productId` ไม่พบ) | `productId` ไม่มีใน `mockCatalog`, `quantity = 1` | ส่ง request (`POST /api/week8/orders`) | mock ตอบ `422` พร้อม `"ไม่พบสินค้าที่เลือก กรุณาตรวจสอบสินค้าและจำนวนอีกครั้ง"`, client คืน HTTP error, หน้าแสดงข้อความนั้น |
| ข้อมูลไม่ผ่าน mock validation (`quantity` ผิดรูปแบบ/JSON เสีย) | ส่ง `quantity` ไม่ใช่ number 1–99 หรือ JSON ไม่ถูกต้อง | ส่ง request (`POST /api/week8/orders`) | mock ตอบ `422` พร้อมข้อความ `error`, client คืน HTTP error, หน้าแสดงข้อความผิดพลาดและให้ลองใหม่ได้ |
| เซิร์ฟเวอร์ผิดพลาด | ข้อมูลถูกต้อง | ส่ง request (`POST /api/week8/orders`) | mock ตอบ `500`, client คืน HTTP error, หน้าแสดง `"ข้อผิดพลาด: เกิดข้อผิดพลาดจากระบบ กรุณาลองใหม่อีกครั้ง"` และให้ลองใหม่ได้ |
| การเชื่อมต่อเครือข่ายล้มเหลว | ข้อมูลถูกต้อง (จำลอง `route.abort`) | ส่ง request แต่ไม่ได้รับ response | client คืน network error, หน้าแสดง `"ข้อผิดพลาด: ไม่สามารถเชื่อมต่อได้ กรุณาตรวจสอบการเชื่อมต่อแล้วลองใหม่"` (แยกจาก HTTP 500) |

# Contract และ changeover
ปลายทาง mock: `POST /api/week8/orders` (`week8-web-mock-v1`) | contract จริง: ยังไม่ accepted | หลักฐานที่ต้องมี: เจ้าของ service และผู้ใช้บริการต้องตรวจและยอมรับ URL, รูปแบบข้อมูล (schema) และ response/error status ร่วมกัน พร้อมผลทดสอบ integration จริงที่ยืนยัน request ไปยัง Elysia service ก่อนเปลี่ยนจาก mock เป็น service จริง