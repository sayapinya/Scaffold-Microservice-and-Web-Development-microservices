import { eq, and } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import * as schema from "./db/schema";
import { orders, orderItems, products } from "./db/schema";

type AppDb = BunSQLiteDatabase<typeof schema>;

export type CreateOrderInput = {
  productId: string;
  quantity: number;
};

export type CreateOrderResult =
  | { status: "created"; orderId: string }
  | { status: "invalid_input" }
  | { status: "product_not_found" };

export type CancelOrderResult =
  | { status: "cancelled" }
  | { status: "order_not_found" }
  | { status: "invalid_transition" };

// ปรับ type ของ db ให้ตรงกับ client ในโปรเจกต์ของคุณ (เช่น BetterSQLite3Database / BunSQLiteDatabase)
export function createOrder(
  db: AppDb,
  actorId: string,
  input: CreateOrderInput
): CreateOrderResult {
  // 1. ตรวจ quantity ต้องเป็นจำนวนเต็ม 1–5
  if (
    !Number.isInteger(input.quantity) ||
    input.quantity < 1 ||
    input.quantity > 5
  ) {
    return { status: "invalid_input" };
  }

  // 2. ทำทั้งหมดใน transaction เดียว (สำเร็จพร้อมกัน หรือ rollback พร้อมกัน)
  return db.transaction((tx: AppDb) => {
    const product = tx
      .select()
      .from(products)
      .where(eq(products.id, input.productId))
      .get();

    if (!product) {
      return { status: "product_not_found" };
    }

    const orderId = crypto.randomUUID();

    tx.insert(orders)
      .values({
        id: orderId,
        ownerId: actorId, // ใช้ actorId จากระบบ auth เท่านั้น
        status: "pending",
      })
      .run();

    tx.insert(orderItems)
      .values({
        orderId,
        productId: product.id,
        productNameSnapshot: product.name, // snapshot ชื่อ ณ เวลาสั่ง
        unitPriceCents: product.priceCents, // snapshot ราคาจาก DB เท่านั้น
        quantity: input.quantity,
      })
      .run();

    return { status: "created", orderId };
  });
}

export function cancelOrder(
  db: AppDb,
  actorId: string,
  orderId: string
): CancelOrderResult {
  const order = db
    .select()
    .from(orders)
    .where(and(eq(orders.id, orderId), eq(orders.ownerId, actorId)))
    .get();

  // ถ้าไม่เจอ หรือไม่ใช่เจ้าของ (ownerId ไม่ตรงกับ actorId)
  if (!order) {
    return { status: "order_not_found" };
  }

  // ยกเลิกได้เฉพาะสถานะ pending เท่านั้น
  if (order.status !== "pending") {
    return { status: "invalid_transition" };
  }

  db.update(orders)
    .set({ status: "cancelled" })
    .where(eq(orders.id, orderId))
    .run();

  return { status: "cancelled" };
}