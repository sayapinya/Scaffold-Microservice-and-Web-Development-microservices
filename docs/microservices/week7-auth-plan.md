# Week 7 Authentication Demo Contract
Status: PROPOSED — local teaching fixture only

## ตารางข้อกำหนด Endpoint และกรณี Session 

| Endpoint | กรณี Cookie / Session | ผู้ใช้ / Role | HTTP Status | Response Body ที่คาด |
| --- | --- | --- | --- | --- |
| `GET /api/v1/week7/demo/products` | ไม่มี cookie | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/products` | `demo_session=unknown` (session ไม่รู้จัก) | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/products` | `demo_session=week7-test-buyer` | `buyer-01` (`buyer`) | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` |
| `GET /api/v1/week7/demo/products` | `demo_session=week7-test-admin` | `admin-01` (`admin`) | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` |
| `GET /api/v1/week7/demo/admin/audit` | ไม่มี cookie | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=unknown` (session ไม่รู้จัก) | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-buyer` | `buyer-01` (`buyer`) | `403` | `{"error":{"code":"FORBIDDEN"}}` |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-admin` | `admin-01` (`admin`) | `200` | `{"data":{"allowed":true}}` |

# คำอธิบาย
ความแตกต่างระหว่างไม่มี session กับ buyer เข้า admin/audit
ถ้าไม่มี session ระบบจะยังยืนยันตัวตนไม่ได้ จึงตอบกลับ 401 UNAUTHENTICATED 
แต่ถ้าเป็น buyer ระบบรู้จักตัวตนแล้วว่าเป็นใคร เพียงแต่สิทธิ์ไม่ถึงระดับ admin จึงตอบกลับเป็น 403 FORBIDDEN 
โดยทั้งสองกรณีจะไม่ได้รับข้อมูล audit กลับไป 