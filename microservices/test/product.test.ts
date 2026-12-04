import { afterAll, beforeAll, beforeEach, describe, expect, it } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import { createApp } from "../src/app";
import * as schema from "../src/db/schema";
import { listResources } from "../src/resources";

const BASE = "/api/v1/products";
const sqlite = new Database(":memory:");
const database = drizzle(sqlite, { schema });
const app = createApp(database);

type Product = {
  id: string;
  code: string;
  name: string;
  isAvailable: boolean;
  createdAt: string;
};

type DataResponse<T> = { data: T };

type ErrorResponse = {
  error: {
    code: string;
    message: string;
  };
};

function call(method: string, path: string, body?: unknown) {
  return app.handle(
    new Request(`http://localhost${path}`, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  );
}

async function createProduct(code: string, name: string): Promise<Product> {
  const res = await call("POST", BASE, { code, name });
  expect(res.status).toBe(201);
  const { data } = (await res.json()) as DataResponse<Product>;
  return data;
}

describe("products CRUD", () => {
  beforeAll(() => {
    migrate(database, { migrationsFolder: "./drizzle" });
  });

  afterAll(() => sqlite.close());

  beforeEach(() => {
    sqlite.run("DELETE FROM resources");
  });

  it("GET รายการว่าง: 200 และ data เป็น []", async () => {
    const res = await call("GET", BASE);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: [] });
  });

  it("POST สำเร็จ: 201, trim, isAvailable = true, มี id/createdAt แบบ ISO", async () => {
    const product = await createProduct("  DR-001  ", "  โกโก้  ");
    expect(product.code).toBe("DR-001");
    expect(product.name).toBe("โกโก้");
    expect(product.isAvailable).toBe(true);
    expect(typeof product.id).toBe("string");
    expect(new Date(product.createdAt).toISOString()).toBe(product.createdAt);
    expect("isActive" in product).toBe(false);
  });

  it("GET รายการเรียงตาม code จากน้อยไปมาก", async () => {
    await createProduct("DR-002", "ชาเขียว");
    await createProduct("DR-001", "โกโก้");
    const res = await call("GET", BASE);
    expect(res.status).toBe(200);
    const { data } = (await res.json()) as DataResponse<Product[]>;
    expect(data.map((product) => product.code)).toEqual(["DR-001", "DR-002"]);
  });

  it("GET ตาม id สำเร็จ", async () => {
    const created = await createProduct("DR-001", "โกโก้");
    const res = await call("GET", `${BASE}/${created.id}`);
    expect(res.status).toBe(200);
    expect(((await res.json()) as DataResponse<Product>).data).toEqual(created);
  });

  it("GET ตาม id ที่ไม่มี: 404 NOT_FOUND", async () => {
    const res = await call("GET", `${BASE}/does-not-exist`);
    expect(res.status).toBe(404);
    expect(((await res.json()) as ErrorResponse).error.code).toBe("NOT_FOUND");
  });

  it("POST code ซ้ำ: 409 CODE_ALREADY_EXISTS และไม่เพิ่มรายการ (รวมซ้ำหลัง trim)", async () => {
    await createProduct("DR-001", "โกโก้");
    for (const code of ["DR-001", "  DR-001  "]) {
      const res = await call("POST", BASE, { code, name: "อย่างอื่น" });
      expect(res.status).toBe(409);
      expect(((await res.json()) as ErrorResponse).error.code).toBe("CODE_ALREADY_EXISTS");
    }
    expect(listResources(database)).toHaveLength(1);
  });

  it.each([
    ["code ว่าง", { code: "", name: "x" }],
    ["code มีแต่ช่องว่าง", { code: "   ", name: "x" }],
    ["name ว่าง", { code: "DR-001", name: "" }],
    ["name มีแต่ช่องว่าง", { code: "DR-001", name: "   " }],
    ["ขาด field", { code: "DR-001" }],
  ])("POST ข้อมูลไม่ถูกต้อง (%s): 422 และไม่เพิ่มรายการ", async (_label, body) => {
    const res = await call("POST", BASE, body);
    expect(res.status).toBe(422);
    expect(((await res.json()) as ErrorResponse).error.code).toBe("VALIDATION_ERROR");
    expect(listResources(database)).toHaveLength(0);
  });

  it("PUT สำเร็จ: 200 พร้อมข้อมูลหลังแก้ไข, createdAt ไม่เปลี่ยน", async () => {
    const created = await createProduct("DR-001", "โกโก้");
    const res = await call("PUT", `${BASE}/${created.id}`, {
      code: " DR-001 ",
      name: " โกโก้ปั่น ",
      isAvailable: false,
    });
    expect(res.status).toBe(200);
    const { data } = (await res.json()) as DataResponse<Product>;
    expect(data).toEqual({
      id: created.id,
      code: "DR-001",
      name: "โกโก้ปั่น",
      isAvailable: false,
      createdAt: created.createdAt,
    });
  });

  it("PUT โดยคง code เดิมของตัวเองได้ (ไม่ถือว่าซ้ำ)", async () => {
    const created = await createProduct("DR-001", "โกโก้");
    const res = await call("PUT", `${BASE}/${created.id}`, {
      code: "DR-001",
      name: "เปลี่ยนชื่อ",
      isAvailable: true,
    });
    expect(res.status).toBe(200);
  });

  it("PUT id ที่ไม่มี: 404 NOT_FOUND", async () => {
    const res = await call("PUT", `${BASE}/does-not-exist`, {
      code: "DR-001",
      name: "x",
      isAvailable: true,
    });
    expect(res.status).toBe(404);
    expect(((await res.json()) as ErrorResponse).error.code).toBe("NOT_FOUND");
  });

  it("PUT เป็น code ที่ซ้ำกับสินค้าอื่น: 409 และข้อมูลเดิมไม่เปลี่ยน", async () => {
    await createProduct("DR-001", "โกโก้");
    const second = await createProduct("DR-002", "ชาเขียว");
    const res = await call("PUT", `${BASE}/${second.id}`, {
      code: "DR-001",
      name: "ชาเขียว",
      isAvailable: true,
    });
    expect(res.status).toBe(409);
    expect(((await res.json()) as ErrorResponse).error.code).toBe("CODE_ALREADY_EXISTS");
    const after = await call("GET", `${BASE}/${second.id}`);
    expect(after.status).toBe(200);
    const { data } = (await after.json()) as DataResponse<Product>;
    expect(data.code).toBe("DR-002");
  });

  it.each([
    ["code มีแต่ช่องว่าง", { code: "   ", name: "x", isAvailable: true }],
    ["name มีแต่ช่องว่าง", { code: "DR-001", name: "   ", isAvailable: true }],
    ["isAvailable ผิดชนิด", { code: "DR-001", name: "x", isAvailable: "yes" }],
  ])("PUT ข้อมูลไม่ถูกต้อง (%s): 422", async (_label, body) => {
    const created = await createProduct("DR-001", "โกโก้");
    const res = await call("PUT", `${BASE}/${created.id}`, body);
    expect(res.status).toBe(422);
    expect(((await res.json()) as ErrorResponse).error.code).toBe("VALIDATION_ERROR");
  });

  it("DELETE สำเร็จ: 200 { id, deleted: true } แล้ว GET ซ้ำได้ 404", async () => {
    const created = await createProduct("DR-001", "โกโก้");
    const res = await call("DELETE", `${BASE}/${created.id}`);
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ data: { id: created.id, deleted: true } });
    expect((await call("GET", `${BASE}/${created.id}`)).status).toBe(404);
  });

  it("DELETE id ที่ไม่มี: 404 NOT_FOUND", async () => {
    const res = await call("DELETE", `${BASE}/does-not-exist`);
    expect(res.status).toBe(404);
    expect(((await res.json()) as ErrorResponse).error.code).toBe("NOT_FOUND");
  });
});
