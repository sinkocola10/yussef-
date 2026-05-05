package com.attijari.tijapi.controller;

import com.attijari.tijapi.dto.CardDto;
import com.attijari.tijapi.entity.Card;
import com.attijari.tijapi.entity.UserAccount;
import com.attijari.tijapi.entity.UserRef;
import com.attijari.tijapi.repository.CardRepository;
import com.attijari.tijapi.repository.UserAccountRepository;
import com.attijari.tijapi.repository.UserRefRepository;
import com.attijari.tijapi.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

/**
 * هذا المتحكم مسؤول عن عرض البطاقات البنكية الخاصة بالمستخدم.
 * تخيل أنه مثل "محفظة البطاقات" التي تريك كل بطاقة وماذا يوجد فيها.
 */
@RestController
@RequestMapping("/api/user")
public class UserCardsController {

    // نحن نحتاج لهذه الدفاتر (Repositories) لنجد معلومات البطاقات، الحساب، واسم المستخدم
    private final CardRepository cardRepository;
    private final UserAccountRepository userAccountRepository;
    private final UserRefRepository userRefRepository;
    private final JwtUtil jwtUtil;

    // هنا نقوم بتجهيز الأدوات التي سنستخدمها
    public UserCardsController(CardRepository cardRepository,
                               UserAccountRepository userAccountRepository,
                               UserRefRepository userRefRepository,
                               JwtUtil jwtUtil) {
        this.cardRepository = cardRepository;
        this.userAccountRepository = userAccountRepository;
        this.userRefRepository = userRefRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * هذه الدالة تجيب على سؤال: "ما هي البطاقات التي أملكها؟"
     */
    @GetMapping("/cards")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<CardDto>> getMyCards(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        // أولاً: نعرف من هو المستخدم من "البطاقة السحرية" (التوكن)
        Long userId = getUserIdFromToken(authHeader);
        
        // نبحث في دفتر البطاقات عن كل البطاقات التي تخص هذا المستخدم
        List<Card> cards = cardRepository.findByUserIdOrderByIdDesc(userId);
        
        // نبحث عن رصيد المستخدم الحالي
        BigDecimal balance = userAccountRepository.findByUserId(userId)
                .map(UserAccount::getBalance)
                .orElse(BigDecimal.ZERO);
        
        // نبحث عن معلومات المستخدم (اسمه الكامل مثلاً)
        UserRef user = userRefRepository.findById(userId).orElse(null);
        
        // نحول قائمة البطاقات من شكلها في الدفتر إلى شكل جميل يراه المستخدم (DTO)
        List<CardDto> dtos = cards.stream()
                .map(c -> toDto(c, user, balance))
                .toList();
        
        // نرسل القائمة النهائية للمستخدم
        return ResponseEntity.ok(dtos);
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

    // دالة لتحويل بيانات البطاقة إلى شكل مبسط وجميل للعرض
    private CardDto toDto(Card c, UserRef user, BigDecimal balanceFromAccount) {
        String userName = user != null ? user.getFullName() : "User #" + c.getUserId();
        // نحدد الرصيد: إما الرصيد العام للحساب أو حد البطاقة الائتمانية
        BigDecimal balance = balanceFromAccount != null ? balanceFromAccount : c.getBalanceOrLimit();
        return new CardDto(
                c.getId(),
                c.getUserId(),
                userName,
                c.getType(),
                c.getLast4(),
                c.getExpiry(),
                c.getStatus(),
                balance != null ? balance : BigDecimal.ZERO
        );
    }
}
