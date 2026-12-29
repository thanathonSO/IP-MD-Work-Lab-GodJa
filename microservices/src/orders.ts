import { eq, and } from "drizzle-orm";
import type { db } from "./db/client";
import { orders, orderItems, products } from "./db/schema";

type CreateOrderInput = {
  productId: string;
  quantity: number;
};

class ProductNotFoundError extends Error {
  constructor() {
    super("Product not found");
  }
}

export function createOrder(
  database: typeof db,
  actorId: string,
  input: CreateOrderInput,
) {
  if (
    !Number.isInteger(input.quantity) ||
    input.quantity < 1 ||
    input.quantity > 5
  ) {
    return { status: "invalid_input" } as const;
  }

  if (
    typeof input.productId !== "string" ||
    input.productId.trim() === ""
  ) {
    return { status: "invalid_input" } as const;
  }

  try {
    return database.transaction((tx) => {
      const order = tx.insert(orders).values({
        id: crypto.randomUUID(),
        ownerId: actorId,
        status: "pending",
        createdAt: new Date(),
      }).returning().get();

      const product = tx.select()
        .from(products)
        .where(eq(products.id, input.productId))
        .get();

      if (!product) {
        throw new ProductNotFoundError();
      }

      const item = tx.insert(orderItems).values({
        id: crypto.randomUUID(),
        orderId: order.id,
        productId: product.id,
        productNameSnapshot: product.name,
        unitPriceCents: product.priceCents,
        quantity: input.quantity,
      }).returning().get();

      return { status: "created", order, item } as const;
    });
  } catch (error) {
    if (error instanceof ProductNotFoundError) {
      return { status: "product_not_found" } as const;
    }

    throw error;
  }
}

export function cancelOrder(
  database: typeof db,
  actorId: string,
  orderId: string,
) {
  return database.transaction((tx) => {
    const order = tx.select()
      .from(orders)
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.ownerId, actorId),
        ),
      )
      .get();

    if (!order) {
      return { status: "order_not_found" } as const;
    }

    if (order.status !== "pending") {
      return { status: "invalid_transition" } as const;
    }

    const cancelledOrder = tx.update(orders)
      .set({ status: "cancelled" })
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.ownerId, actorId),
          eq(orders.status, "pending"),
        ),
      )
      .returning()
      .get();

    if (!cancelledOrder) {
      return { status: "invalid_transition" } as const;
    }

    return {
      status: "cancelled",
      order: cancelledOrder,
    } as const;
  });
}
