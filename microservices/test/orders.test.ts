import { describe, expect, test, beforeEach } from "bun:test";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { eq } from "drizzle-orm";
import * as schema from "../src/db/schema";
import { createOrder, cancelOrder } from "../src/orders";

describe("Orders Service", () => {
  let sqlite: Database;
  let db: ReturnType<typeof drizzle<typeof schema>>;

  beforeEach(() => {
    sqlite = new Database(":memory:");
    db = drizzle(sqlite, { schema });
  
    // สร้างตารางสำหรับ test
    sqlite.run(`
      CREATE TABLE products (
        id TEXT PRIMARY KEY,
        sku TEXT NOT NULL,
        name TEXT NOT NULL,
        price_cents INTEGER NOT NULL,
        created_at INTEGER NOT NULL
      );
      CREATE TABLE orders (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending',
        created_at INTEGER NOT NULL
      );
      CREATE TABLE order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
        product_id TEXT NOT NULL,
        product_name_snapshot TEXT NOT NULL,
        unit_price_cents INTEGER NOT NULL,
        quantity INTEGER NOT NULL
      );
    `);

    // ใส่ข้อมูลสินค้าจำลอง
    db.insert(schema.products)
      .values({ 
        id: "pen-01", 
        sku: "PEN-01", 
        name: "Blue Pen", 
        priceCents: 12900, 
        createdAt: new Date() })
      .run();
  });

  test("สร้างคำสั่งซื้อสำเร็จ (quantity = 1 และ 5)", () => {
    const res1 = createOrder(db, "buyer-a", { productId: "pen-01", quantity: 1 });
    expect(res1.status).toBe("created");

    const res5 = createOrder(db, "buyer-a", { productId: "pen-01", quantity: 5 });
    expect(res5.status).toBe("created");
  });

  test("ปฏิเสธ quantity ที่ไม่ถูกต้อง (0, 6, -1, 1.5)", () => {
    for (const qty of [0, 6, -1, 1.5]) {
      const res = createOrder(db, "buyer-a", { productId: "pen-01", quantity: qty });
      expect(res.status).toBe("invalid_input");
    }
    expect(db.select().from(schema.orders).all().length).toBe(0);
  });

  test("ปฏิเสธเมื่อไม่พบสินค้า และไม่เหลือ order ค้าง", () => {
    const res = createOrder(db, "buyer-a", { productId: "missing-01", quantity: 2 });
    expect(res.status).toBe("product_not_found");
    expect(db.select().from(schema.orders).all().length).toBe(0);
  });

  test("price snapshot คงเดิมเมื่อราคาสินค้าใน DB เปลี่ยน", () => {
    const res = createOrder(db, "buyer-a", { productId: "pen-01", quantity: 2 });
    expect(res.status).toBe("created");
    if (res.status !== "created") return;

    // เปลี่ยนราคาสินค้าเป็น 14,900
    db.update(schema.products)
      .set({ priceCents: 14900 })
      .where(eq(schema.products.id, "pen-01"))
      .run();

    // ตรวจว่าราคาใน order_items ยังเป็น 12,900
    const item = db
      .select()
      .from(schema.orderItems)
      .where(eq(schema.orderItems.orderId, res.orderId))
      .get();

    expect(item?.unitPriceCents).toBe(12900);
  });

  test("เจ้าของยกเลิก pending ได้ แต่ผู้อื่นยกเลิกไม่ได้", () => {
    const res = createOrder(db, "buyer-a", { productId: "pen-01", quantity: 1 });
    if (res.status !== "created") return;

    // buyer-b พยายามยกเลิก
    expect(cancelOrder(db, "buyer-b", res.orderId).status).toBe("order_not_found");

    // buyer-a ยกเลิกสำเร็จ
    expect(cancelOrder(db, "buyer-a", res.orderId).status).toBe("cancelled");

    // ยกเลิกซ้ำไม่ได้
    expect(cancelOrder(db, "buyer-a", res.orderId).status).toBe("invalid_transition");
  });

  test("ไม่สามารถยกเลิกสถานะ confirmed ได้", () => {
    const res = createOrder(db, "buyer-a", { productId: "pen-01", quantity: 1 });
    if (res.status !== "created") return;

    db.update(schema.orders)
      .set({ status: "confirmed" })
      .where(eq(schema.orders.id, res.orderId))
      .run();

    expect(cancelOrder(db, "buyer-a", res.orderId).status).toBe("invalid_transition");
  });
});