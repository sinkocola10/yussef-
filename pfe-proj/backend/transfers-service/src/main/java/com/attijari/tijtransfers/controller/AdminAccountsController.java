package com.attijari.tijtransfers.controller;

import com.attijari.tijtransfers.dto.AmountRequest;
import com.attijari.tijtransfers.dto.UserAccountDto;
import com.attijari.tijtransfers.entity.AccountTransaction;
import com.attijari.tijtransfers.entity.UserAccount;
import com.attijari.tijtransfers.entity.UserRef;
import com.attijari.tijtransfers.repository.AccountTransactionRepository;
import com.attijari.tijtransfers.repository.UserAccountRepository;
import com.attijari.tijtransfers.repository.UserRefRepository;
import com.attijari.tijtransfers.service.AuditService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * هذا المتحكم مخصص لموظف البنك (Admin).
 * وظيفته التحكم في حسابات المستخدمين، مثل إضافة رصيد لهم (إيداع) أو سحب مال منهم يدوياً.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminAccountsController {

    // السجلات التي نحتاجها لمتابعة الحسابات والمستخدمين والحركات المالية
    private final UserAccountRepository userAccountRepository;
    private final UserRefRepository userRefRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final AuditService auditService;

    // تجهيز الأدوات
    public AdminAccountsController(UserAccountRepository userAccountRepository,
                                   UserRefRepository userRefRepository,
                                   AccountTransactionRepository accountTransactionRepository,
                                   AuditService auditService) {
        this.userAccountRepository = userAccountRepository;
        this.userRefRepository = userRefRepository;
        this.accountTransactionRepository = accountTransactionRepository;
        this.auditService = auditService;
    }

    /**
     * رؤية قائمة بكل حسابات المستخدمين وأرصدتهم الحالية.
     */
    @GetMapping("/accounts")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'FRONT_OFFICE')")
    public ResponseEntity<List<UserAccountDto>> listAccounts(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        
        // جلب قائمة المستخدمين
        List<UserRef> users = userRefRepository.findAll().stream()
                .filter(u -> "USER".equals(u.getRole()))
                .collect(Collectors.toList());
        
        // جلب حساباتهم وربط كل مستخدم برصيده
        Map<Long, UserAccount> accountsByUser = userAccountRepository.findAll().stream().collect(Collectors.toMap(UserAccount::getUserId, a -> a));
        List<UserAccountDto> dtos = users.stream()
                .map(u -> {
                    UserAccount a = accountsByUser.get(u.getId());
                    BigDecimal balance = a != null ? a.getBalance() : BigDecimal.ZERO;
                    return new UserAccountDto(u.getId(), u.getFullName(), balance);
                })
                .toList();
        
        // تسجيل أن الموظف اطلع على قائمة الحسابات
        auditService.log(admin, "ACCOUNT_LIST_VIEWED", "account", null, null);
        return ResponseEntity.ok(dtos);
    }

    /**
     * الموظف يقوم بإضافة رصيد (إيداع) لحساب مستخدم يدويًا.
     */
    @PostMapping("/accounts/{userId}/deposit")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'FRONT_OFFICE')")
    public ResponseEntity<?> deposit(@PathVariable Long userId,
                                     @Valid @RequestBody AmountRequest request,
                                     @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        
        if (userRefRepository.findById(userId).isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }
        
        // البحث عن حساب المستخدم (وفتحه إذا لم يكن موجوداً)
        UserAccount account = userAccountRepository.findByUserId(userId)
                .orElseGet(() -> {
                    UserAccount a = new UserAccount();
                    a.setUserId(userId);
                    a.setBalance(BigDecimal.ZERO);
                    return a;
                });
        
        // زيادة الرصيد وحفظه
        account.setBalance(account.getBalance().add(request.amount()));
        userAccountRepository.save(account);
        
        // تسجيل الحركة في سجل المعاملات المالية
        AccountTransaction tx = new AccountTransaction();
        tx.setUserId(userId);
        tx.setAmount(request.amount());
        tx.setType("DEPOSIT");
        accountTransactionRepository.save(tx);
        
        UserRef user = userRefRepository.findById(userId).orElse(null);
        // تسجيل الحركة في سجل المراقبة (Audit)
        auditService.log(admin, "ACCOUNT_DEPOSIT", "account", userId, "amount=" + request.amount());
        return ResponseEntity.ok(toDto(account, user));
    }

    /**
     * الموظف يقوم بسحب مبلغ من حساب مستخدم يدويًا.
     */
    @PostMapping("/accounts/{userId}/withdraw")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'FRONT_OFFICE')")
    public ResponseEntity<?> withdraw(@PathVariable Long userId,
                                      @Valid @RequestBody AmountRequest request,
                                      @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        
        if (userRefRepository.findById(userId).isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User not found"));
        }
        
        UserAccount account = userAccountRepository.findByUserId(userId).orElse(null);
        // التأكد من أن لديه رصيد كافٍ ليتم السحب منه
        if (account == null || account.getBalance().compareTo(request.amount()) < 0) {
            return ResponseEntity.badRequest().body(Map.of("message", "Insufficient balance"));
        }
        
        // إنقاص الرصيد وحفظه
        account.setBalance(account.getBalance().subtract(request.amount()));
        userAccountRepository.save(account);
        
        // تسجيل الحركة
        AccountTransaction tx = new AccountTransaction();
        tx.setUserId(userId);
        tx.setAmount(request.amount());
        tx.setType("WITHDRAW");
        accountTransactionRepository.save(tx);
        
        UserRef user = userRefRepository.findById(userId).orElse(null);
        auditService.log(admin, "ACCOUNT_WITHDRAW", "account", userId, "amount=" + request.amount());
        return ResponseEntity.ok(toDto(account, user));
    }

    // دالة لتحويل بيانات الحساب لشكل عرض مبسط
    private UserAccountDto toDto(UserAccount a, UserRef user) {
        String userName = user != null ? user.getFullName() : "User #" + a.getUserId();
        return new UserAccountDto(a.getUserId(), userName, a.getBalance());
    }
}
