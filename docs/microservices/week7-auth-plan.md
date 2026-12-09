# Week 7 Authentication Plan
สถานะ: PROPOSED — local teaching fixture only

| Endpoint | Cookie | ผู้ใช้ / role | Status | Response body | ข้อมูลที่ห้ามคืน | เหตุผล |
| --- | --- | --- | --- | --- | --- | --- |
| `	GET /api/v1/week7/demo/admin/audit` | ไม่มี Cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ไม่มี Session ID ให้ค้น จึงยืนยันตัวตนไม่ได้ |
| `	GET /api/v1/week7/demo/admin/audit` | demo_session=`unknown`| ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล admin audit | ใช้ Session ID ค่า unknown ค้นแล้วไม่พบ Session จึงยืนยันตัวตนไม่ได้ |
| `	GET /api/v1/week7/demo/admin/audit` | demo_session=`week7-test-buyer` | `buyer` | `403` | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล admin audit | ยืนยันตัวตนได้แล้ว แต่ buyer ไม่มีสิทธิ์ดู admin audit |
| `	GET /api/v1/week7/demo/admin/audit` | demo_session=`week7-test-admin` | `admin` | `200` | `{"data":{"allowed":true}}` | ข้อมูลอื่นนอกขอบเขต | ยืนยันตัวตนได้ และ admin มีสิทธิ์ดู admin audit |
| `GET /api/v1/week7/demo/products` | demo_session=`week7-test-buyer` | `buyer` | `200` | `{"data":[{"id":"p-01","code":"PENCIL","name":"ดินสอ"},{"id":"p-02","code":"ERASER","name":"ยางลบ"}]}` | ข้อมูล admin audit | ยืนยันตัวตนได้ และ buyer มีสิทธิ์ดูรายการสินค้า |
| `GET /api/v1/week7/demo/products` | demo_session=`week7-test-admin` | `admin` | `200` | `{"data":[{"id":"p-01","code":"PENCIL","name":"ดินสอ"},{"id":"p-02","code":"ERASER","name":"ยางลบ"}]}` | ข้อมูล admin audit | ยืนยันตัวตนได้ และ admin มีสิทธิ์ดูรายการสินค้า |
| `GET /api/v1/week7/demo/products` | ไม่มี Cookie | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ไม่มี Session ID ให้ค้น จึงยืนยันตัวตนไม่ได้ |
| `GET /api/v1/week7/demo/products` | demo_session=`unknown` | ระบุไม่ได้ | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า | ใช้ Session ID ค่า unknown ค้นแล้วไม่พบ Session จึงยืนยันตัวตนไม่ได้ |

