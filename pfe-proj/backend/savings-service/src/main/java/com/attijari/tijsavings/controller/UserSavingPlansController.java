package com.attijari.tijsavings.controller;

import com.attijari.tijsavings.dto.*;
import com.attijari.tijsavings.entity.*;
import com.attijari.tijsavings.repository.*;
import com.attijari.tijsavings.security.JwtUtil;
import com.attijari.tijsavings.util.NextDebitAtCalculator;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * هذا المتحكم مسؤول عن "خُطط الادخار" (توفير المال).
 * تخيل أنه مثل "حصالة ذكية" تساعدك على تجميع المال لشراء شيء معين في المستقبل.
 */
@RestController
@RequestMapping("/api/user")
public class UserSavingPlansController {

    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");

    // السجلات التي نحتاجها لمتابعة الأموال والخطط
    private final SavingPlanRepository savingPlanRepository;
    private final UserAccountRepository userAccountRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final SavingContributionRepository savingContributionRepository;
    private final JwtUtil jwtUtil;

    // تجهيز الأدوات
    public UserSavingPlansController(SavingPlanRepository savingPlanRepository,
                                    UserAccountRepository userAccountRepository,
                                    AccountTransactionRepository accountTransactionRepository,
                                    SavingContributionRepository savingContributionRepository,
                                    JwtUtil jwtUtil) {
        this.savingPlanRepository = savingPlanRepository;
        this.userAccountRepository = userAccountRepository;
        this.accountTransactionRepository = accountTransactionRepository;
        this.savingContributionRepository = savingContributionRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * جلب كل خطط التوفير التي يملكها المستخدم (مثلاً: توفير لسيارة، توفير لرحلة).
     */
    @GetMapping("/saving-plans")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<SavingPlanDto>> getMySavingPlans(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = getUserIdFromToken(authHeader);
        List<SavingPlan> plans = savingPlanRepository.findByUserIdOrderByIdDesc(userId);
        return ResponseEntity.ok(plans.stream().map(p -> toDto(p, null)).toList());
    }

    /**
     * إنشاء خطة توفير جديدة (تحديد الهدف والمبلغ المطلوب تجميعه).
     */
    @PostMapping("/saving-plans")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<SavingPlanDto> createSavingPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody SavingPlanCreateRequest request) {
        Long userId = getUserIdFromToken(authHeader);
        
        SavingPlan plan = new SavingPlan();
        plan.setUserId(userId);
        plan.setName(request.name()); // اسم الخطة
        plan.setMonthlySaving(request.monthlySaving());
        plan.setCurrentAmount(request.currentAmount()); // المبلغ الموجود حالياً في الحصالة
        plan.setTargetAmount(request.targetAmount()); // المبلغ الذي نطمح للوصول إليه
        
        // ضبط إعدادات الخصم التلقائي (إذا أراد المستخدم أن يسحب البنك منه مبلغاً كل شهر تلقائياً)
        applyPeriodAndSchedule(plan, request.periodType(), request.periodInterval(), request.amountPerPeriod(),
                request.currency(), request.autoDebitEnabled(), request.debitTime(),
                request.debitDayOfWeek(), request.debitDayOfMonth());
        
        plan = savingPlanRepository.save(plan);
        return ResponseEntity.ok(toDto(plan, null));
    }

    /**
     * تعديل بيانات خطة توفير موجودة.
     */
    @PutMapping("/saving-plans/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<SavingPlanDto> updateSavingPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id,
            @Valid @RequestBody SavingPlanUpdateRequest request) {
        Long userId = getUserIdFromToken(authHeader);
        SavingPlan plan = savingPlanRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Saving plan not found"));
        if (!plan.getUserId().equals(userId)) throw new IllegalArgumentException("Not allowed to update this saving plan");
        
        plan.setName(request.name());
        plan.setMonthlySaving(request.monthlySaving());
        plan.setCurrentAmount(request.currentAmount());
        plan.setTargetAmount(request.targetAmount());
        
        applyPeriodAndSchedule(plan, request.periodType(), request.periodInterval(), request.amountPerPeriod(),
                request.currency(), request.autoDebitEnabled(), request.debitTime(),
                request.debitDayOfWeek(), request.debitDayOfMonth());
        
        plan = savingPlanRepository.save(plan);
        return ResponseEntity.ok(toDto(plan, null));
    }

    /**
     * وضع مبلغ مالي في "الحصالة" (إيداع يدوي من الحساب البنكي إلى خطة التوفير).
     */
    @PostMapping("/saving-plans/{id}/deposit")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Transactional
    public ResponseEntity<?> deposit(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id,
            @Valid @RequestBody AmountRequest request) {
        Long userId = getUserIdFromToken(authHeader);
        SavingPlan plan = savingPlanRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Saving plan not found"));
        if (!plan.getUserId().equals(userId)) return ResponseEntity.badRequest().body(Map.of("message", "Not allowed to modify this saving plan"));
        
        BigDecimal amount = request.amount();
        if (amount.compareTo(BigDecimal.ZERO) <= 0) return ResponseEntity.badRequest().body(Map.of("message", "Amount must be positive"));
        
        // التأكد أن حساب المستخدم فيه رصيد كافٍ ليأخذ منه ويضع في الحصالة
        UserAccount account = userAccountRepository.findByUserId(userId).orElse(null);
        if (account == null) return ResponseEntity.badRequest().body(Map.of("message", "Account not found"));
        if (account.getBalance().compareTo(amount) < 0) return ResponseEntity.badRequest().body(Map.of("message", "Insufficient balance"));
        
        // خصم المبلغ من الحساب البنكي وإضافته للحصالة
        account.setBalance(account.getBalance().subtract(amount));
        userAccountRepository.save(account);
        plan.setCurrentAmount(plan.getCurrentAmount().add(amount));
        savingPlanRepository.save(plan);
        
        // تسجيل هذه الحركة في دفتر السجلات
        AccountTransaction tx = new AccountTransaction();
        tx.setUserId(userId);
        tx.setAmount(amount);
        tx.setType("SAVING_DEPOSIT");
        accountTransactionRepository.save(tx);
        
        SavingContribution contrib = new SavingContribution();
        contrib.setSavingPlanId(plan.getId());
        contrib.setUserId(userId);
        contrib.setAmount(amount);
        contrib.setType("MANUAL_DEPOSIT");
        savingContributionRepository.save(contrib);
        
        return ResponseEntity.ok(toDto(plan, null));
    }

    /**
     * أخذ مبلغ مالي من "الحصالة" وإرجاعه للحساب البنكي (سحب).
     */
    @PostMapping("/saving-plans/{id}/withdraw")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Transactional
    public ResponseEntity<?> withdraw(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id,
            @Valid @RequestBody AmountRequest request) {
        Long userId = getUserIdFromToken(authHeader);
        SavingPlan plan = savingPlanRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Saving plan not found"));
        if (!plan.getUserId().equals(userId)) return ResponseEntity.badRequest().body(Map.of("message", "Not allowed to modify this saving plan"));
        
        BigDecimal amount = request.amount();
        if (amount.compareTo(BigDecimal.ZERO) <= 0) return ResponseEntity.badRequest().body(Map.of("message", "Amount must be positive"));
        if (plan.getCurrentAmount().compareTo(amount) < 0) return ResponseEntity.badRequest().body(Map.of("message", "Amount exceeds plan balance"));
        
        UserAccount account = userAccountRepository.findByUserId(userId).orElse(null);
        if (account == null) return ResponseEntity.badRequest().body(Map.of("message", "Account not found"));
        
        // إنقاص المبلغ من الحصالة وإضافته للحساب البنكي
        plan.setCurrentAmount(plan.getCurrentAmount().subtract(amount));
        savingPlanRepository.save(plan);
        account.setBalance(account.getBalance().add(amount));
        userAccountRepository.save(account);
        
        // التسجيل في السجلات
        AccountTransaction tx = new AccountTransaction();
        tx.setUserId(userId);
        tx.setAmount(amount);
        tx.setType("SAVING_WITHDRAW");
        accountTransactionRepository.save(tx);
        
        SavingContribution contrib = new SavingContribution();
        contrib.setSavingPlanId(plan.getId());
        contrib.setUserId(userId);
        contrib.setAmount(amount);
        contrib.setType("WITHDRAW");
        savingContributionRepository.save(contrib);
        
        return ResponseEntity.ok(toDto(plan, null));
    }

    /**
     * رؤية تاريخ الإيداعات والسحوبات الخاصة بهذه الخطة.
     */
    @GetMapping("/saving-plans/{id}/contributions")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<SavingContributionDto>> getContributions(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        Long userId = getUserIdFromToken(authHeader);
        SavingPlan plan = savingPlanRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Saving plan not found"));
        if (!plan.getUserId().equals(userId)) throw new IllegalArgumentException("Not allowed to view this saving plan");
        List<SavingContribution> list = savingContributionRepository.findBySavingPlanIdOrderByCreatedAtDesc(id);
        return ResponseEntity.ok(list.stream()
                .map(c -> new SavingContributionDto(c.getId(), c.getAmount(), c.getType(), c.getCreatedAt()))
                .toList());
    }

    /**
     * حذف خطة التوفير (وإرجاع أي مال متبقي بداخلها إلى الحساب البنكي).
     */
    @DeleteMapping("/saving-plans/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    @Transactional
    public ResponseEntity<Void> deleteSavingPlan(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        Long userId = getUserIdFromToken(authHeader);
        SavingPlan plan = savingPlanRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Saving plan not found"));
        if (!plan.getUserId().equals(userId)) throw new IllegalArgumentException("Not allowed to delete this saving plan");
        
        BigDecimal balance = plan.getCurrentAmount();
        // إذا كان هناك مال في الحصالة، نعيده لصاحبه قبل كسرها
        if (balance != null && balance.compareTo(BigDecimal.ZERO) > 0) {
            UserAccount account = userAccountRepository.findByUserId(userId)
                    .orElseGet(() -> {
                        UserAccount a = new UserAccount();
                        a.setUserId(userId);
                        a.setBalance(BigDecimal.ZERO);
                        return userAccountRepository.save(a);
                    });
            account.setBalance(account.getBalance().add(balance));
            userAccountRepository.save(account);
            
            AccountTransaction tx = new AccountTransaction();
            tx.setUserId(userId);
            tx.setAmount(balance);
            tx.setType("SAVING_WITHDRAW");
            accountTransactionRepository.save(tx);
        }
        savingPlanRepository.delete(plan);
        return ResponseEntity.noContent().build();
    }

    // دالة لمعرفة المستخدم من التوكن
    private Long getUserIdFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) throw new IllegalStateException("No token");
        return Long.parseLong(jwtUtil.parseToken(authHeader.substring(7)).getSubject());
    }

    // دالة لضبط مواعيد الخصم التلقائي
    private void applyPeriodAndSchedule(SavingPlan plan, String periodType, Integer periodInterval,
                                         BigDecimal amountPerPeriod, String currency, Boolean autoDebitEnabled,
                                         String debitTimeStr, Integer debitDayOfWeek, Integer debitDayOfMonth) {
        if (Boolean.TRUE.equals(autoDebitEnabled) && (amountPerPeriod == null || amountPerPeriod.compareTo(BigDecimal.ZERO) <= 0))
            throw new IllegalArgumentException("Amount per period must be positive when auto-debit is enabled");
        plan.setPeriodType(periodType);
        plan.setPeriodInterval(periodInterval);
        plan.setAmountPerPeriod(amountPerPeriod);
        if (currency != null && !currency.isBlank()) plan.setCurrency(currency);
        plan.setAutoDebitEnabled(Boolean.TRUE.equals(autoDebitEnabled));
        LocalTime debitTime = parseDebitTime(debitTimeStr);
        plan.setDebitTime(debitTime);
        plan.setDebitDayOfWeek(debitDayOfWeek);
        plan.setDebitDayOfMonth(debitDayOfMonth);
        
        // حساب متى سيكون موعد الخصم القادم
        if (Boolean.TRUE.equals(autoDebitEnabled) && periodType != null && debitTime != null) {
            Optional<Instant> next = NextDebitAtCalculator.computeNext(Instant.now(), periodType, periodInterval,
                    debitTime, debitDayOfWeek, debitDayOfMonth);
            plan.setNextDebitAt(next.orElse(null));
        } else {
            plan.setNextDebitAt(null);
        }
    }

    // دالة لتحويل النص إلى وقت
    private static LocalTime parseDebitTime(String s) {
        if (s == null || s.isBlank()) return null;
        try { return LocalTime.parse(s.trim(), TIME_FORMAT); } catch (Exception e) { return null; }
    }

    // دالة لتحويل بيانات الخطة لشكل جميل للعرض
    private SavingPlanDto toDto(SavingPlan p, String userName) {
        String debitTimeStr = p.getDebitTime() != null ? p.getDebitTime().format(TIME_FORMAT) : null;
        return new SavingPlanDto(
                p.getId(), p.getUserId(), userName, p.getName(), p.getMonthlySaving(), p.getCurrentAmount(), p.getTargetAmount(),
                p.getPeriodType(), p.getPeriodInterval(), p.getAmountPerPeriod(), p.getCurrency(), p.getAutoDebitEnabled(),
                debitTimeStr, p.getDebitDayOfWeek(), p.getDebitDayOfMonth(), p.getNextDebitAt(), null);
    }
}
