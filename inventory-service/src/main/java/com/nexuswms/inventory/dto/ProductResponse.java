package com.nexuswms.inventory.dto;

import com.nexuswms.inventory.domain.Product;
import java.time.Instant;

public record ProductResponse(
        Long id,
        String sku,
        String name,
        String description,
        Integer quantity,
        Instant createdAt,
        Instant updatedAt) {

    public static ProductResponse from(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getSku(),
                product.getName(),
                product.getDescription(),
                product.getQuantity(),
                product.getCreatedAt(),
                product.getUpdatedAt());
    }
}