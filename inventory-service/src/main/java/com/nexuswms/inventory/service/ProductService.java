package com.nexuswms.inventory.service;

import com.nexuswms.inventory.domain.Product;
import com.nexuswms.inventory.dto.ProductRequest;
import com.nexuswms.inventory.dto.ProductResponse;
import com.nexuswms.inventory.dto.QuantityUpdateRequest;
import com.nexuswms.inventory.exception.ResourceNotFoundException;
import com.nexuswms.inventory.messaging.StockUpdatePublisher;
import com.nexuswms.inventory.repository.ProductRepository;
import java.util.List;
import java.util.Objects;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final StockUpdatePublisher stockUpdatePublisher;

    public ProductService(ProductRepository productRepository, StockUpdatePublisher stockUpdatePublisher) {
        this.productRepository = productRepository;
        this.stockUpdatePublisher = stockUpdatePublisher;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> findAll() {
        return productRepository.findAll(Sort.by(Sort.Direction.ASC, "name")).stream()
                .map(ProductResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProductResponse findById(Long id) {
        return ProductResponse.from(getProduct(id));
    }

    public ProductResponse create(ProductRequest request) {
        Product product = new Product();
        applyRequest(product, request);
        return ProductResponse.from(productRepository.save(product));
    }

    public ProductResponse update(Long id, ProductRequest request) {
        Product product = getProduct(id);
        Integer previousQuantity = product.getQuantity();
        applyRequest(product, request);
        Product saved = productRepository.save(product);
        publishStockUpdateIfNeeded(previousQuantity, saved);
        return ProductResponse.from(saved);
    }

    public ProductResponse updateQuantity(Long id, QuantityUpdateRequest request) {
        Product product = getProduct(id);
        Integer previousQuantity = product.getQuantity();
        product.setQuantity(request.quantity());
        Product saved = productRepository.save(product);
        publishStockUpdateIfNeeded(previousQuantity, saved);
        return ProductResponse.from(saved);
    }

    public void delete(Long id) {
        productRepository.delete(getProduct(id));
    }

    private Product getProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found: " + id));
    }

    private void applyRequest(Product product, ProductRequest request) {
        product.setSku(request.sku());
        product.setName(request.name());
        product.setDescription(request.description());
        product.setQuantity(request.quantity());
    }

    private void publishStockUpdateIfNeeded(Integer previousQuantity, Product product) {
        if (!Objects.equals(previousQuantity, product.getQuantity())) {
            stockUpdatePublisher.publish(product, previousQuantity);
        }
    }
}