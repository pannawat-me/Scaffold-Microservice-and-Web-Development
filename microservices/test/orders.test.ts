import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { Database } from "bun:sqlite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "../src/db/schema";
import {
  cancelOrder,
  createOrder,
  getOrder,
  OrderError,
  type CreateOrderInput,
  type OrdersDb,
} from "../src/orders";

let sqlite: Database;
let db: OrdersDb;

function expectOrderError(fn: () => unknown, code: OrderError["code"]): OrderError {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(OrderError);
    if (error instanceof OrderError) {
      expect(error.code).toBe(code);
      return error;
    }
  }
  throw new Error(`Expected OrderError with code ${code}`);
}

beforeEach(() => {
  sqlite = new Database(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  db = drizzle(sqlite, { schema });
  migrate(db, { migrationsFolder: "./drizzle" });

  db.insert(schema.products)
    .values({
      id: "pen-01",
      sku: "PEN-01",
      name: "ปากกาลูกลื่น",
      priceCents: 12900,
      createdAt: new Date("2026-01-01T00:00:00.000Z"),
    })
    .run();
});

afterEach(() => {
  sqlite.close();
});

describe("week8 order rules", () => {
  test("Case 1: สั่งซื้อสำเร็จ สร้างคำสั่งซื้อสถานะ pending และเก็บ snapshot ราคาจาก DB", () => {
    const created = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 2,
    });

    expect(created.ownerId).toBe("buyer-01");
    expect(created.status).toBe("pending");
    expect(created.totalCents).toBe(25800);
    expect(created.items).toHaveLength(1);
    expect(created.items[0]).toMatchObject({
      orderId: created.id,
      productId: "pen-01",
      productNameSnapshot: "ปากกาลูกลื่น",
      unitPriceCents: 12900,
      quantity: 2,
    });

    const storedOrders = db.select().from(schema.orders).all();
    const storedItems = db.select().from(schema.orderItems).all();
    expect(storedOrders).toHaveLength(1);
    expect(storedItems).toHaveLength(1);
    expect(storedOrders[0]?.status).toBe("pending");
    expect(storedOrders[0]?.ownerId).toBe("buyer-01");
    expect(storedItems[0]?.unitPriceCents).toBe(12900);
  });

  test("Case 2: ยอมรับขอบเขตล่าง quantity = 1", () => {
    const created = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 1,
    });

    expect(created.items[0]?.quantity).toBe(1);
    expect(created.totalCents).toBe(12900);
  });

  test("Case 3: ยอมรับขอบเขตบน quantity = 5", () => {
    const created = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 5,
    });

    expect(created.items[0]?.quantity).toBe(5);
    expect(created.totalCents).toBe(64500);
  });

  test("Case 4: ปฏิเสธ quantity ที่เป็น 0, 6, -1, 1.5 และไม่บันทึกข้อมูล", () => {
    for (const badQuantity of [0, 6, -1, 1.5, Number.NaN]) {
      expectOrderError(
        () => createOrder(db, "buyer-01", { productId: "pen-01", quantity: badQuantity }),
        "INVALID_QUANTITY",
      );
    }

    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });

  test("Case 5: ไม่พบสินค้าในฐานข้อมูล ต้องปฏิเสธและ rollback คำสั่งซื้อไม่ให้ค้าง", () => {
    expectOrderError(
      () => createOrder(db, "buyer-01", { productId: "unknown-99", quantity: 2 }),
      "PRODUCT_NOT_FOUND",
    );

    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });

  test("Case 6: ไม่รับ ownerId, ราคา หรือชื่อสินค้าที่ปลอมมากับ input", () => {
    const untrustedPayload = {
      productId: "pen-01",
      quantity: 2,
      ownerId: "attacker-99",
      price: 1,
      priceCents: 1,
      unitPriceCents: 1,
      productName: "สินค้าปลอม",
      productNameSnapshot: "สินค้าปลอม",
      status: "confirmed",
    } as unknown as CreateOrderInput;

    const created = createOrder(db, "buyer-01", untrustedPayload);

    expect(created.ownerId).toBe("buyer-01");
    expect(created.status).toBe("pending");
    expect(created.items[0]?.productNameSnapshot).toBe("ปากกาลูกลื่น");
    expect(created.items[0]?.unitPriceCents).toBe(12900);
    expect(created.totalCents).toBe(25800);
  });

  test("Case 7: เมื่อร้านเปลี่ยนชื่อหรือราคาสินค้าใน DB คำสั่งซื้อเดิมยังเก็บ snapshot ตอนสั่ง", () => {
    const created = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 2,
    });

    db.update(schema.products)
      .set({
        name: "ปากกาเจลรุ่นใหม่",
        priceCents: 14900,
      })
      .where(eq(schema.products.id, "pen-01"))
      .run();

    const loaded = getOrder(db, "buyer-01", created.id);
    expect(loaded.items[0]?.productNameSnapshot).toBe("ปากกาลูกลื่น");
    expect(loaded.items[0]?.unitPriceCents).toBe(12900);
    expect(loaded.totalCents).toBe(25800);
  });

  test("Case 8: หากบันทึกรายการสินค้าล้มเหลว ต้อง rollback ทั้งคำสั่งซื้อ", () => {
    sqlite.exec(`
      CREATE TRIGGER fail_order_item_insert
      BEFORE INSERT ON order_items
      BEGIN
        SELECT RAISE(ABORT, 'simulated item insert failure');
      END;
    `);

    expect(() =>
      createOrder(db, "buyer-01", { productId: "pen-01", quantity: 2 }),
    ).toThrow(/simulated item insert failure/);

    expect(db.select().from(schema.orders).all()).toHaveLength(0);
    expect(db.select().from(schema.orderItems).all()).toHaveLength(0);
  });

  test("Case 9: เจ้าของยกเลิกคำสั่งซื้อสถานะ pending สำเร็จเป็น cancelled", () => {
    const created = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 2,
    });

    const cancelled = cancelOrder(db, "buyer-01", created.id);
    expect(cancelled.status).toBe("cancelled");

    const loaded = getOrder(db, "buyer-01", created.id);
    expect(loaded.status).toBe("cancelled");
  });

  test("Case 10: เจ้าของยกเลิกคำสั่งซื้อสถานะ confirmed หรือ cancelled ไม่ได้", () => {
    const confirmedOrder = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 1,
    });
    db.update(schema.orders)
      .set({ status: "confirmed" })
      .where(eq(schema.orders.id, confirmedOrder.id))
      .run();

    expectOrderError(
      () => cancelOrder(db, "buyer-01", confirmedOrder.id),
      "INVALID_STATE_TRANSITION",
    );
    expect(getOrder(db, "buyer-01", confirmedOrder.id).status).toBe("confirmed");

    const cancelledOrder = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 1,
    });
    cancelOrder(db, "buyer-01", cancelledOrder.id);

    expectOrderError(
      () => cancelOrder(db, "buyer-01", cancelledOrder.id),
      "INVALID_STATE_TRANSITION",
    );
    expect(getOrder(db, "buyer-01", cancelledOrder.id).status).toBe("cancelled");
  });

  test("Case 11: actor คนอื่นอ่านหรือยกเลิกคำสั่งซื้อของผู้อื่นไม่ได้และสถานะไม่เปลี่ยน", () => {
    const created = createOrder(db, "buyer-01", {
      productId: "pen-01",
      quantity: 2,
    });

    expectOrderError(() => getOrder(db, "buyer-02", created.id), "FORBIDDEN");
    expectOrderError(() => cancelOrder(db, "buyer-02", created.id), "FORBIDDEN");

    const ownerView = getOrder(db, "buyer-01", created.id);
    expect(ownerView.status).toBe("pending");
  });

  test("ปฏิเสธเมื่อไม่พบ order หรือ input/actorId ไม่ถูกต้อง", () => {
    expectOrderError(() => getOrder(db, "buyer-01", "missing-order"), "ORDER_NOT_FOUND");
    expectOrderError(() => cancelOrder(db, "buyer-01", "missing-order"), "ORDER_NOT_FOUND");
    expectOrderError(
      () => createOrder(db, "   ", { productId: "pen-01", quantity: 1 }),
      "INVALID_INPUT",
    );
    expectOrderError(
      () => createOrder(db, "buyer-01", { productId: "   ", quantity: 1 }),
      "INVALID_INPUT",
    );
  });
});
