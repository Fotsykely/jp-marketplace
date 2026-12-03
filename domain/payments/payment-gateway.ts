export interface PaymentGateway {
  /** Crée (ou réutilise) la session Stripe Checkout et renvoie l'URL de redirection. */
  startCheckout(itemId: string, token: string): Promise<{ url: string }>;
}
