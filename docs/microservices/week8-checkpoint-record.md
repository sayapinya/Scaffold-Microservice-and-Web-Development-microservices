# Week 8 — Checkpoint record
- ผู้เรียน: Prem
- Branch: [week8-microservice]
- สภาพแวดล้อม: bun v1.4.2 (Linux/WSL)
- คำสั่ง: `bun run check` และ `bun test test/orders.test.ts`
- ผลจริง: ผ่านทั้งหมด — `bun run check` ได้ `29 pass, 0 fail, 52 expect() calls` และ `bun test test/orders.test.ts` ได้ `6 pass, 0 fail, 15 expect() calls` 
- จำนวน tests: 29 | ผ่าน: 29 | ไม่ผ่าน: 0

## กรณีที่ตรวจ
| กรณี | ข้อมูลเข้า | ผลที่คาด | ผลจริง | ผ่าน/ไม่ผ่าน |
|---|---|---|---|---|
| ผู้ใช้อื่นยกเลิกคำสั่งซื้อ | `actorId="buyer-b"` ขอให้ยกเลิก order ของ `buyer-a` ที่สถานะ `pending` | ปฏิเสธ (`order_not_found`) และสถานะไม่เปลี่ยน | ผ่านใน test `เจ้าของยกเลิก pending ได้ แต่ผู้อื่นยกเลิกไม่ได้` | ผ่าน |

## ข้อจำกัด
ผลตรวจครอบคลุม service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ยืนยัน API หรือการเข้าสู่ระบบจริง