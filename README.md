# Microservices and Web Development starter

## 🧭 งานล่าสุด — Action MD (1–3) - Week7

งานวิชา Web Development ใช้ SvelteKit ทำหน้าทรัพยากรและหน้าบัญชีตัวอย่าง

- **Action 1** วางแผนสองหน้าและเตรียมข้อมูล JSON [แผนงาน](docs/web/week7-route-plan.md)
- **Action 2** ทำเมนูร่วม โหลดรายการ และเพิ่มปุ่มทดลองเข้าสู่ระบบ [โค้ดหน้าเว็บ](web/src/routes/week7)
- **Action 3** ทดสอบการเปลี่ยนหน้า ปุ่ม และกรณีโหลดข้อมูลผิดพลาด [เทสต์ Playwright](web/e2e/week7-routing-load.spec.ts)

ลองรัน `bun run dev` จากโฟลเดอร์ `web/` แล้วเปิด `/week7`

## 📌 Week 7 auth demo — Internet Programing (IP)

งาน Week 7 รายวิชา IP เรื่องเช็กสิทธิ์ด้วย Cookie ฝั่ง Microservices API ดูค่า `demo_session` ในคำขอ แล้วตอบ 401 (ยังไม่ล็อกอิน), 403 (สิทธิ์ไม่พอ) หรือ 200

| เรื่อง | ลิงก์ |
|---|---|
| โค้ด auth routes | [microservices/src/auth.ts](microservices/src/auth.ts) |
| เทสต์ (4 เคส) | [microservices/test/auth.test.ts](microservices/test/auth.test.ts) |
| Contract (status และ JSON ที่คาดหวัง) | [docs/contracts/week7-auth-demo.v1.md](docs/contracts/week7-auth-demo.v1.md) |
| แผนงาน (auth-plan) | [docs/microservices/week7-auth-plan.md](docs/microservices/week7-auth-plan.md) |
| ผลเทสต์และ curl (Act 3) | [docs/microservices/act-3_ตังค์_5.md](docs/microservices/act-3_%E0%B8%95%E0%B8%B1%E0%B8%87%E0%B8%84%E0%B9%8C_5.md) |
| Pull request | [#10](https://github.com/thanathonSO/IP-MD-Work-Lab-GodJa/pull/10) |

มี 2 route ต้องแนบ Cookie ทั้งคู่

- `GET /api/v1/week7/demo/products` ผู้ใช้ที่ล็อกอินแล้วเรียกได้ทุกคน
- `GET /api/v1/week7/demo/admin/audit` เรียกได้เฉพาะ admin

ลองยิงได้หลังเปิด API (ดูหัวข้อ Start Microservices):

```sh
curl -i -H "Cookie: demo_session=week7-test-buyer" http://localhost:3000/api/v1/week7/demo/products
curl -i -H "Cookie: demo_session=week7-test-admin" http://localhost:3000/api/v1/week7/demo/admin/audit
```

## Web Development Week 7 — Action 2 (ส่วนข้อมูล)

ส่วนนี้เตรียมตัวตรวจและโหลดข้อมูลทรัพยากร พร้อมเมนูร่วมและข้อมูลจำลองสำหรับ Week 7

- [resource.ts](web/src/lib/week7/resource.ts) — ชนิดข้อมูลและการตรวจรูปแบบรายการทรัพยากร
- [+page.ts](web/src/routes/week7/+page.ts) — การโหลดข้อมูลและจัดการสถานะของผลลัพธ์
- [+layout.svelte](web/src/routes/week7/+layout.svelte) — เมนูร่วมของหน้าทรัพยากรและหน้าบัญชี
- [resources.json](web/static/week7/resources.json) — ข้อมูลจำลองที่หน้าเว็บโหลดจาก `/week7/resources.json`
- [week7-load.test.ts](web/test/week7-load.test.ts) — เทสต์ตัวโหลด ครอบคลุมข้อมูลปกติ ข้อมูลว่าง และข้อผิดพลาด

[ผลการตรวจสอบ](docs/web/week7-action2-test-results.md)

ส่วนนี้ยังไม่รวมหน้าแสดงรายการ หน้า account และ E2E ของเส้นทาง Week 7 ซึ่งเป็นงานแยก

## เกี่ยวกับ Repository

This repository is a student starting point for two courses. Each course has an independent package and Bun lockfile; shared development guidance is in [docs/index.md](docs/index.md). Weekly lessons and assignment instructions are provided separately by the instructor.

## Before starting

For Windows users, the course setup uses **WSL with Ubuntu or Debian**. Run the commands in this README in the WSL terminal. Install Git inside WSL before cloning. The setup script installs **Bun 1.4.2** and a supported **Node.js** version inside the same distro when needed.

Clone this repository, or the copy assigned by the instructor, into your WSL home directory:

```bash
cd ~
git clone https://github.com/thanathonSO/IP-MD-Work-Lab-GodJa.git
cd IP-MD-Work-Lab-GodJa
```

A private repository requires GitHub access. See [toolchain](docs/toolchain.md) for the pinned versions.

## Set up both courses

From the repository root in WSL, run:

```bash
bash scripts/setup-wsl.sh
```

The script installs missing system tools and the latest Node.js LTS if Node.js is missing or older than 22.17. It uses the course's pinned Bun version to install both packages from their lockfiles, then installs Chromium and its system libraries for Playwright. If a system package step needs administrator permissions, it will prompt for your WSL `sudo` password. Run the setup command as your regular WSL user.

If a different Bun version is already installed, setup uses a separate copy. To use that copy for the commands below in a later terminal, run:

```bash
export PATH="${XDG_DATA_HOME:-$HOME/.local/share}/course-setup/bun-1.4.2/bin:$PATH"
```

See [testing](docs/testing.md) for browser setup troubleshooting.

## Start Microservices

After setup, run from the repository root:

```sh
cd microservices
bun run db:migrate
bun run db:seed
bun run check
bun run dev
```

The API runs on `http://localhost:3000` by default and serves `GET /health` and `GET /api/v1/catalog/products`. The catalog route reads sample products from memory. SQLite migration and seed commands prepare `microservices/data/catalog.sqlite`. Stop the server with Ctrl+C.

## Start Web

Open another terminal at the repository root:

```sh
cd web
bun run check
bun run dev
```

Open the development URL printed by Vite. The page uses sample data; it does not connect to Microservices. `check` includes a production build and Chromium E2E tests. If browser libraries are missing, follow [testing](docs/testing.md) before retrying. Stop the server with Ctrl+C.

## Work with an AI agent

Open the repository root so the agent can read [AGENTS.md](AGENTS.md). Give it a concrete task and a course scope. For another agent or session, use [handoff](docs/handoff.md) and the short [agent prompts](docs/agent-prompts.md). Read the relevant [skill workflow](docs/ai-skills.md) for framework work.

Change only the assigned course package. Keep shared development documents and API handoffs in English. Follow [testing](docs/testing.md), and report checks that could not run.
