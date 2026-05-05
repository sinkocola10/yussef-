package com.attijari.tijapi.dto;

import java.math.BigDecimal;

/**
 * هذا الملف هو نموذج لنقل بيانات "حساب المستخدم".
 * نرسله للتطبيق لكي يعرف كم هو رصيد الشخص واسمه.
 */
public record UserAccountDto(
        Long userId,        // رقم المستخدم
        String userName,    // اسم المستخدم
        BigDecimal balance  // الرصيد المالي المتاح
) {}
