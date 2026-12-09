# Week 7 Authentication Demo Contract
Status: PROPOSED — local teaching fixture only

## ตารางข้อกำหนด Endpoint และกรณี Session 

| Endpoint | กรณี Cookie / Session | ผู้ใช้ / Role | HTTP Status | Response Body ที่คาด |
| --- | --- | --- | --- | --- |
| `GET /api/v1/week7/demo/products` | ไม่มี cookie | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/products` | `demo_session=unknown` (session ไม่รู้จัก) | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/products` | `demo_session=week7-test-buyer` | `buyer-01` (`buyer`) | `200` | `{"data":[{"id":"prod-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"prod-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` |
| `GET /api/v1/week7/demo/products` | `demo_session=week7-test-admin` | `admin-01` (`admin`) | `200` | `{"data":[{"id":"prod-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"prod-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` |
| `GET /api/v1/week7/demo/admin/audit` | ไม่มี cookie | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=unknown` (session ไม่รู้จัก) | ไม่มี (Unauthenticated) | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-buyer` | `buyer-01` (`buyer`) | `403` | `{"error":{"code":"FORBIDDEN"}}` |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-admin` | `admin-01` (`admin`) | `200` | `{"data":{"allowed":true}}` |

