import type { PaymentGateway } from "@/domain/payments/payment-gateway";

export class StartCheckoutUseCase {
  constructor(private readonly payments: PaymentGateway) {}

  execute(input: { itemId: string; token: string }): Promise<{ url: string }> {
    return this.payments.startCheckout(input.itemId, input.token);
  }
}
