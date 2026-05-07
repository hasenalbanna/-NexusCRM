package com.nexuswms.monitoring.messaging;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Component;

@Component
public class StockUpdateListener {

    private static final Logger log = LoggerFactory.getLogger(StockUpdateListener.class);

    @RabbitListener(queues = "${monitoring.rabbitmq.queue}")
    public void onStockUpdate(StockUpdateEvent event) {
        log.info(
                "Received StockUpdate event: productId={}, sku={}, name={}, previousQuantity={}, currentQuantity={}, occurredAt={}",
                event.productId(),
                event.sku(),
                event.name(),
                event.previousQuantity(),
                event.currentQuantity(),
                event.occurredAt());
    }
}