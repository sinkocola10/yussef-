package com.attijari.tijtransfers.controller;

import com.attijari.tijtransfers.dto.AccountTransactionDto;
import com.attijari.tijtransfers.entity.AccountTransaction;
import com.attijari.tijtransfers.entity.UserRef;
import com.attijari.tijtransfers.repository.AccountTransactionRepository;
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

@RestController
@RequestMapping("/api/admin")
public class AdminTransactionsController {

    private final AccountTransactionRepository accountTransactionRepository;
    private final UserRefRepository userRefRepository;
    private final AuditService auditService;

    public AdminTransactionsController(AccountTransactionRepository accountTransactionRepository,
                                       UserRefRepository userRefRepository,
                                       AuditService auditService) {
        this.accountTransactionRepository = accountTransactionRepository;
        this.userRefRepository = userRefRepository;
        this.auditService = auditService;
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<List<AccountTransactionDto>> listTransactions(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        UserRef currentAdmin = userRefRepository.findByAuthenticator(admin).orElse(null);
        Long agencyId = (currentAdmin != null && "CHEF_AGENCE".equals(currentAdmin.getRole()) && currentAdmin.getMasterAgencyId() != null)
                ? currentAdmin.getMasterAgencyId() : null;

        Map<Long, UserRef> users = userRefRepository.findAll().stream().collect(Collectors.toMap(UserRef::getId, u -> u));
        List<AccountTransaction> list = accountTransactionRepository.findAllByOrderByCreatedAtDesc();
        
        if (agencyId != null) {
            list = list.stream().filter(tx -> {
                UserRef u = users.get(tx.getUserId());
                return u != null && agencyId.equals(u.getMasterAgencyId());
            }).collect(Collectors.toList());
        }

        List<AccountTransactionDto> dtos = list.stream()
                .map(tx -> {
                    UserRef user = users.get(tx.getUserId());
                    String userName = user != null ? user.getFullName() : "User #" + tx.getUserId();
                    String createdAt = tx.getCreatedAt() != null ? tx.getCreatedAt().toString() : null;
                    return new AccountTransactionDto(tx.getId(), tx.getUserId(), userName, tx.getType(), tx.getAmount(), createdAt);
                })
                .toList();
        auditService.log(admin, "TRANSACTIONS_VIEWED", "transaction", null, null);
        return ResponseEntity.ok(dtos);
    }
}
