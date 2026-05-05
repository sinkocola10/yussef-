package com.attijari.tijapi.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "saving_contributions")
public class SavingContribution {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "saving_contributions_seq")
    @SequenceGenerator(name = "saving_contributions_seq", sequenceName = "saving_contributions_seq", allocationSize = 1)
    private Long id;

    @Column(name = "saving_plan_id", nullable = false)
    private Long savingPlanId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    @Column(name = "type", nullable = false, length = 30)
    private String type;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getSavingPlanId() { return savingPlanId; }
    public void setSavingPlanId(Long savingPlanId) { this.savingPlanId = savingPlanId; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
