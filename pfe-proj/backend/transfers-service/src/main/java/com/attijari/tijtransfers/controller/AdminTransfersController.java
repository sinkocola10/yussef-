package com.attijari.tijtransfers.controller;

import com.attijari.tijtransfers.dto.AdminTransferDto;
import com.attijari.tijtransfers.entity.Transfer;
import com.attijari.tijtransfers.entity.UserRef;
import com.attijari.tijtransfers.repository.TransferRepository;
import com.attijari.tijtransfers.repository.UserRefRepository;
import com.attijari.tijtransfers.service.AuditService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * هذا المتحكم مخصص لمدير البنك (Admin).
 * وظيفته مراقبة "كل عمليات التحويل" التي تجري في البنك للتأكد من سلامتها.
 */
@RestController
@RequestMapping("/api/admin")
public class AdminTransfersController {

    // الأدوات اللازمة للبحث في سجلات التحويلات والمستخدمين والمراقبة
    private final TransferRepository transferRepository;
    private final UserRefRepository userRefRepository;
    private final AuditService auditService;

    public AdminTransfersController(TransferRepository transferRepository,
                                    UserRefRepository userRefRepository,
                                    AuditService auditService) {
        this.transferRepository = transferRepository;
        this.userRefRepository = userRefRepository;
        this.auditService = auditService;
    }

    /**
     * جلب قائمة كاملة بكل التحويلات التي تمت بين جميع الزبائن.
     */
    @GetMapping("/transfers")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<List<AdminTransferDto>> listTransfers(
            @AuthenticationPrincipal UserDetails userDetails) {
        // معرفة من هو المدير الذي يطلب رؤية القائمة
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        
        // جلب كل التحويلات مرتبة من الأحدث إلى الأقدم
        List<Transfer> list = transferRepository.findAllByOrderByCreatedAtDesc();
        
        // جلب معلومات المستخدمين لكي نعرف أسماء المرسلين والمستقبلين
        Map<Long, UserRef> users = userRefRepository.findAll().stream().collect(Collectors.toMap(UserRef::getId, u -> u));
        
        // تحويل البيانات لشكل تقرير مفصل (AdminTransferDto)
        List<AdminTransferDto> dtos = list.stream()
                .map(t -> {
                    UserRef from = users.get(t.getFromUserId());
                    UserRef to = users.get(t.getToUserId());
                    String fromName = from != null ? from.getFullName() : "User #" + t.getFromUserId();
                    String toName = to != null ? to.getFullName() : "User #" + t.getToUserId();
                    String createdAt = t.getCreatedAt() != null ? t.getCreatedAt().toString() : null;
                    return new AdminTransferDto(t.getId(), t.getFromUserId(), fromName, t.getToUserId(), toName, t.getAmount(), t.getReference(), createdAt);
                })
                .toList();
        
        // تسجيل أن المدير "فلان" قام بالاطلاع على قائمة التحويلات للرقابة
        auditService.log(admin, "TRANSFERS_LIST_VIEWED", "transfer", null, null);
        
        return ResponseEntity.ok(dtos);
    }
}
