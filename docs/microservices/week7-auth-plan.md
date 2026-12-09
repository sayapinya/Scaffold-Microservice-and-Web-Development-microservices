# Week 7 Authentication Plan

สถานะ: PROPOSED — local teaching fixture only

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| --- | --- | --- | --- | --- | --- | --- |
| GET /api/v1/week7/demo/products | ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้าและข้อมูล admin audit | ยังยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/products | unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้าและข้อมูล admin audit | ไม่พบ session ในระบบ |
| GET /api/v1/week7/demo/products | week7-test-buyer | buyer-01 / buyer | 200 | `{"data":[{"id":"prod-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"prod-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit | buyer มี session และมีสิทธิ์ดูรายการสินค้า |
| GET /api/v1/week7/demo/products | week7-test-admin | admin-01 / admin | 200 | `{"data":[{"id":"prod-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"prod-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูล admin audit จาก endpoint นี้ | admin มี session และมีสิทธิ์ดูรายการสินค้า |
| GET /api/v1/week7/demo/admin/audit | ไม่มี cookie | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit และรายการสินค้า | ยังยืนยันตัวตนไม่ได้ |
| GET /api/v1/week7/demo/admin/audit | unknown | ไม่มี | 401 | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit และรายการสินค้า | ไม่พบ session ในระบบ |
| GET /api/v1/week7/demo/admin/audit | week7-test-buyer | buyer-01 / buyer | 403 | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit | ทราบตัวตนแล้ว แต่ role ไม่ใช่ admin |
| GET /api/v1/week7/demo/admin/audit | week7-test-admin | admin-01 / admin | 200 | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต | ทราบตัวตนและมีสิทธิ์ระดับ admin |

# คำอธิบาย

ความแตกต่างระหว่างไม่มี session กับ buyer เข้า admin/audit
ถ้าไม่มี session ระบบจะยังยืนยันตัวตนไม่ได้ จึงตอบกลับ 401 UNAUTHENTICATED 
แต่ถ้าเป็น buyer ระบบรู้จักตัวตนแล้วว่าเป็นใคร เพียงแต่สิทธิ์ไม่ถึงระดับ admin จึงตอบกลับเป็น 403 FORBIDDEN 
โดยทั้งสองกรณีจะไม่ได้รับข้อมูล audit กลับไป