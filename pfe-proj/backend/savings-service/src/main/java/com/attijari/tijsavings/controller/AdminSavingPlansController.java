package com.attijari.tijsavings.controller;

import com.attijari.tijsavings.dto.SavingPlanDto;
import com.attijari.tijsavings.entity.SavingPlan;
import com.attijari.tijsavings.entity.UserRef;
import com.attijari.tijsavings.repository.SavingPlanRepository;
import com.attijari.tijsavings.repository.UserRefRepository;
import com.attijari.tijsavings.service.AuditService;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
public class AdminSavingPlansController {

    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HH:mm");

    private final SavingPlanRepository savingPlanRepository;
    private final UserRefRepository userRefRepository;
    private final AuditService auditService;

    public AdminSavingPlansController(SavingPlanRepository savingPlanRepository,
                                     UserRefRepository userRefRepository,
                                     AuditService auditService) {
        this.savingPlanRepository = savingPlanRepository;
        this.userRefRepository = userRefRepository;
        this.auditService = auditService;
    }

    @GetMapping("/saving-plans")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE')")
    public ResponseEntity<List<SavingPlanDto>> listSavingPlans(
            @AuthenticationPrincipal UserDetails userDetails) {
        String admin = userDetails != null ? userDetails.getUsername() : "unknown";
        List<SavingPlan> plans = savingPlanRepository.findAll(Sort.by(Sort.Direction.DESC, "id"));
        Map<Long, UserRef> usersById = userRefRepository.findAll().stream().collect(Collectors.toMap(UserRef::getId, u -> u));
        List<SavingPlanDto> dtos = plans.stream()
                .map(p -> {
                    UserRef user = usersById.get(p.getUserId());
                    String userName = user != null ? user.getFullName() : "User #" + p.getUserId();
                    String userAuthenticator = user != null ? user.getAuthenticator() : null;
                    String debitTimeStr = p.getDebitTime() != null ? p.getDebitTime().format(TIME_FORMAT) : null;
                    return new SavingPlanDto(
                            p.getId(), p.getUserId(), userName, p.getName(), p.getMonthlySaving(), p.getCurrentAmount(), p.getTargetAmount(),
                            p.getPeriodType(), p.getPeriodInterval(), p.getAmountPerPeriod(), p.getCurrency(), p.getAutoDebitEnabled(),
                            debitTimeStr, p.getDebitDayOfWeek(), p.getDebitDayOfMonth(), p.getNextDebitAt(), userAuthenticator);
                })
                .toList();
        auditService.log(admin, "SAVING_PLANS_VIEWED", "saving_plan", null, null);
        return ResponseEntity.ok(dtos);
    }
}
