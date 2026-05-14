package com.ichiba.product.domain.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;
import java.io.Serializable;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "products")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Product implements Serializable {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;

    @Column(nullable = false)
    private String name;

    @Column(length = 3000)
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    private BigDecimal compareAtPrice;  // Original price for showing discounts

    @Column(nullable = false)
    private Integer stock;

    @Column(nullable = false)
    private String category;

    private String brand;

    @ElementCollection
    @CollectionTable(name = "product_images", joinColumns = @JoinColumn(name = "product_id"))
    @Column(name = "image_url")
    @Builder.Default
    private List<String> images = new ArrayList<>();

    private String thumbnailUrl;

    private Double rating;

    private Integer reviewCount;

    @Builder.Default
    private Boolean active = true;

    @Builder.Default
    private Boolean featured = false;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    /** Business logic: check stock availability */
    public boolean isInStock(int qty) {
        return this.stock >= qty;
    }

    /** Business logic: decrease stock after order */
    public void decreaseStock(int qty) {
        if (!isInStock(qty)) throw new IllegalStateException("Insufficient stock for: " + name);
        this.stock -= qty;
    }
}
