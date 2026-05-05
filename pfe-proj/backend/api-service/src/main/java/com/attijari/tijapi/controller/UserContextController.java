package com.attijari.tijapi.controller;

import com.attijari.tijapi.dto.*;
import com.attijari.tijapi.entity.*;
import com.attijari.tijapi.repository.*;
import com.attijari.tijapi.security.JwtUtil;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * هذا المتحكم (Controller) هو المسؤول عن تجميع كل معلومات المستخدم في مكان واحد.
 * تخيل أنه مثل "مركز المعلومات" الذي يجمع كل شيء يخص حسابك البنكي.
 */
@RestController
@RequestMapping("/api/user")
public class UserContextController {

    // تنسيق الوقت وشكل عرض الساعة
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");
    // تحديد عدد آخر عمليات بنكية نريد عرضها (مثلاً آخر 5 عمليات فقط)
    private static final int LAST_TRANSACTIONS_LIMIT = 5;

    // هذه هي "المستودعات" أو "الدفاتر" التي نجلب منها المعلومات المختلفة (الحسابات، البطاقات، الخطط، المواعيد...)
    private final UserRefRepository userRefRepository;
    private final UserAccountRepository userAccountRepository;
    private final CardRepository cardRepository;
    private final SavingPlanRepository savingPlanRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final AppointmentRepository appointmentRepository;
    private final JwtUtil jwtUtil;

    // هنا نقوم بربط كل المستودعات مع هذا المركز لكي نتمكن من استخدامها
    public UserContextController(UserRefRepository userRefRepository,
                                UserAccountRepository userAccountRepository,
                                CardRepository cardRepository,
                                SavingPlanRepository savingPlanRepository,
                                AccountTransactionRepository accountTransactionRepository,
                                AppointmentRepository appointmentRepository,
                                JwtUtil jwtUtil) {
        this.userRefRepository = userRefRepository;
        this.userAccountRepository = userAccountRepository;
        this.cardRepository = cardRepository;
        this.savingPlanRepository = savingPlanRepository;
        this.accountTransactionRepository = accountTransactionRepository;
        this.appointmentRepository = appointmentRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * هذه الدالة هي القلب النابض للملف، فهي تجمع كل البيانات في طلب واحد.
     * تذهب لكل "دفتر" وتأخذ منه الجزء الخاص بالمستخدم وترتبها في "طرد" واحد كبير.
     */
    @GetMapping("/context")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<UserContextDto> getContext(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        // أولاً: نعرف من هو المستخدم من خلال "البطاقة السحرية" (التوكن) التي أرسلها
        Long userId = getUserIdFromToken(authHeader);

        // نجلب معلومات المستخدم الشخصية (الاسم، البريد، الهاتف...)
        UserRef userRef = userRefRepository.findByIdWithMasterAgency(userId).orElse(null);
        String agencyName = userRef != null && userRef.getMasterAgency() != null
                ? userRef.getMasterAgency().getName()
                : null;
        UserContextUserDto userDto = userRef != null
                ? new UserContextUserDto(
                userRef.getId(),
                userRef.getFullName(),
                userRef.getAuthenticator(),
                userRef.getRole(),
                userRef.getEmail(),
                userRef.getPhone(),
                agencyName)
                : new UserContextUserDto(userId, "User #" + userId, null, null, null, null, null);

        // نجلب رصيد المستخدم الحالي
        BigDecimal balance = userAccountRepository.findByUserId(userId)
                .map(UserAccount::getBalance)
                .orElse(BigDecimal.ZERO);
        UserAccountSummaryDto accountDto = new UserAccountSummaryDto(balance);

        // نجلب كل البطاقات البنكية التي يملكها هذا المستخدم
        List<Card> cards = cardRepository.findByUserIdOrderByIdDesc(userId);
        List<CardDto> cardDtos = cards.stream()
                .map(c -> toCardDto(c, userRef, balance))
                .toList();

        // نجلب كل خطط التوفير (الحصالات) التي أنشأها المستخدم
        List<SavingPlan> plans = savingPlanRepository.findByUserIdOrderByIdDesc(userId);
        String userName = userRef != null ? userRef.getFullName() : "User #" + userId;
        List<SavingPlanDto> planDtos = plans.stream()
                .map(p -> toSavingPlanDto(p, userName))
                .toList();

        // نجلب سجل آخر العمليات التي قام بها المستخدم
        List<AccountTransaction> allTx = accountTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<AccountTransactionDto> lastTxDtos = allTx.stream()
                .limit(LAST_TRANSACTIONS_LIMIT)
                .map(tx -> new AccountTransactionDto(
                        tx.getId(),
                        tx.getUserId(),
                        userName,
                        tx.getType(),
                        tx.getAmount(),
                        tx.getCreatedAt() != null ? tx.getCreatedAt().toString() : null))
                .toList();

        // نجلب قائمة المواعيد التي حجزها المستخدم في فروع البنك
        List<Appointment> appointments = appointmentRepository.findByUserIdOrderByDateDescTimeDesc(userId);
        List<AppointmentDto> appointmentDtos = appointments.stream()
                .map(this::toAppointmentDto)
                .toList();

        // نضع كل هذه المعلومات المرتبة في "طرد" واحد (UserContextDto) ونرسله للمستخدم
        UserContextDto context = new UserContextDto(
                userDto,
                accountDto,
                cardDtos,
                planDtos,
                lastTxDtos,
                appointmentDtos
        );
        return ResponseEntity.ok(context);
    }

    // دالة لاستخراج رقم المستخدم من "البطاقة السحرية" (التوكن)
    private Long getUserIdFromToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new IllegalStateException("No token");
        }
        String token = authHeader.substring(7);
        String subject = jwtUtil.parseToken(token).getSubject();
        return Long.parseLong(subject);
    }

    // دالة لتحويل بيانات البطاقة من شكل "الدفتر" إلى شكل "الطرد" الذي يفهمه المستخدم
    private CardDto toCardDto(Card c, UserRef user, BigDecimal balanceFromAccount) {
        String userName = user != null ? user.getFullName() : "User #" + c.getUserId();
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

    // دالة لتحويل بيانات خطة التوفير من شكل "الدفتر" إلى شكل "الطرد" الذي يفهمه المستخدم
    private SavingPlanDto toSavingPlanDto(SavingPlan p, String userName) {
        String debitTimeStr = p.getDebitTime() != null ? p.getDebitTime().format(TIME_FORMAT) : null;
        return new SavingPlanDto(
                p.getId(),
                p.getUserId(),
                userName,
                p.getName(),
                p.getMonthlySaving(),
                p.getCurrentAmount(),
                p.getTargetAmount(),
                p.getPeriodType(),
                p.getPeriodInterval(),
                p.getAmountPerPeriod(),
                p.getCurrency(),
                p.getAutoDebitEnabled(),
                debitTimeStr,
                p.getDebitDayOfWeek(),
                p.getDebitDayOfMonth(),
                p.getNextDebitAt(),
                null
        );
    }

    // دالة لتحويل بيانات الموعد من شكل "الدفتر" إلى شكل "الطرد" مع تنسيق الوقت (AM/PM)
    private AppointmentDto toAppointmentDto(Appointment a) {
        String timeStr = a.getTime().getHour() < 12
                ? String.format("%02d:%02d AM", a.getTime().getHour() == 0 ? 12 : a.getTime().getHour(), a.getTime().getMinute())
                : String.format("%02d:%02d PM", a.getTime().getHour() == 12 ? 12 : a.getTime().getHour() - 12, a.getTime().getMinute());
        return new AppointmentDto(
                a.getId(),
                a.getUserId(),
                null,
                a.getService().getName(),
                a.getBranch().getName(),
                a.getDate().toString(),
                timeStr,
                a.getStatus()
        );
    }
}
