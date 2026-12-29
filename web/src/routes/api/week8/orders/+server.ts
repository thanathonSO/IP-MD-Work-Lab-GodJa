import { mockCatalog } from '../../../../lib/week8/mockCatalog';
import type { RequestHandler } from './$types';

function invalidOrder() {
  return Response.json(
    {
      error: {
        code: 'INVALID_ORDER',
        message: 'ตรวจสอบสินค้าและจำนวน'
      }
    },
    { status: 422 }
  );
}

export const POST: RequestHandler = async ({ request }) => {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return invalidOrder();
  }

  if (
    body === null ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    !("productId" in body) ||
    !("quantity" in body)
  ) {
    return invalidOrder();
  }

  if (
    typeof body.productId !== "string" ||
    typeof body.quantity !== "number" ||
    !Number.isInteger(body.quantity) ||
    body.quantity < 1 ||
    body.quantity > 99
  ) {
    return invalidOrder();
  }

  const product = mockCatalog.find(
    (item) => item.productId === body.productId
  );

  if (!product) {
    return invalidOrder();
  }

  const lineTotalSatang = product.unitPriceSatang * body.quantity;

  return Response.json(
    {
        orderId: "week8-order-1",
        orderStatus: "placed",
        paymentStatus: "unpaid",
        item: {
            productId: product.productId,
            productName: product.productName,
            unitPriceSatang: product.unitPriceSatang,
            quantity: body.quantity,
            lineTotalSatang: lineTotalSatang
        },
        totalSatang: lineTotalSatang
    },
    {
        status: 201
    }
  );
};
