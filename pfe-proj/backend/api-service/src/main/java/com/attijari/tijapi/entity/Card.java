package com.attijari.tijapi.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

/**
 * هذا الملف هو وصف لـ "البطاقة البنكية" (مثل بطاقة الصراف الآلي).
 * يحدد المعلومات التي نحتاج لحفظها عن كل بطاقة في قاعدة البيانات.
 */
@Entity
@Table(name = "cards", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"last4", "expiry"})
})
public class Card {

    // الرقم التسلسلي الفريد للبطاقة في نظامنا
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "cards_seq")
    @SequenceGenerator(name = "cards_seq", sequenceName = "cards_seq", allocationSize = 1)
    private Long id;

    // لمن تعود هذه البطاقة؟ (رقم المستخدم صاحب البطاقة)
    @Column(name = "user_id", nullable = false)
    private Long userId;

    // نوع البطاقة: هل هي حقيقية (physical) أم افتراضية (virtual)؟
    @Column(name = "card_type", nullable = false, length = 20)
    private String type = "physical";

    // آخر 4 أرقام من البطاقة (للتعرف عليها دون كشف الرقم الكامل للأمان)
    @Column(name = "last4", nullable = false, length = 4)
    private String last4;

    // تاريخ انتهاء الصلاحية (مثل 12/25)
    @Column(name = "expiry", nullable = false, length = 5)
    private String expiry;

    // حالة البطاقة: هل هي مفعلة (active) أم محظورة (blocked)؟
    @Column(name = "card_status", nullable = false, length = 20)
    private String status = "active";

    // الرصيد المتوفر في هذه البطاقة أو الحد الائتماني المسموح به
    @Column(name = "balance_or_limit", precision = 19, scale = 2)
    private BigDecimal balanceOrLimit;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getLast4() {
        return last4;
    }

    public void setLast4(String last4) {
        this.last4 = last4;
    }

    public String getExpiry() {
        return expiry;
    }

    public void setExpiry(String expiry) {
        this.expiry = expiry;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public BigDecimal getBalanceOrLimit() {
        return balanceOrLimit;
    }

    public void setBalanceOrLimit(BigDecimal balanceOrLimit) {
        this.balanceOrLimit = balanceOrLimit;
    }
}
