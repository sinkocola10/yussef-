package com.attijari.tijapi.dto;

import java.math.BigDecimal;

/**
 * هذا الملف هو "طرد بريدي" (DTO) يحتوي على معلومات البطاقة لإرسالها للتطبيق (Frontend).
 * نستخدمه لنقل البيانات بشكل مرتب ومنظم.
 */
public record CardDto(
        Long id,                // الرقم التسلسلي للبطاقة
        Long userId,            // رقم المستخدم صاحب البطاقة
        String userName,        // اسم صاحب البطاقة
        String type,            // نوعها (حقيقية أم افتراضية)
        String last4,           // آخر 4 أرقام
        String expiry,          // تاريخ الانتهاء
        String status,          // الحالة (مفعلة أم لا)
        BigDecimal balanceOrLimit // الرصيد المتاح فيها
) {}
