package com.attijari.tijloans.controller;

import com.attijari.tijloans.dto.*;
import com.attijari.tijloans.entity.LoanApplication;
import com.attijari.tijloans.entity.LoanDocument;
import com.attijari.tijloans.repository.LoanApplicationRepository;
import com.attijari.tijloans.repository.LoanDocumentRepository;
import com.attijari.tijloans.repository.UserRefRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/api/admin/loans")
public class AdminLoanController {

    private static final Set<String> VALID_STATUSES = Set.of("PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED");

    private final LoanApplicationRepository loanRepo;
    private final LoanDocumentRepository docRepo;
    private final UserRefRepository userRefRepository;

    public AdminLoanController(LoanApplicationRepository loanRepo,
                               LoanDocumentRepository docRepo,
                               UserRefRepository userRefRepository) {
        this.loanRepo = loanRepo;
        this.docRepo = docRepo;
        this.userRefRepository = userRefRepository;
    }

    // ─────────────────────────────────────────────
    //  GET /api/admin/loans  — list all applications
    // ─────────────────────────────────────────────
    @GetMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE')")
    public ResponseEntity<List<LoanApplicationDto>> getAllApplications() {
        List<LoanApplication> apps = loanRepo.findAllByOrderBySubmittedAtDesc();
        return ResponseEntity.ok(apps.stream().map(this::toDto).toList());
    }

    // ─────────────────────────────────────────────
    //  GET /api/admin/loans/{id}
    // ─────────────────────────────────────────────
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE')")
    public ResponseEntity<?> getApplication(@PathVariable Long id) {
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(toDto(app));
    }

    // ─────────────────────────────────────────────
    //  GET /api/admin/loans/{id}/documents  — list docs
    // ─────────────────────────────────────────────
    @GetMapping("/{id}/documents")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE')")
    public ResponseEntity<?> getDocuments(@PathVariable Long id) {
        if (!loanRepo.existsById(id)) return ResponseEntity.notFound().build();
        List<LoanDocument> docs = docRepo.findByLoanApplicationIdOrderByUploadedAtDesc(id);
        return ResponseEntity.ok(docs.stream().map(this::toDocDto).toList());
    }

    // ─────────────────────────────────────────────
    //  GET /api/admin/loans/{id}/documents/{docId}/download
    // ─────────────────────────────────────────────
    @GetMapping("/{id}/documents/{docId}/download")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE')")
    public ResponseEntity<byte[]> downloadDocument(
            @PathVariable Long id,
            @PathVariable Long docId) {
        LoanDocument doc = docRepo.findById(docId).orElse(null);
        if (doc == null || !doc.getLoanApplicationId().equals(id))
            return ResponseEntity.notFound().build();
        String ct = doc.getContentType() != null ? doc.getContentType() : "application/octet-stream";
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(ct))
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFileName() + "\"")
                .body(doc.getFileData());
    }

    // ─────────────────────────────────────────────
    //  PATCH /api/admin/loans/{id}/status
    // ─────────────────────────────────────────────
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'CHEF_AGENCE', 'CHARGE')")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody LoanApplicationUpdateStatusRequest req) {
        if (!VALID_STATUSES.contains(req.status()))
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid status: " + req.status()));
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        app.setStatus(req.status());
        if (req.adminNotes() != null) app.setAdminNotes(req.adminNotes());
        app = loanRepo.save(app);
        return ResponseEntity.ok(toDto(app));
    }

    // ─── helpers ───────────────────────────────────

    private LoanApplicationDto toDto(LoanApplication a) {
        String userName = userRefRepository.findById(a.getUserId())
                .map(u -> u.getFullName()).orElse(null);
        int docCount = docRepo.findByLoanApplicationIdOrderByUploadedAtDesc(a.getId()).size();
        return new LoanApplicationDto(
                a.getId(), a.getUserId(), userName, a.getLoanType(),
                a.getAmountRequested(), a.getDurationMonths(), a.getPurpose(),
                a.getEmploymentType(), a.getMonthlyIncome(),
                a.getVehicleFiscalPower(), a.getVehicleValue(), a.getPropertyValue(),
                a.getStatus(), a.getAdminNotes(), a.getSubmittedAt(), a.getUpdatedAt(), docCount
        );
    }

    private LoanDocumentDto toDocDto(LoanDocument d) {
        return new LoanDocumentDto(d.getId(), d.getLoanApplicationId(),
                d.getDocType(), d.getFileName(), d.getContentType(), d.getUploadedAt());
    }
}
