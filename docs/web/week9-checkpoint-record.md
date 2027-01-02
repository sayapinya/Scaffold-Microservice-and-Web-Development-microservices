# Week 9 Checkpoint Record
- ผู้เรียน: เปรม
- Branch: `week9-web`
- OS / Browser: Ubuntu (WSL) / Chromium (Playwright)
- วันที่ตรวจ: 31/12/2569

## ผลการรันทดสอบจริง
| คำสั่ง / กรณีตรวจ | ผลที่คาด | ผลจริง | สถานะ |
| :--- | :--- | :--- | :--- |
| `bun run test:e2e e2e/week9-api-client.spec.ts` (201) | ส่งเฉพาะ `productId` และ `quantity`, แสดงสรุปคำสั่งซื้อ `MOCK-TEST-001` | ผ่าน (328ms / 533ms) | ผ่าน |
| `bun run test:e2e e2e/week9-api-client.spec.ts` (422) | แสดง HTTP error `"ไม่พบสินค้าที่เลือก..."` | ผ่าน (249ms / 492ms) | ผ่าน |
| `bun run test:e2e e2e/week9-api-client.spec.ts` (500) | แสดง HTTP error `"เกิดข้อผิดพลาดจากระบบ..."` | ผ่าน (272ms / 318ms) | ผ่าน |
| `bun run test:e2e e2e/week9-api-client.spec.ts` (`route.abort`) | แสดง network error `"ไม่สามารถเชื่อมต่อได้..."` แยกจาก HTTP 500 | ผ่าน (241ms / 318ms) | ผ่าน |
| `bun run test:e2e e2e/week8-order-flow.spec.ts` | flow สั่งซื้อเดิมของ Week 8 ยังทำงานได้ปกติ | 6 passed (3.1s) | ผ่าน |
| `bun run check` | ไม่พบ lint/type/Svelte/E2E error | `svelte-check found 0 errors and 0 warnings`, E2E ทั้งโปรเจกต์ `26 passed (5.9s)` | ผ่าน |
| `rg -n "bun:sqlite\|drizzle-orm\|microservices/" ...` | ไม่พบ dependency ต้องห้าม (exit code 1) | ไม่พบรูปแบบที่ค้นในสองไฟล์ | ผ่าน |

## ข้อจำกัดของหลักฐานทดสอบ
- การทดสอบนี้ใช้ `page.route` จำลอง response (201, 422, 500 และ `route.abort`) กับ Web mock (`POST /api/week8/orders`) ยังไม่ใช่หลักฐานว่าเชื่อมต่อ Microservice (Elysia) จริงผ่านแล้ว

## การประยุกต์กับโครงงานกลุ่ม
- User flow ที่เลือก: สั่งอาหารล่วงหน้า 1 รายการ (เลือกเมนู เช่น ข้าวผัด ระบุจำนวน แล้วกดส่งคำสั่งซื้อล่วงหน้า)
- Page & State ownership: หน้าสั่งอาหารล่วงหน้า (`src/routes/preorder/+page.svelte`) ดูแลการแสดงฟอร์ม, client validation (จำนวน 1–99) และจัดการ UI state (`menuId`, `quantityInput`, `status`: `"idle" | "submitting" | "success" | "error"`, `errorMessage`, `orderSummary`, `isSubmitting`) โดยไม่เรียก `fetch` หรือเชื่อมต่อฐานข้อมูลโดยตรง
- Component ที่ใช้ซ้ำ (ถ้ามี): ยังไม่แยกในขั้นตอนนี้ (อาจจะแยก `MenuCard` หรือ `OrderSummary` ถ้ามีหลายหน้า)
- API client & Contract: ฟังก์ชัน `createPreorder(input: { menuId: string; quantity: number })` ใน `src/lib/api/preorderClient.ts` ส่ง `POST /api/preorders` (Web mock) ด้วย body เฉพาะ `{ menuId, quantity }` และคืนผลลัพธ์แยกเป็น `success` (201), `http` error (422/500) และ `network` error
- ความพร้อมและสิ่งที่ยังต้องตรวจ: โครงสร้างและการแบ่งหน้าที่ฝั่ง Web พร้อมแล้ว แต่ยังต้องตกลง URL, รูปแบบข้อมูลรับ-ส่ง และ error status กับฝั่ง Microservice ก่อนเชื่อมระบบจริง

## ความพร้อมในการเปลี่ยนจาก Mock เป็น Service จริง (Mock-to-Real)
- Mock target ปัจจุบัน: `POST /api/week8/orders` (`week8-web-mock-v1`)
- Real target: ยังไม่ระบุ
- สถานะ contract: ยังไม่ accepted (ยังเปลี่ยนไป service จริงไม่ได้)
- สิ่งที่ต้องยืนยันก่อนเปลี่ยน: เจ้าของ service และฝั่ง Web ต้องตกลง URL, schema request/response และ error status ร่วมกัน พร้อมผลทดสอบ real integration จริง