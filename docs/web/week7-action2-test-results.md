# ผลการตรวจสอบ Web Development Week 7 — Action 2 (ส่วนข้อมูล)

ตรวจเมื่อ 24 ธันวาคม 2026 ด้วย Bun 1.4.2

## Unit tests

รันจาก `web/`:

```bash
bun test test/week7-load.test.ts
```

ผ่าน 6 กรณี: ข้อมูลปกติ, รายการว่าง, HTTP 503, ข้อมูลผิดรูปแบบ, fetch ล้มเหลว และ JSON ไม่ถูกต้อง เทสต์ใช้ mock `fetch` จึงตรวจ logic ของ loader ไม่ได้ตรวจการอ่านไฟล์ fixture จริง

## Package checks

รันจาก `web/`:

```bash
bun run check
```

ผ่าน lint, type check, production build และ Playwright **10/10 tests**

## ขอบเขตที่ยังไม่ได้ตรวจ

- มี [resources.json](../../web/static/week7/resources.json) แล้ว แต่ branch นี้ยังไม่มีหน้า `+page.svelte` และ `account/+page.svelte` จึงยังไม่ได้ตรวจการแสดง fixture บนหน้า Week 7 จริง
- ใน `web/e2e/` ยังไม่มี E2E สำหรับ Week 7; การตรวจเส้นทางจริงควรเพิ่มในงาน E2E ของ Action 3
