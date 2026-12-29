import { afterEach, beforeEach, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../src/db/schema";
import { createOrder, cancelOrder } from "../src/orders";

let sqlite: Database;

beforeEach(() => {
    sqlite = new Database(":memory:");
    sqlite.run("PRAGMA foreign_keys = ON;");
    migrate(drizzle(sqlite, { schema }), {
        migrationsFolder: "./drizzle",
    });
});

afterEach(() => sqlite.close());

test("สร้างคำสั่งซื้อสำเร็จ", () => {
    const db = drizzle(sqlite, { schema });

    db.insert(schema.products).values({
        id: "pen-01",
        sku: "PEN-001",
        name: "ปากกา",
        priceCents: 12900,
        createdAt: new Date(),
    }).run();

    const result = createOrder(db, "user-01", {
        productId: "pen-01",
        quantity: 2,
    });

    expect(result.status).toBe("created");

    const order = db.select().from(schema.orders).all();
    const items = db.select().from(schema.orderItems).all();

    expect(order.length).toBe(1);
    expect(items.length).toBe(1);
    expect(order[0]?.status).toBe("pending");
    expect(items[0]?.quantity).toBe(2);
    expect(items[0]?.unitPriceCents).toBe(12900);
})

test("ไม่พบสินค้าและ Rollback คำสั่งซื้อ", () => {
    const db = drizzle(sqlite, { schema });

    const result = createOrder(db, "user-01", {
        productId: "unknown-product",
        quantity: 2,
    });

    expect(result.status).toBe("product_not_found");

    const orders = db.select().from(schema.orders).all();
    const items = db.select().from(schema.orderItems).all();

    expect(orders.length).toBe(0);
    expect(items.length).toBe(0);
})

test("ราคา Snapshot ไม่เปลี่ยนตามราคาสินค้า", () => {
    const db = drizzle(sqlite, { schema });

    db.insert(schema.products).values({
        id: "pen-01",
        sku: "PEN-001",
        name: "ปากกา",
        priceCents: 12900,
        createdAt: new Date(),
    }).run();

    const result = createOrder(db, "user-01", {
        productId: "pen-01",
        quantity: 2,
    });

    expect(result.status).toBe("created");

    db.update(schema.products)
        .set({ priceCents: 14900 })
        .run();

    const products  = db.select().from(schema.products).all();
    const items = db.select().from(schema.orderItems).all();

    expect(products[0]?.priceCents).toBe(14900);
    expect(items[0]?.unitPriceCents).toBe(12900);
    expect(items[0]?.productNameSnapshot).toBe("ปากกา");
})

test("เจ้าของสามารถยกเลิก Order ที่เป็น pending ได้", () => {
    const db = drizzle(sqlite, { schema });

    db.insert(schema.orders).values({
        id: "order-001",
        ownerId: "user-01",
        status: "pending",
        createdAt: new Date(),
    }).run();

    const result = cancelOrder(db, "user-01", "order-001");

    expect(result.status).toBe("cancelled");

    const orders = db.select().from(schema.orders).all();

    expect(orders[0]?.status).toBe("cancelled");
});

test("ผู้ใช้อื่นไม่สามารถยกเลิก Order ได้", () => {
    const db = drizzle(sqlite, { schema });

    db.insert(schema.orders).values({
        id: "order-001",
        ownerId: "user-01",
        status: "pending",
        createdAt: new Date(),
    }).run();

    const result = cancelOrder(db, "user-02", "order-001");

    expect(result.status).toBe("order_not_found");

    const orders = db.select().from(schema.orders).all();

    expect(orders[0]?.status).toBe("pending");
});

for (const status of ["confirmed", "cancelled"] as const) {
    test(`ไม่สามารถยกเลิก Order ที่เป็น ${status} ได้`, () => {
        const db = drizzle(sqlite, { schema });

        db.insert(schema.orders).values({
            id: "order-001",
            ownerId: "user-01",
            status: status,
            createdAt: new Date(),
        }).run();

        const result = cancelOrder(db, "user-01", "order-001");

        expect(result.status).toBe("invalid_transition");

        const orders = db.select().from(schema.orders).all();

        expect(orders[0]?.status).toBe(status);
    });
}

test("Rollback เมื่อบันทึก Order Item ล้มเหลว", () => {
    const db = drizzle(sqlite, { schema });

    db.insert(schema.products).values({
        id: "pen-01",
        sku: "PEN-001",
        name: "ปากกา",
        priceCents: 12900,
        createdAt: new Date(),
    }).run();

    sqlite.run(`
        CREATE TRIGGER fail_order_item
        BEFORE INSERT ON order_items
        BEGIN
            SELECT RAISE(ABORT, 'Forced insert failure');
        END;
    `);

    expect(() => createOrder(db, "user-01", {
        productId: "pen-01",
        quantity: 2,
    })).toThrow();

    const orders = db.select().from(schema.orders).all();
    const items = db.select().from(schema.orderItems).all();

    expect(orders.length).toBe(0);
    expect(items.length).toBe(0);
});

for (const quantity of [-1, 0, 6, 1.5]) {
    test(`ปฏิเสธจำนวนสินค้า ${quantity}`, () => {
        const db = drizzle(sqlite, { schema });

        const result = createOrder(db, "user-01", {
            productId: "pen-01",
            quantity: quantity,
        });

        expect(result.status).toBe("invalid_input");

        const orders = db.select().from(schema.orders).all();
        const items = db.select().from(schema.orderItems).all();

        expect(orders.length).toBe(0);
        expect(items.length).toBe(0);
    });
}

for (const quantity of [1, 5]) {
    test(`อนุญาตให้สั่งซื้อจำนวน ${quantity}`, () => {
        const db = drizzle(sqlite, { schema });

        db.insert(schema.products).values({
            id: "pen-01",
            sku: "PEN-001",
            name: "ปากกา",
            priceCents: 12900,
            createdAt: new Date(),
        }).run();

        const result = createOrder(db, "user-01", {
            productId: "pen-01",
            quantity: quantity,
        });

        expect(result.status).toBe("created");

        const orders = db.select().from(schema.orders).all();
        const items = db.select().from(schema.orderItems).all();

        expect(orders.length).toBe(1);
        expect(items.length).toBe(1);
        expect(items[0]?.quantity).toBe(quantity);
    });
}