package com.attijari.tijtransfers.controller;

import com.attijari.tijtransfers.dto.AccountTransactionDto;
import com.attijari.tijtransfers.entity.AccountTransaction;
import com.attijari.tijtransfers.entity.UserRef;
import com.attijari.tijtransfers.repository.AccountTransactionRepository;
import com.attijari.tijtransfers.repository.UserRefRepository;
import com.attijari.tijtransfers.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * هذا المتحكم مسؤول عن عرض "كشف الحساب" للمستخدم.
 * تخيل أنه "دفتر ملاحظات" يسجل كل مرة دخل فيها مال لحسابك أو خرج منه.
 */
@RestController
@RequestMapping("/api/user")
public class UserTransactionsController {

    // الأدوات اللازمة للبحث في سجلات الحركات المالية ومعلومات المستخدم
    private final AccountTransactionRepository accountTransactionRepository;
    private final UserRefRepository userRefRepository;
    private final JwtUtil jwtUtil;

    public UserTransactionsController(AccountTransactionRepository accountTransactionRepository,
                                     UserRefRepository userRefRepository,
                                     JwtUtil jwtUtil) {
        this.accountTransactionRepository = accountTransactionRepository;
        this.userRefRepository = userRefRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * جلب قائمة بكل الحركات المالية التي قام بها المستخدم (إيداع، سحب، تحويل).
     */
    @GetMapping("/transactions")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<AccountTransactionDto>> getMyTransactions(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        // معرفة من هو المستخدم من التوكن
        Long userId = getUserIdFromToken(authHeader);
        
        // جلب قائمة الحركات المالية الخاصة بهذا المستخدم من الأحدث للأقدم
        List<AccountTransaction> list = accountTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        
        // جلب اسم المستخدم
        UserRef user = userRefRepository.findById(userId).orElse(null);
        String userName = user != null ? user.getFullName() : "User #" + userId;
        
        // تحويل البيانات لشكل عرض بسيط ومنظم (AccountTransactionDto)
        List<AccountTransactionDto> dtos = list.stream()
                .map(tx -> new AccountTransactionDto(
                        tx.getId(), tx.getUserId(), userName, tx.getType(), tx.getAmount(),
                        tx.getCreatedAt() != null ? tx.getCreatedAt().toString() : null))
                .toList();
        
        return ResponseEntity.ok(dtos);
    }

    // دالة لاستخراج رقم المستخدم من التوكن
    private Long getUserIdFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) throw new IllegalStateException("No token");
        return Long.parseLong(jwtUtil.parseToken(authHeader.substring(7)).getSubject());
    }
}
