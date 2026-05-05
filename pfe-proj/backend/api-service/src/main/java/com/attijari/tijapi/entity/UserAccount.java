package com.attijari.tijapi.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;

/**
 * هذا الملف هو وصف لـ "حساب المستخدم البنكي" في قاعدة البيانات.
 * تخيل أنه "صفحة في دفتر البنك" تسجل كم يملك هذا الشخص من مال.
 */
@Entity
@Table(name = "user_accounts")
public class UserAccount {

    // رقم المستخدم الفريد (مثل رقم الهوية) لنعرف صاحب هذا الحساب
    @Id
    @Column(name = "user_id")
    private Long userId;

    // الرصيد: كم المال الموجود حالياً في الحساب
    // نستخدم BigDecimal لأنه دقيق جداً في الحسابات المالية (مثل القرش والمليم)
    @Column(name = "balance", nullable = false, precision = 19, scale = 2)
    private BigDecimal balance = BigDecimal.ZERO;

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public BigDecimal getBalance() {
        return balance;
    }

    public void setBalance(BigDecimal balance) {
        this.balance = balance;
    }
}
