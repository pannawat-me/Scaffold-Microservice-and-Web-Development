import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';
import {
    validateOrderInput,
    type OrderSuccessResponse
} from '../../../../lib/week8/mockCatalog';

function invalidInputResponse(code: string, message: string) {
    return json({ error: { code, message } }, { status: 422 });
}

export const POST: RequestHandler = async ({ request }) => {
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return invalidInputResponse('INVALID_JSON', 'รูปแบบ JSON ไม่ถูกต้อง');
    }

    if (typeof body !== 'object' || body === null || Array.isArray(body)) {
        return invalidInputResponse(
            'INVALID_ORDER_INPUT',
            'ข้อมูลคำสั่งซื้อไม่ถูกต้อง กรุณาตรวจสอบสินค้าและจำนวน'
        );
    }

    // Only accept productId and quantity; never trust client-supplied price, total, owner, or status.
    const payload = body as Record<string, unknown>;
    const validation = validateOrderInput(payload.productId, payload.quantity);
    if (!validation.ok) {
        return invalidInputResponse('INVALID_ORDER_INPUT', validation.message);
    }

    const lineTotalSatang =
        validation.product.unitPriceSatang * validation.quantity;

    const response: OrderSuccessResponse = {
        orderId: 'week8-order-1',
        orderStatus: 'placed',
        paymentStatus: 'unpaid',
        item: {
            productId: validation.product.id,
            productName: validation.product.name,
            unitPriceSatang: validation.product.unitPriceSatang,
            quantity: validation.quantity,
            lineTotalSatang
        },
        totalSatang: lineTotalSatang
    };

    return json(response, { status: 201 });
};