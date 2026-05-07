package com.nexuswms.inventory.messaging;

import java.time.Instant;

public record StockUpdateEvent(
        Long productId,
        String sku,
        String name,
        Integer previousQuantity,
        Integer currentQuantity,
        Instant occurredAt) {
}