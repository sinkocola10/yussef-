package com.attijari.tijloans.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "loan_documents")
public class LoanDocument {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "loan_doc_seq")
    @SequenceGenerator(name = "loan_doc_seq", sequenceName = "loan_doc_seq", allocationSize = 1)
    private Long id;

    @Column(name = "loan_application_id", nullable = false)
    private Long loanApplicationId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    /**
     * Document type: CIN, PAY_STUB, WORK_CERTIFICATE, BANK_STATEMENT,
     *                UTILITY_BILL, TITLE_DEED, PROMISE_OF_SALE,
     *                BUILDING_PERMIT, TECHNICAL_ESTIMATE, PROFORMA_INVOICE,
     *                CARTE_GRISE, TECHNICAL_REPORT, ENROLLMENT_CERTIFICATE,
     *                PENSION_CERTIFICATE, TAX_LICENSE, PROFESSIONAL_CARD,
     *                INCOME_DECLARATION, FOREIGN_PAY_STUB, FOREIGN_BANK_STATEMENT
     */
    @Column(name = "doc_type", nullable = false, length = 50)
    private String docType;

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Lob
    @Column(name = "file_data", nullable = false)
    private byte[] fileData;

    @Column(name = "content_type", length = 100)
    private String contentType;

    @Column(name = "uploaded_at", nullable = false, updatable = false)
    private Instant uploadedAt;

    @PrePersist
    protected void onCreate() {
        uploadedAt = Instant.now();
    }

    // Getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getLoanApplicationId() { return loanApplicationId; }
    public void setLoanApplicationId(Long loanApplicationId) { this.loanApplicationId = loanApplicationId; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getDocType() { return docType; }
    public void setDocType(String docType) { this.docType = docType; }
    public String getFileName() { return fileName; }
    public void setFileName(String fileName) { this.fileName = fileName; }
    public byte[] getFileData() { return fileData; }
    public void setFileData(byte[] fileData) { this.fileData = fileData; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public Instant getUploadedAt() { return uploadedAt; }
    public void setUploadedAt(Instant uploadedAt) { this.uploadedAt = uploadedAt; }
}
