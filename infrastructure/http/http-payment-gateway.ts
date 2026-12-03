import "server-only";

import type { PaymentGateway } from "@/domain/payments/payment-gateway";
import { apiRequest } from "./api-client";
import { checkoutSchema } from "./schemas";

export class HttpPaymentGateway implements PaymentGateway {
  startCheckout(itemId: string, token: string): Promise<{ url: string }> {
    return apiRequest({
      method: "POST",
      path: `/items/${encodeURIComponent(itemId)}/checkout`,
      token,
      schema: checkoutSchema,
    });
  }
}
