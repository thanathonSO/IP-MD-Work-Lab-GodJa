# Week 7 — Action 2

## ส่วนที่ดำเนินการแล้วโดยตัง

| ไฟล์ | หน้าที่ |
| --- | --- |
| [resource.ts](../../lib/week7/resource.ts) | กำหนดชนิดข้อมูล `Resource` และตรวจสอบรูปแบบรายการจาก JSON |
| [+page.ts](./+page.ts) | โหลดข้อมูลจาก `/week7/resources.json` และส่งสถานะ `ready`, `empty`, `http-error`, `invalid-data` หรือ `network-error` ให้หน้าเว็บ |
| [+layout.svelte](./+layout.svelte) | กำหนดเมนูร่วมสำหรับ `/week7` และ `/week7/account` และแสดงเนื้อหาของแต่ละหน้าผ่าน `children()` |

## ผลการตรวจสอบ

- การทดสอบตัวโหลดข้อมูลผ่าน 6 จาก 6 กรณี รวมถึงกรณี `fetch` ล้มเหลวและข้อมูลที่แปลงจาก JSON ไม่ได้
- การทดสอบบน Chromium โดยใช้หน้าจำลองผ่าน 2 จาก 2 กรณี ครอบคลุมเมนูร่วม การเปลี่ยนหน้า และการแสดงข้อมูลที่โหลดมา
- Lint, type check และ build ผ่าน ชุดทดสอบ Playwright เดิมผ่าน 9 จาก 10 กรณี การทดสอบลำดับ Tab ของ Week 3 ค้นหาลิงก์ชื่อ `ตะกร้าตัวอย่าง` ขณะที่หน้า Week 2 แสดงชื่อ `Shopping Cart`

## การรวมงานกับใต้

- เมื่อรวมกิ่ง `act-2/tung` กับกิ่งของใต้แล้ว ให้ `+page.svelte` ใช้ `data.state`, `data.resources` และ `data.message` จากตัวโหลดข้อมูล หน้า `account/+page.svelte` ใช้เมนูจาก layout เดียวกัน
- ให้ผู้รับผิดชอบ Action 1 นำ `docs/web/week7-route-plan.md` และ `web/static/week7/resources.json` ขึ้นกิ่งที่กลุ่มใช้ร่วมกัน ตัวโหลดอ่านข้อมูลจากไฟล์ JSON ที่ตำแหน่งดังกล่าว
- หลังรวมงาน ให้ทดสอบ `/week7` และ `/week7/account` ด้วยหน้าจริง รวมถึงกรณีมีข้อมูล ข้อมูลว่าง และโหลดข้อมูลผิดพลาด ตลอดจนการทำงานของปุ่ม Login/Logout แบบสาธิต
