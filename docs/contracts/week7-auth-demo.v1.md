# Week 7 Authentication Demo Contract

Status: PROPOSED — local teaching fixture only

## GET /api/v1/week7/demo/admin/audit
| Cookie / Session | Role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี Cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| `demo_session=unknown` | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit |
| `demo_session=week7-test-buyer` | `buyer` | `403` | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit |
| `demo_session=week7-test-admin` | `admin` | `200` | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต |

## GET /api/v1/week7/demo/products
| Cookie / Session | Role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี Cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| `demo_session=unknown` | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า |
| `demo_session=week7-test-buyer` | `buyer` | `200` | `{"data":[{"id":"p-01","code":"PENCIL","name":"ดินสอ"},{"id":"p-02","code":"ERASER","name":"ยางลบ"}]}` | ข้อมูล admin audit |
| `demo_session=week7-test-admin` | `admin` | `200` | `{"data":[{"id":"p-01","code":"PENCIL","name":"ดินสอ"},{"id":"p-02","code":"ERASER","name":"ยางลบ"}]}` | ข้อมูล admin audit |