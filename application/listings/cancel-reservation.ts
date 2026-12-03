import type { ItemRepository } from "@/domain/items/item-repository";

export class CancelReservationUseCase {
  constructor(private readonly items: ItemRepository) {}

  execute(input: { itemId: string; token: string }): Promise<void> {
    return this.items.cancelReservation(input.itemId, input.token);
  }
}
