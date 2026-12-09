# Act 3 Evidence: Week 7 Auth Demo

ชื่อเล่น ตังค์ เลขที่ 5

> **สภาพแวดล้อม:** รันจาก `microservices/` ด้วย **Bun 1.4.2** (ผ่าน `bunx bun@1.4.2`; Bun ตัวหลักของเครื่องเป็น 1.4.3)
> **หมายเหตุ Red/Green:** เทสต์เขียนหลัง `auth.ts` จึงผ่านตั้งแต่รันครั้งแรก ไม่มีขั้น Red

## สารบัญ

- [สรุปผล](#summary)
- [1. ผลเทสต์](#tests)
- [2. curl ผ่านแอปหลัก](#curl)
   - [2.1 /products ไม่มี Cookie → 401](#c1)
   - [2.2 /products buyer → 200](#c2)
   - [2.3 /admin/audit buyer → 403](#c3)
   - [2.4 /admin/audit admin → 200](#c4)
   - [2.5 /products session ที่ไม่รู้จัก → 401](#c5)
   - [2.6 /health ยังทำงาน (route เดิม)](#c6)

---

<a id="summary"></a>

## สรุปผล

| รายการ | ผล |
|---|---|
| `bun test test/auth.test.ts` | ✅ 4 pass, 0 fail, 10 expect |
| `bun run check` (lint + tsc + test) | ✅ 43 pass, 0 fail, 104 expect, exit 0 |
| curl ผ่านแอปหลัก 5 เคสตามตาราง | ✅ ตรง Contract ทุกแถว |
| `/health` | ✅ ยังใช้ได้ |

<a id="tests"></a>

## 1. ผลเทสต์

### ตรวจเวอร์ชัน

```bash
$ bun --version
1.4.2
```

### เทสต์ auth

```bash
$ bun test test/auth.test.ts
bun test v1.4.2 (744846f84)

 4 pass
 0 fail
 10 expect() calls
Ran 4 tests across 1 file. [52.00ms]
```

### ตรวจรวม

```bash
$ bun run check
$ bun run lint && bun run typecheck && bun run test
$ eslint .
$ tsc --noEmit
$ bun test
bun test v1.4.2 (744846f84)

 43 pass
 0 fail
 104 expect() calls
Ran 43 tests across 6 files. [85.00ms]
```

<a id="curl"></a>

## 2. curl ผ่านแอปหลัก

เปิด server ด้วย `PORT=3107 bun src/index.ts` (ไม่ใช้ `bun run dev` เพื่อเลี่ยงโหมด watch) และปิดหลังรันเสร็จ

| # | Endpoint | Cookie | คาดหวัง | ได้จริง |
|---|---|---|---|---|
| [1](#c1) | `/products` | ไม่มี | 401 | ✅ 401 |
| [2](#c2) | `/products` | buyer | 200 | ✅ 200 |
| [3](#c3) | `/admin/audit` | buyer | 403 | ✅ 403 |
| [4](#c4) | `/admin/audit` | admin | 200 | ✅ 200 |
| [5](#c5) | `/products` | `unknown` | 401 | ✅ 401 |

<a id="c1"></a>

### 2.1 `/products` ไม่มี Cookie → 401

```bash
curl -i http://localhost:3107/api/v1/week7/demo/products
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 17:46:34 GMT
Content-Length: 36
```

```json
{"error":{"code":"UNAUTHENTICATED"}}
```

<a id="c2"></a>

### 2.2 `/products` buyer → 200

```bash
curl -i -H "Cookie: demo_session=week7-test-buyer" \
  http://localhost:3107/api/v1/week7/demo/products
```

```http
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 17:46:34 GMT
Content-Length: 120
```

```json
{"data":[{"id":"p-01","code":"PENCIL","name":"ดินสอ"},{"id":"p-02","code":"ERASER","name":"ยางลบ"}]}
```

<a id="c3"></a>

### 2.3 `/admin/audit` buyer → 403

```bash
curl -i -H "Cookie: demo_session=week7-test-buyer" \
  http://localhost:3107/api/v1/week7/demo/admin/audit
```

```http
HTTP/1.1 403 Forbidden
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 17:46:34 GMT
Content-Length: 30
```

```json
{"error":{"code":"FORBIDDEN"}}
```

<a id="c4"></a>

### 2.4 `/admin/audit` admin → 200

```bash
curl -i -H "Cookie: demo_session=week7-test-admin" \
  http://localhost:3107/api/v1/week7/demo/admin/audit
```

```http
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 17:46:34 GMT
Content-Length: 25
```

```json
{"data":{"allowed":true}}
```

<a id="c5"></a>

### 2.5 `/products` session ที่ไม่รู้จัก → 401

```bash
curl -i -H "Cookie: demo_session=unknown" \
  http://localhost:3107/api/v1/week7/demo/products
```

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 17:46:34 GMT
Content-Length: 36
```

```json
{"error":{"code":"UNAUTHENTICATED"}}
```

<a id="c6"></a>

### 2.6 `/health` ยังทำงาน (route เดิม)

```bash
curl -i http://localhost:3107/health
```

```http
HTTP/1.1 200 OK
Content-Type: application/json;charset=utf-8
Date: Wed, 09 Dec 2026 17:46:35 GMT
Content-Length: 15
```

```json
{"status":"ok"}
```
