package com.nexuswms.inventory.messaging;

import com.nexuswms.inventory.domain.Product;
import java.time.Instant;
import org.springframework.amqp.rabbit.core.RabbitTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class StockUpdatePublisher {

    private final RabbitTemplate rabbitTemplate;
    private final String exchange;
    private final String routingKey;

    public StockUpdatePublisher(
            RabbitTemplate rabbitTemplate,
            @Value("${inventory.rabbitmq.exchange}") String exchange,
            @Value("${inventory.rabbitmq.routing-key}") String routingKey) {
        this.rabbitTemplate = rabbitTemplate;
        this.exchange = exchange;
        this.routingKey = routingKey;
    }

    public void publish(Product product, Integer previousQuantity) {
        StockUpdateEvent event = new StockUpdateEvent(
                product.getId(),
                product.getSku(),
                product.getName(),
                previousQuantity,
                product.getQuantity(),
                Instant.now());
        rabbitTemplate.convertAndSend(exchange, routingKey, event);
    }
}