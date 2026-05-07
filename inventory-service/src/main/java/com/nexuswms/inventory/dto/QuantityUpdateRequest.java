package com.nexuswms.inventory.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;

public record QuantityUpdateRequest(@NotNull @PositiveOrZero Integer quantity) {
}