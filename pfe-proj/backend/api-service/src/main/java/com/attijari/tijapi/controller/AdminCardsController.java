package com.attijari.tijapi.controller;

import com.attijari.tijapi.dto.CardDto;
import com.attijari.tijapi.dto.CardStatusRequest;
import com.attijari.tijapi.dto.CardUpdateRequest;
import com.attijari.tijapi.dto.IssueCardRequest;
import com.attijari.tijapi.dto.IssueCardResponseDto;
import com.attijari.tijapi.entity.Card;
import com.attijari.tijapi.entity.UserAccount;
import com.attijari.tijapi.entity.UserRef;
import com.attijari.tijapi.repository.CardRepository;
import com.attijari.tijapi.repository.UserAccountRepository;
import com.attijari.tijapi.repository.UserRefRepository;
import com.attijari.tijapi.service.AuditService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.net.URI;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;

/**
 * هذا المتحكم مخصص لمدير البنك (Admin).
 * وظيفته إدارة البطاقات البنكية لجميع المستخدمين، مثل إصدار بطاقة جديدة أو إيقاف بطاقة مسروقة.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminCardsController {

    // أقصى عدد محاولات لصنع رقم بطاقة عشوائي فريد
    private static final int ISSUE_RETRY_MAX = 10;
    // أداة لاختيار أرقام عشوائية (مثل النرد)
    private static final Random RANDOM = new Random();

    // الدفاتر التي نحتاجها للبحث عن البطاقات والمستخدمين وتسجيل ما يفعله المدير
    private final CardRepository cardRepository;
    private final UserRefRepository userRefRepository;
    private final UserAccountRepository userAccountRepository;
    private final AuditService auditService;

    // ربط الأدوات ببعضها
    public AdminCardsController(CardRepository cardRepository,
                                UserRefRepository userRefRepository,
                                UserAccountRepository userAccountRepository,
                                AuditService auditService) {
        this.cardRepository = cardRepository;
        this.userRefRepository = userRefRepository;
        this.userAccountRepository = userAccountRepository;
        this.auditService = auditService;
    }

    /**
     * هذه الدالة تسمح للمدير برؤية كل البطاقات الموجودة في النظام.
     * وإذا كان مديراً لفرع معين، سيرى فقط بطاقات المستخدمين في فرعه.
     */
    @GetMapping("/cards")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<List<CardDto>> listCards(
            @AuthenticationPrincipal UserDetails userDetails) {
        // معرفة من هو المدير الذي يطلب المعلومات
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        UserRef currentAdmin = userRefRepository.findByAuthenticator(admin).orElse(null);
        Long agencyId = (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole()) && currentAdmin.getMasterAgency() != null)
                ? currentAdmin.getMasterAgency().getId() : null;

        Map<Long, UserRef> users = userRefRepository.findAll().stream()
                .collect(Collectors.toMap(UserRef::getId, u -> u));
        List<Card> cards = cardRepository.findAll();
        if (agencyId != null) {
            cards = cards.stream().filter(c -> {
                UserRef u = users.get(c.getUserId());
                return u != null && u.getMasterAgency() != null && agencyId.equals(u.getMasterAgency().getId());
            }).toList();
        }

        Map<Long, BigDecimal> balanceByUserId = userAccountRepository.findAll().stream()
                .collect(Collectors.toMap(UserAccount::getUserId, UserAccount::getBalance));
        List<CardDto> dtos = cards.stream()
                .map(c -> {
                    BigDecimal balance = balanceByUserId.getOrDefault(c.getUserId(), BigDecimal.ZERO);
                    return toDto(c, users.get(c.getUserId()), balance);
                })
                .toList();
        auditService.log(admin, "CARD_LIST_VIEWED", "card", null, null);
        return ResponseEntity.ok(dtos);
    }

    /**
     * هذه الدالة لإصدار بطاقة جديدة لمستخدم معين.
     * تشبه عملية صنع مفتاح جديد لمنزل.
     */
    @PostMapping("/cards")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<?> issueCard(@Valid @RequestBody IssueCardRequest request,
                                        @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        if (userRefRepository.findById(request.userId()).isEmpty()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "User not found"));
        }
        String last4;
        String expiry;
        int attempts = 0;
        do {
            last4 = String.format("%04d", 1000 + RANDOM.nextInt(9000));
            LocalDate expDate = LocalDate.now().plusYears(2);
            expiry = String.format("%02d/%02d", expDate.getMonthValue(), expDate.getYear() % 100);
            if (!cardRepository.existsByLast4AndExpiry(last4, expiry)) {
                break;
            }
            attempts++;
        } while (attempts < ISSUE_RETRY_MAX);
        if (cardRepository.existsByLast4AndExpiry(last4, expiry)) {
            return ResponseEntity.status(409)
                    .body(Map.of("message", "Could not generate unique card number; please retry"));
        }
        Card card = new Card();
        card.setUserId(request.userId());
        card.setType(request.type());
        card.setLast4(last4);
        card.setExpiry(expiry);
        card.setStatus("active");
        card.setBalanceOrLimit(BigDecimal.ZERO);
        card = cardRepository.save(card);
        UserRef user = userRefRepository.findById(card.getUserId()).orElse(null);
        StringBuilder sb = new StringBuilder("4");
        for (int i = 0; i < 15; i++) sb.append(RANDOM.nextInt(10));
        String cardNumber = sb.toString();
        String cvc = String.format("%03d", RANDOM.nextInt(1000));
        auditService.log(admin, "CARD_ISSUED", "card", card.getId(), "last4=" + last4);
        BigDecimal balance = userAccountRepository.findByUserId(card.getUserId())
                .map(UserAccount::getBalance).orElse(BigDecimal.ZERO);
        return ResponseEntity.created(URI.create("/api/admin/cards/" + card.getId()))
                .body(toIssueResponse(card, user, balance, cardNumber, cvc));
    }

    /**
     * تحديث بيانات بطاقة موجودة (مثلاً تغيير نوعها).
     */
    @PutMapping("/cards/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<CardDto> updateCard(@PathVariable Long id,
                                              @Valid @RequestBody CardUpdateRequest request,
                                              @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        return cardRepository.findById(id)
                .map(card -> {
                    if (request.type() != null) card.setType(request.type());
                    if (request.balanceOrLimit() != null) card.setBalanceOrLimit(request.balanceOrLimit());
                    cardRepository.save(card);
                    auditService.log(admin, "CARD_UPDATED", "card", id, null);
                    UserRef user = userRefRepository.findById(card.getUserId()).orElse(null);
                    BigDecimal balance = userAccountRepository.findByUserId(card.getUserId())
                            .map(UserAccount::getBalance).orElse(BigDecimal.ZERO);
                    return ResponseEntity.ok(toDto(card, user, balance));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /**
     * تغيير حالة البطاقة (مثلاً جعلها "موقوفة" أو "ضائعة").
     */
    @PatchMapping("/cards/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<CardDto> updateStatus(@PathVariable Long id,
                                                 @Valid @RequestBody CardStatusRequest request,
                                                 @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        return cardRepository.findById(id)
                .map(card -> {
                    card.setStatus(request.status());
                    cardRepository.save(card);
                    String details = "status → " + request.status();
                    auditService.log(admin, "CARD_STATUS_UPDATED", "card", id, details);
                    UserRef user = userRefRepository.findById(card.getUserId()).orElse(null);
                    BigDecimal balance = userAccountRepository.findByUserId(card.getUserId())
                            .map(UserAccount::getBalance).orElse(BigDecimal.ZERO);
                    return ResponseEntity.ok(toDto(card, user, balance));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    /** Uses deposit (account) balance when balanceFromAccount is non-null; otherwise card's stored balanceOrLimit. */
    private CardDto toDto(Card c, UserRef user, BigDecimal balanceFromAccount) {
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

    private IssueCardResponseDto toIssueResponse(Card c, UserRef user, BigDecimal balance, String cardNumber, String cvc) {
        String userName = user != null ? user.getFullName() : "User #" + c.getUserId();
        return new IssueCardResponseDto(
                c.getId(),
                c.getUserId(),
                userName,
                c.getType(),
                c.getLast4(),
                c.getExpiry(),
                c.getStatus(),
                balance != null ? balance : BigDecimal.ZERO,
                cardNumber,
                cvc
        );
    }
}
