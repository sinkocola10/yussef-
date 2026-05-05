package com.attijari.tijapi.controller;

import com.attijari.tijapi.dto.UserAccountSummaryDto;
import com.attijari.tijapi.entity.UserAccount;
import com.attijari.tijapi.repository.UserAccountRepository;
import com.attijari.tijapi.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;

/**
 * هذا المتحكم مسؤول عن عرض ملخص حساب المستخدم (مثل الرصيد الإجمالي).
 * تخيل أنه يريك "حصالة" نقودك الكبيرة.
 */
@RestController
@RequestMapping("/api/user")
public class UserAccountController {

    // نحتاج لدفتر الحسابات (Repository) لنجد رصيد المستخدم
    private final UserAccountRepository userAccountRepository;
    private final JwtUtil jwtUtil;

    // تجهيز الأدوات
    public UserAccountController(UserAccountRepository userAccountRepository, JwtUtil jwtUtil) {
        this.userAccountRepository = userAccountRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * هذه الدالة تخبر المستخدم: "هذا هو رصيدك الحالي".
     */
    @GetMapping("/account")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<UserAccountSummaryDto> getMyAccount(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        // معرفة من هو المستخدم من التوكن
        Long userId = getUserIdFromToken(authHeader);
        
        // نبحث عن حسابه، وإذا لم نجد له حساباً، نفتح له حساباً جديداً برصيد 0
        UserAccount account = userAccountRepository.findByUserId(userId)
                .orElseGet(() -> {
                    UserAccount a = new UserAccount();
                    a.setUserId(userId);
                    a.setBalance(BigDecimal.ZERO);
                    return userAccountRepository.save(a);
                });
        
        // نرسل ملخص الحساب (الرصيد) للمستخدم
        return ResponseEntity.ok(new UserAccountSummaryDto(account.getBalance()));
    }

    // دالة لاستخراج رقم المستخدم من التوكن
    private Long getUserIdFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new IllegalStateException("No token");
        }
        String token = authHeader.substring(7);
        String subject = jwtUtil.parseToken(token).getSubject();
        return Long.parseLong(subject);
    }
}
