# 8️⃣ Week 8 — Order Service

[⬅️ กลับหน้ารวมงานวิชา IP](actions.md)

### Action 1

กำหนดกฎการสร้างและยกเลิกคำสั่งซื้อ ขอบเขต Transaction, Price Snapshot, สิทธิ์เจ้าของ และกรณีทดสอบ

- [กฎคำสั่งซื้อ](week8-order-rules.md)

### Action 2

เพิ่มตาราง `orders` และ `order_items` และเขียน Service สำหรับสร้างและยกเลิกคำสั่งซื้อ โดยเก็บชื่อและราคาสินค้า ณ เวลาสั่งซื้อ

- [Schema](../../microservices/src/db/schema.ts)
- [Order Service](../../microservices/src/orders.ts)
- [Migration](../../microservices/drizzle/0002_thin_surge.sql)

### Action 3

ทดสอบ Service และฐานข้อมูล รวมกรณีปฏิเสธคำสั่งและ Rollback

- [Order Tests](../../microservices/test/orders.test.ts)
- [Checkpoint Record](week8-checkpoint-record.md)

| รายการ | ผล |
|---|---|
| Order Tests | ผ่าน 14/14 |
| Microservices Tests | ผ่าน 57/57 |

ทดสอบในระดับ Service และฐานข้อมูลด้วยข้อมูลจำลอง ยังไม่ได้ยืนยันการทำงานผ่าน Order API, หน้าเว็บ หรือการเข้าสู่ระบบจริง
