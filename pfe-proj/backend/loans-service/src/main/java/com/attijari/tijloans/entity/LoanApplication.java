package com.attijari.tijloans.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;

/**
 * هذا الملف يمثل "طلب قرض".
 * تخيل أنه "استمارة" يملأها الشخص الذي يريد اقتراض المال من البنك لشراء سيارة أو منزل.
 */
@Entity
@Table(name = "loan_applications")
public class LoanApplication {

    // رقم الطلب الفريد
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "loan_app_seq")
    @SequenceGenerator(name = "loan_app_seq", sequenceName = "loan_app_seq", allocationSize = 1)
    private Long id;

    // الشخص الذي قدم الطلب (رقم المستخدم)
    @Column(name = "user_id", nullable = false)
    private Long userId;

    /**
     * نوع القرض المطلوب (مثلاً: قرض سيارة، قرض دراسة، قرض منزل).
     */
    @Column(name = "loan_type", nullable = false, length = 30)
    private String loanType;

    // المبلغ الذي يطلبه المستخدم من البنك
    @Column(name = "amount_requested", nullable = false, precision = 19, scale = 2)
    private BigDecimal amountRequested;

    // المدة التي سيستغرقها المستخدم لإرجاع المال (بالأشهر)
    @Column(name = "duration_months", nullable = false)
    private Integer durationMonths;

    // سبب القرض (مثلاً: شراء أثاث للمنزل)
    @Column(name = "purpose", length = 500)
    private String purpose;

    /**
     * طبيعة عمل المستخدم (مثلاً: موظف في القطاع العام، قطاع خاص، أو متقاعد).
     */
    @Column(name = "employment_type", nullable = false, length = 30)
    private String employmentType;

    // الدخل الشهري للمستخدم (الراتب)
    @Column(name = "monthly_income", nullable = false, precision = 19, scale = 2)
    private BigDecimal monthlyIncome;

    // معلومات خاصة بقروض السيارات (قوة محرك السيارة)
    @Column(name = "vehicle_fiscal_power")
    private Integer vehicleFiscalPower;

    // قيمة السيارة التي يريد شراءها
    @Column(name = "vehicle_value", precision = 19, scale = 2)
    private BigDecimal vehicleValue;

    // قيمة العقار (في حال كان قرضاً عقارياً)
    @Column(name = "property_value", precision = 19, scale = 2)
    private BigDecimal propertyValue;

    /**
     * حالة الطلب: في الانتظار (PENDING)، قيد المراجعة (UNDER_REVIEW)، مقبول (APPROVED)، أو مرفوض (REJECTED).
     */
    @Column(name = "status", nullable = false, length = 20)
    private String status = "PENDING";

    // ملاحظات يكتبها موظف البنك عن هذا الطلب
    @Column(name = "admin_notes", length = 1000)
    private String adminNotes;

    // وقت تقديم الطلب
    @Column(name = "submitted_at", nullable = false, updatable = false)
    private Instant submittedAt;

    // آخر وقت تم فيه تحديث بيانات الطلب
    @Column(name = "updated_at")
    private Instant updatedAt;

    @PrePersist
    protected void onCreate() {
        submittedAt = Instant.now();
        updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = Instant.now();
    }

    // دوال الجلب والتعيين (Getters and Setters)
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getLoanType() { return loanType; }
    public void setLoanType(String loanType) { this.loanType = loanType; }
    public BigDecimal getAmountRequested() { return amountRequested; }
    public void setAmountRequested(BigDecimal amountRequested) { this.amountRequested = amountRequested; }
    public Integer getDurationMonths() { return durationMonths; }
    public void setDurationMonths(Integer durationMonths) { this.durationMonths = durationMonths; }
    public String getPurpose() { return purpose; }
    public void setPurpose(String purpose) { this.purpose = purpose; }
    public String getEmploymentType() { return employmentType; }
    public void setEmploymentType(String employmentType) { this.employmentType = employmentType; }
    public BigDecimal getMonthlyIncome() { return monthlyIncome; }
    public void setMonthlyIncome(BigDecimal monthlyIncome) { this.monthlyIncome = monthlyIncome; }
    public Integer getVehicleFiscalPower() { return vehicleFiscalPower; }
    public void setVehicleFiscalPower(Integer vehicleFiscalPower) { this.vehicleFiscalPower = vehicleFiscalPower; }
    public BigDecimal getVehicleValue() { return vehicleValue; }
    public void setVehicleValue(BigDecimal vehicleValue) { this.vehicleValue = vehicleValue; }
    public BigDecimal getPropertyValue() { return propertyValue; }
    public void setPropertyValue(BigDecimal propertyValue) { this.propertyValue = propertyValue; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
