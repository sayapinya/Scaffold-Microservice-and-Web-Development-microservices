# Week 8 — Checkpoint record
- ผู้เรียน: เปรม
- Branch: week8-microservice
- สภาพแวดล้อม: bun v1.4.2 (Linux/WSL)
- คำสั่ง: `bun run check` และ `bun test test/orders.test.ts`
- ผลจริง: ผ่านทั้งหมด — `bun run check` ได้ `29 pass, 0 fail, 52 expect() calls` และ `bun test test/orders.test.ts` ได้ `6 pass, 0 fail, 15 expect() calls`
- จำนวน tests: 29 | ผ่าน: 29 | ไม่ผ่าน: 0

## กรณีที่ตรวจ
| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| สร้างคำสั่งซื้อสำเร็จ | `quantity = 1` และ `5` | สร้าง order และ order_item สำเร็จ | ผ่านใน test `สร้างคำสั่งซื้อสำเร็จ (quantity = 1 และ 5)` [9.61ms] | ผ่าน |
| ปฏิเสธ quantity ไม่ถูกต้อง | `0, 6, -1, 1.5` | ปฏิเสธ (`invalid_input`) | ผ่านใน test `ปฏิเสธ quantity ที่ไม่ถูกต้อง (0, 6, -1, 1.5)` [1.14ms] | ผ่าน |
| ไม่พบสินค้า | `productId` ที่ไม่มีใน DB | ปฏิเสธ (`product_not_found`) และไม่เหลือ order ค้าง | ผ่านใน test `ปฏิเสธเมื่อไม่พบสินค้า และไม่เหลือ order ค้าง` [1.18ms] | ผ่าน |
| ราคา snapshot คงเดิม | เปลี่ยนราคาสินค้าใน DB หลังสั่งซื้อ | `unitPriceCents` ใน order เดิมไม่เปลี่ยน | ผ่านใน test `price snapshot คงเดิมเมื่อราคาสินค้าใน DB เปลี่ยน` [1.90ms] | ผ่าน |
| ผู้ใช้อื่นยกเลิกคำสั่งซื้อ | `actorId="buyer-b"` ขอให้ยกเลิก order ของ `buyer-a` ที่สถานะ `pending` | ปฏิเสธ (`order_not_found`) และสถานะไม่เปลี่ยน | ผ่านใน test `เจ้าของยกเลิก pending ได้ แต่ผู้อื่นยกเลิกไม่ได้` [3.12ms] | ผ่าน |
| ยกเลิกสถานะ confirmed | order ที่สถานะ `confirmed` | ปฏิเสธ (`invalid_transition`) | ผ่านใน test `ไม่สามารถยกเลิกสถานะ confirmed ได้` [2.31ms] | ผ่าน |

## ข้อจำกัด
ผลตรวจครอบคลุม service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ยืนยัน API หรือการเข้าสู่ระบบจริง