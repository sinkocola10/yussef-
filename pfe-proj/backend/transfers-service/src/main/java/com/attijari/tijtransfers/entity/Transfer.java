package com.attijari.tijtransfers.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * هذا الملف يمثل عملية "تحويل مالي".
 * تخيل أنه "إيصال" يثبت أن مالاً انتقل من شخص إلى آخر.
 */
@Entity
@Table(name = "transfers")
public class Transfer {

    // رقم عملية التحويل الفريد
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "transfers_seq")
    @SequenceGenerator(name = "transfers_seq", sequenceName = "transfers_seq", allocationSize = 1)
    private Long id;

    // الشخص الذي أرسل المال (المرسل)
    @Column(name = "from_user_id", nullable = false)
    private Long fromUserId;

    // الشخص الذي استلم المال (المستقبل)
    @Column(name = "to_user_id", nullable = false)
    private Long toUserId;

    // المبلغ المالي الذي تم تحويله
    @Column(nullable = false, precision = 19, scale = 2)
    private BigDecimal amount;

    // ملاحظة أو مرجع للتحويل (مثلاً: خلاص فاتورة الكهرباء)
    @Column(length = 500)
    private String reference;

    // وقت وتاريخ حدوث عملية التحويل
    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getFromUserId() { return fromUserId; }
    public void setFromUserId(Long fromUserId) { this.fromUserId = fromUserId; }
    public Long getToUserId() { return toUserId; }
    public void setToUserId(Long toUserId) { this.toUserId = toUserId; }
    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }
    public String getReference() { return reference; }
    public void setReference(String reference) { this.reference = reference; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
