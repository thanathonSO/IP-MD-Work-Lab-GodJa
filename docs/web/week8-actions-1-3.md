# 8️⃣ Week 8 — ฟอร์มสั่งซื้อสินค้า

[⬅️ กลับหน้ารวมงานวิชา MD](actions.md)

### Action 1

วางแผนฟอร์มสั่งซื้อ กำหนดขั้นตอนการทำงาน ข้อมูลที่ส่งและได้รับ กรณีทดสอบ และการเข้าถึง

- [แผนฟอร์มสั่งซื้อ](week8-form-plan.md)

### Action 2

สร้างหน้าสั่งซื้อและ Web Mock Endpoint โดยคำนวณราคาและยอดรวมจากข้อมูลฝั่ง Server

- [หน้าสั่งซื้อ](../../web/src/routes/week8/+page.svelte)
- [Web Mock Endpoint](../../web/src/routes/api/week8/orders/+server.ts)
- [ข้อมูลสินค้าจำลอง](../../web/src/lib/week8/mockCatalog.ts)

ลองรัน `bun run dev` จากโฟลเดอร์ `web/` แล้วเปิด `/week8`

### Action 3

ทดสอบใน Chromium ทั้งการสั่งซื้อสำเร็จ ข้อมูลไม่ถูกต้อง สถานะระหว่างรอ การส่งซ้ำ และข้อผิดพลาด

- [E2E ของ Week 8](../../web/e2e/week8-order-flow.spec.ts)
- [Checkpoint Record](week8-checkpoint-record.md)

| รายการ | ผล |
|---|---|
| Week 8 E2E Tests | ผ่าน 10/10 |
| Web Test Suite | ผ่าน 27/27 |

ทดสอบกับ Web Mock Endpoint ยังไม่ได้เชื่อมต่อ Microservices หรือฐานข้อมูลจริง
