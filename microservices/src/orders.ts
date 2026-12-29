import { and, eq } from "drizzle-orm";
import type { BunSQLiteDatabase } from "drizzle-orm/bun-sqlite";
import * as schema from "./db/schema";

const MIN_ORDER_QUANTITY = 1;
const MAX_ORDER_QUANTITY = 5;

export type OrdersDb = BunSQLiteDatabase<typeof schema>;

export type OrderStatus = "pending" | "confirmed" | "cancelled";

export type OrderErrorCode =
    | "INVALID_INPUT"
    | "INVALID_QUANTITY"
    | "PRODUCT_NOT_FOUND"
    | "ORDER_NOT_FOUND"
    | "FORBIDDEN"
    | "INVALID_STATE_TRANSITION";

/** Domain error raised for invalid order inputs, authorization failures, or invalid state transitions. */
export class OrderError extends Error {
    readonly code: OrderErrorCode;

    constructor(code: OrderErrorCode, message: string) {
        super(message);
        this.name = "OrderError";
        this.code = code;
    }
}

export type CreateOrderInput = {
    productId: string;
    quantity: number;
};

export type OrderItemSummary = {
    id: string;
    orderId: string;
    productId: string;
    productNameSnapshot: string;
    unitPriceCents: number;
    quantity: number;
};

export type OrderSummary = {
    id: string;
    ownerId: string;
    status: OrderStatus;
    createdAt: Date;
    items: OrderItemSummary[];
    totalCents: number;
};

function requireNonEmptyString(value: unknown, fieldName: string): string {
    if (typeof value !== "string" || value.trim().length === 0) {
        throw new OrderError("INVALID_INPUT", `${fieldName} must be a non-empty string`);
    }
    return value.trim();
}

function validateQuantity(quantity: unknown): number {
    if (
        typeof quantity !== "number" ||
        !Number.isInteger(quantity) ||
        quantity < MIN_ORDER_QUANTITY ||
        quantity > MAX_ORDER_QUANTITY
    ) {
        throw new OrderError(
            "INVALID_QUANTITY",
            `quantity must be an integer between ${MIN_ORDER_QUANTITY} and ${MAX_ORDER_QUANTITY}`,
        );
    }
    return quantity;
}

function buildOrderSummary(
    order: typeof schema.orders.$inferSelect,
    items: OrderItemSummary[],
): OrderSummary {
    let totalCents = 0;
    for (const item of items) {
        totalCents += item.unitPriceCents * item.quantity;
    }

    return {
        id: order.id,
        ownerId: order.ownerId,
        status: order.status,
        createdAt: order.createdAt,
        items,
        totalCents,
    };
}

/**
 * Create a pending order for the authenticated actor and snapshot the product name and price
 * inside a single database transaction.
 */
export function createOrder(
    db: OrdersDb,
    actorId: string,
    input: CreateOrderInput,
): OrderSummary {
    const ownerId = requireNonEmptyString(actorId, "actorId");
    if (!input || typeof input !== "object") {
        throw new OrderError("INVALID_INPUT", "input must be an object");
    }

    // Only read productId and quantity; never trust client-supplied ownerId, price, or product name.
    const productId = requireNonEmptyString(input.productId, "productId");
    const quantity = validateQuantity(input.quantity);

    return db.transaction((tx) => {
        const orderId = crypto.randomUUID();
        const createdAt = new Date();

        const [createdOrder] = tx
            .insert(schema.orders)
            .values({
                id: orderId,
                ownerId,
                status: "pending",
                createdAt,
            })
            .returning()
            .all();

        if (!createdOrder) {
            throw new Error("Failed to insert order");
        }

        const product = tx
            .select({
                id: schema.products.id,
                name: schema.products.name,
                priceCents: schema.products.priceCents,
            })
            .from(schema.products)
            .where(eq(schema.products.id, productId))
            .get();

        if (!product) {
            throw new OrderError("PRODUCT_NOT_FOUND", `Product not found: ${productId}`);
        }

        const [createdItem] = tx
            .insert(schema.orderItems)
            .values({
                id: crypto.randomUUID(),
                orderId: createdOrder.id,
                productId: product.id,
                productNameSnapshot: product.name,
                unitPriceCents: product.priceCents,
                quantity,
            })
            .returning()
            .all();

        if (!createdItem) {
            throw new Error("Failed to insert order item");
        }

        return buildOrderSummary(createdOrder, [createdItem]);
    });
}

/** Read an order and its snapshot items after verifying ownership by the authenticated actor. */
export function getOrder(
    db: OrdersDb,
    actorId: string,
    orderId: string,
): OrderSummary {
    const ownerId = requireNonEmptyString(actorId, "actorId");
    const targetOrderId = requireNonEmptyString(orderId, "orderId");

    const order = db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.id, targetOrderId))
        .get();

    if (!order) {
        throw new OrderError("ORDER_NOT_FOUND", `Order not found: ${targetOrderId}`);
    }

    if (order.ownerId !== ownerId) {
        throw new OrderError("FORBIDDEN", "Actor is not the owner of this order");
    }

    const items = db
        .select()
        .from(schema.orderItems)
        .where(eq(schema.orderItems.orderId, order.id))
        .all();

    return buildOrderSummary(order, items);
}

/** Cancel a pending order owned by the authenticated actor; rejects other actors and non-pending statuses. */
export function cancelOrder(
    db: OrdersDb,
    actorId: string,
    orderId: string,
): OrderSummary {
    const ownerId = requireNonEmptyString(actorId, "actorId");
    const targetOrderId = requireNonEmptyString(orderId, "orderId");

    return db.transaction((tx) => {
        const existing = tx
            .select()
            .from(schema.orders)
            .where(eq(schema.orders.id, targetOrderId))
            .get();

        if (!existing) {
            throw new OrderError("ORDER_NOT_FOUND", `Order not found: ${targetOrderId}`);
        }

        if (existing.ownerId !== ownerId) {
            throw new OrderError("FORBIDDEN", "Actor is not the owner of this order");
        }

        if (existing.status !== "pending") {
            throw new OrderError(
                "INVALID_STATE_TRANSITION",
                `Cannot cancel order in status: ${existing.status}`,
            );
        }

        const updated = tx
            .update(schema.orders)
            .set({ status: "cancelled" })
            .where(
                and(
                    eq(schema.orders.id, existing.id),
                    eq(schema.orders.ownerId, ownerId),
                    eq(schema.orders.status, "pending"),
                ),
            )
            .returning()
            .get();

        if (!updated) {
            throw new OrderError(
                "INVALID_STATE_TRANSITION",
                "Order is no longer in pending status",
            );
        }

        const items = tx
            .select()
            .from(schema.orderItems)
            .where(eq(schema.orderItems.orderId, updated.id))
            .all();

        return buildOrderSummary(updated, items);
    });
}
