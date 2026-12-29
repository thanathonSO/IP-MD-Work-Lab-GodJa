# 7️⃣ Week 7 — SvelteKit

[⬅️ กลับหน้ารวมงานวิชา MD](actions.md)

### Action 1

วางแผนสองหน้า กำหนด URL เมนูร่วม และแท็ก HTML ที่ใช้ แล้วเตรียม JSON ตัวอย่างสองรายการ

- [แผนหน้าเว็บและ DOM map](week7-route-plan.md#action-1--วางแผนหน้าเว็บ)
- [ข้อมูลตัวอย่าง JSON](../../web/static/week7/resources.json)

### Action 2

สร้างหน้าทรัพยากรและหน้าบัญชี ใช้เมนูชุดเดียวกัน ตรวจข้อมูลก่อนแสดง และเพิ่มปุ่มเข้าสู่ระบบตัวอย่างที่รีเซ็ตเมื่อโหลดหน้าใหม่

- [เมนูร่วม](../../web/src/routes/week7/+layout.svelte)
- [ตัวตรวจรูปแบบข้อมูล](../../web/src/lib/week7/resource.ts)
- [ตัวโหลด JSON](../../web/src/routes/week7/+page.ts)
- [หน้าทรัพยากรและปุ่มเข้าสู่ระบบตัวอย่าง](../../web/src/routes/week7/+page.svelte)
- [หน้าบัญชีตัวอย่าง](../../web/src/routes/week7/account/+page.svelte)
- [ผลตรวจส่วนข้อมูล](week7-action2-test-results.md)

ลองรัน `bun run dev` จากโฟลเดอร์ `web/` แล้วเปิด `/week7`

### Action 3

ตรวจตัวโหลดและทดลองใช้งานใน Chromium ทั้งการเปลี่ยนหน้า ปุ่มเข้าสู่ระบบ ข้อมูลว่าง และการโหลดผิดพลาด

- [Unit test ของตัวโหลด](../../web/test/week7-load.test.ts)
- [E2E ของ Week 7](../../web/e2e/week7-routing-load.spec.ts)
- [คำสั่งและผลการทดสอบ](week7-route-plan.md#action-3--ผลการทดสอบ)
