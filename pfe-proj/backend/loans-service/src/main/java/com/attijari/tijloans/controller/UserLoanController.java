package com.attijari.tijloans.controller;

import com.attijari.tijloans.dto.*;
import com.attijari.tijloans.entity.LoanApplication;
import com.attijari.tijloans.entity.LoanDocument;
import com.attijari.tijloans.repository.LoanApplicationRepository;
import com.attijari.tijloans.repository.LoanDocumentRepository;
import com.attijari.tijloans.repository.UserRefRepository;
import com.attijari.tijloans.security.JwtUtil;
import io.jsonwebtoken.Claims;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * هذا المتحكم مسؤول عن طلبات القروض.
 * تخيل أنه مثل "قسم القروض" في البنك الذي تذهب إليه لتطلب مالاً لشراء سيارة أو منزل.
 */
@RestController
@RequestMapping("/api/user/loans")
public class UserLoanController {

    // أنواع القروض المتاحة (قرض سيارة، قرض منزل، قرض دراسة...)
    private static final Set<String> VALID_LOAN_TYPES = Set.of(
            "CREDEX", "TAKSIT", "ETUDES", "RACHAT",
            "AUTO_NEUF", "AUTO_OCCASION",
            "MELKI", "BINAA", "ARDHI", "PREMIER_LOGEMENT", "DARI_FI_BLEDI"
    );

    // أنواع الوظائف (قطاع عام، قطاع خاص، متقاعد...)
    private static final Set<String> VALID_EMPLOYMENT_TYPES = Set.of(
            "PUBLIC", "PRIVATE", "RETIREE", "LIBERAL", "TRE"
    );

    private final LoanApplicationRepository loanRepo;
    private final LoanDocumentRepository docRepo;
    private final UserRefRepository userRefRepository;
    private final JwtUtil jwtUtil;

    // تجهيز دفاتر السجلات والأدوات
    public UserLoanController(LoanApplicationRepository loanRepo,
                              LoanDocumentRepository docRepo,
                              UserRefRepository userRefRepository,
                              JwtUtil jwtUtil) {
        this.loanRepo = loanRepo;
        this.docRepo = docRepo;
        this.userRefRepository = userRefRepository;
        this.jwtUtil = jwtUtil;
    }

    /**
     * جلب قائمة بكل طلبات القروض التي قدمها المستخدم سابقاً.
     */
    @GetMapping
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<List<LoanApplicationDto>> getMyApplications(
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        Long userId = getUserId(authHeader);
        List<LoanApplication> apps = loanRepo.findByUserIdOrderBySubmittedAtDesc(userId);
        return ResponseEntity.ok(apps.stream().map(a -> toDto(a, null)).toList());
    }

    /**
     * تقديم طلب قرض جديد.
     */
    @PostMapping
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<?> createApplication(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @Valid @RequestBody LoanApplicationCreateRequest req) {

        // التأكد من أن نوع القرض ونوع الوظيفة صحيحان
        if (!VALID_LOAN_TYPES.contains(req.loanType()))
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid loan type: " + req.loanType()));
        if (!VALID_EMPLOYMENT_TYPES.contains(req.employmentType()))
            return ResponseEntity.badRequest().body(Map.of("message", "Invalid employment type: " + req.employmentType()));

        Long userId = getUserId(authHeader);
        
        // تعبئة بيانات الطلب الجديد (المبلغ، المدة، الهدف من القرض...)
        LoanApplication app = new LoanApplication();
        app.setUserId(userId);
        app.setLoanType(req.loanType());
        app.setAmountRequested(req.amountRequested());
        app.setDurationMonths(req.durationMonths());
        app.setPurpose(req.purpose());
        app.setEmploymentType(req.employmentType());
        app.setMonthlyIncome(req.monthlyIncome());
        app.setVehicleFiscalPower(req.vehicleFiscalPower());
        app.setVehicleValue(req.vehicleValue());
        app.setStatus("DRAFT"); // يبدأ كمسودة حتى يرفق المستخدم الأوراق المطلوبة
        app = loanRepo.save(app);
        
        return ResponseEntity.ok(toDto(app, null));
    }

    /**
     * رؤية تفاصيل طلب قرض معين.
     */
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<?> getApplication(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        Long userId = getUserId(authHeader);
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        if (!app.getUserId().equals(userId))
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        
        // حساب عدد الأوراق (المستندات) المرفقة بالطلب
        int docCount = docRepo.findByLoanApplicationIdOrderByUploadedAtDesc(id).size();
        return ResponseEntity.ok(toDto(app, docCount));
    }

    /**
     * جلب قائمة بالأوراق والمستندات المرفقة بطلب القرض.
     */
    @GetMapping("/{id}/documents")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<?> getDocuments(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        Long userId = getUserId(authHeader);
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        if (!app.getUserId().equals(userId))
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        List<LoanDocument> docs = docRepo.findByLoanApplicationIdOrderByUploadedAtDesc(id);
        return ResponseEntity.ok(docs.stream().map(this::toDocDto).toList());
    }

    /**
     * رفع ورقة جديدة (مثل كشف الراتب أو صورة الهوية) وإرفاقها بطلب القرض.
     */
    @PostMapping(value = "/{id}/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<?> uploadDocument(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id,
            @RequestParam("docType") String docType,
            @RequestParam("file") MultipartFile file) throws IOException {

        Long userId = getUserId(authHeader);
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        if (!app.getUserId().equals(userId))
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        
        // لا يمكن تعديل الطلب إذا تمت الموافقة عليه أو رفضه نهائياً
        if ("APPROVED".equals(app.getStatus()) || "REJECTED".equals(app.getStatus()))
            return ResponseEntity.badRequest().body(Map.of("message", "Cannot modify a finalized application"));
        
        if (file.isEmpty())
            return ResponseEntity.badRequest().body(Map.of("message", "File is empty"));
        if (file.getSize() > 10 * 1024 * 1024)
            return ResponseEntity.badRequest().body(Map.of("message", "File exceeds 10MB limit"));

        // حفظ ملف المستند في قاعدة البيانات
        LoanDocument doc = new LoanDocument();
        doc.setLoanApplicationId(id);
        doc.setUserId(userId);
        doc.setDocType(docType);
        doc.setFileName(file.getOriginalFilename());
        doc.setFileData(file.getBytes());
        doc.setContentType(file.getContentType());
        doc = docRepo.save(doc);
        
        return ResponseEntity.ok(toDocDto(doc));
    }

    /**
     * حذف مستند مرفق بطلب القرض.
     */
    @DeleteMapping("/{id}/documents/{docId}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<?> deleteDocument(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id,
            @PathVariable Long docId) {
        Long userId = getUserId(authHeader);
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        if (!app.getUserId().equals(userId))
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        LoanDocument doc = docRepo.findById(docId).orElse(null);
        if (doc == null || !doc.getLoanApplicationId().equals(id))
            return ResponseEntity.notFound().build();
        docRepo.delete(doc);
        return ResponseEntity.noContent().build();
    }

    /**
     * إرسال الطلب بشكل نهائي للمراجعة من قبل موظفي البنك.
     */
    @PostMapping("/{id}/submit")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<?> submitApplication(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        Long userId = getUserId(authHeader);
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        if (!app.getUserId().equals(userId))
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        
        app.setStatus("PENDING"); // تغيير الحالة من "مسودة" إلى "قيد المراجعة"
        loanRepo.save(app);
        return ResponseEntity.ok(toDto(app, null));
    }

    /**
     * حذف أو إلغاء طلب القرض بالكامل.
     */
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
    public ResponseEntity<?> deleteApplication(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @PathVariable Long id) {
        Long userId = getUserId(authHeader);
        LoanApplication app = loanRepo.findById(id).orElse(null);
        if (app == null) return ResponseEntity.notFound().build();
        if (!app.getUserId().equals(userId))
            return ResponseEntity.status(403).body(Map.of("message", "Access denied"));
        
        // حذف جميع المستندات المرتبطة بالطلب أولاً
        List<LoanDocument> docs = docRepo.findByLoanApplicationIdOrderByUploadedAtDesc(id);
        docRepo.deleteAll(docs);
        // ثم حذف الطلب نفسه
        loanRepo.delete(app);
        
        return ResponseEntity.noContent().build();
    }

    // دالة مساعدة لمعرفة من هو المستخدم من خلال التوكن
    private Long getUserId(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer "))
            throw new IllegalStateException("No token");
        Claims claims = jwtUtil.parseToken(authHeader.substring(7));
        return Long.parseLong(claims.getSubject());
    }

    // دالة لتحويل بيانات القرض إلى شكل مبسط للعرض
    private LoanApplicationDto toDto(LoanApplication a, Integer docCount) {
        String userName = userRefRepository.findById(a.getUserId())
                .map(u -> u.getFullName()).orElse(null);
        int dc = docCount != null ? docCount :
                docRepo.findByLoanApplicationIdOrderByUploadedAtDesc(a.getId()).size();
        return new LoanApplicationDto(
                a.getId(), a.getUserId(), userName, a.getLoanType(),
                a.getAmountRequested(), a.getDurationMonths(), a.getPurpose(),
                a.getEmploymentType(), a.getMonthlyIncome(),
                a.getVehicleFiscalPower(), a.getVehicleValue(), a.getPropertyValue(),
                a.getStatus(), a.getAdminNotes(), a.getSubmittedAt(), a.getUpdatedAt(), dc
        );
    }

    // دالة لتحويل بيانات المستند إلى شكل مبسط للعرض
    private LoanDocumentDto toDocDto(LoanDocument d) {
        return new LoanDocumentDto(d.getId(), d.getLoanApplicationId(),
                d.getDocType(), d.getFileName(), d.getContentType(), d.getUploadedAt());
    }
}
