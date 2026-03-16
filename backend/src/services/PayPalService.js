import { ordersController } from "../config/paypal.js";
import { AppError } from "../utils/AppError.js";
import { logger } from "../utils/logger.js";

export class PayPalService {
  static async createOrder({ totalAmount, currency, poNumber, poId }) {
    try {
      const response = await ordersController.ordersCreate({
        body: {
          intent: "CAPTURE",
          purchaseUnits: [
            {
              amount: {
                currencyCode: currency ?? "USD",
                value: Number(totalAmount).toFixed(2),
              },
              description: `PO ${poNumber}`,
              customId: poId.toString(),
            },
          ],
        },
        prefer: "return=minimal",
      });

      const result = response.result ?? response.body ?? response;
      logger.debug({ msg: "PayPal order created", orderId: result.id });
      return result.id;
    } catch (err) {
      logger.error({
        msg: "PayPal createOrder failed",
        error: err.message,
        details: err.result ?? err.body ?? null,
      });
      throw new AppError("Failed to create PayPal order", 502);
    }
  }

  static async captureOrder(paypalOrderId) {
    try {
      const response = await ordersController.ordersCapture({
        id: paypalOrderId,
        prefer: "return=minimal",
      });

      const result = response.result ?? response.body ?? response;
      logger.debug({ msg: "PayPal order captured", status: result.status });
      return result;
    } catch (err) {
      logger.error({
        msg: "PayPal captureOrder failed",
        error: err.message,
        details: err.result ?? err.body ?? null,
      });
      throw new AppError("Failed to capture PayPal payment", 502);
    }
  }
}