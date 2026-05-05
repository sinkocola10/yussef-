package com.attijari.tijapi.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalTime;

@Entity
@Table(name = "saving_plans")
public class SavingPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "saving_plans_seq")
    @SequenceGenerator(name = "saving_plans_seq", sequenceName = "saving_plans_seq", allocationSize = 1)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "name", nullable = false, length = 255)
    private String name;

    @Column(name = "monthly_saving", nullable = false, precision = 19, scale = 2)
    private BigDecimal monthlySaving = BigDecimal.ZERO;

    @Column(name = "current_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal currentAmount = BigDecimal.ZERO;

    @Column(name = "target_amount", nullable = false, precision = 19, scale = 2)
    private BigDecimal targetAmount = BigDecimal.ZERO;

    @Column(name = "period_type", length = 20)
    private String periodType;

    @Column(name = "period_interval")
    private Integer periodInterval;

    @Column(name = "amount_per_period", precision = 19, scale = 2)
    private BigDecimal amountPerPeriod;

    @Column(name = "currency", length = 3)
    private String currency = "TND";

    @Column(name = "auto_debit_enabled", nullable = false)
    private Boolean autoDebitEnabled = false;

    @Column(name = "debit_time")
    private LocalTime debitTime;

    @Column(name = "debit_day_of_week")
    private Integer debitDayOfWeek;

    @Column(name = "debit_day_of_month")
    private Integer debitDayOfMonth;

    @Column(name = "next_debit_at")
    private Instant nextDebitAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public BigDecimal getMonthlySaving() {
        return monthlySaving;
    }

    public void setMonthlySaving(BigDecimal monthlySaving) {
        this.monthlySaving = monthlySaving;
    }

    public BigDecimal getCurrentAmount() {
        return currentAmount;
    }

    public void setCurrentAmount(BigDecimal currentAmount) {
        this.currentAmount = currentAmount;
    }

    public BigDecimal getTargetAmount() {
        return targetAmount;
    }

    public void setTargetAmount(BigDecimal targetAmount) {
        this.targetAmount = targetAmount;
    }

    public String getPeriodType() { return periodType; }
    public void setPeriodType(String periodType) { this.periodType = periodType; }

    public Integer getPeriodInterval() { return periodInterval; }
    public void setPeriodInterval(Integer periodInterval) { this.periodInterval = periodInterval; }

    public BigDecimal getAmountPerPeriod() { return amountPerPeriod; }
    public void setAmountPerPeriod(BigDecimal amountPerPeriod) { this.amountPerPeriod = amountPerPeriod; }

    public String getCurrency() { return currency; }
    public void setCurrency(String currency) { this.currency = currency; }

    public Boolean getAutoDebitEnabled() { return autoDebitEnabled; }
    public void setAutoDebitEnabled(Boolean autoDebitEnabled) { this.autoDebitEnabled = autoDebitEnabled; }

    public LocalTime getDebitTime() { return debitTime; }
    public void setDebitTime(LocalTime debitTime) { this.debitTime = debitTime; }

    public Integer getDebitDayOfWeek() { return debitDayOfWeek; }
    public void setDebitDayOfWeek(Integer debitDayOfWeek) { this.debitDayOfWeek = debitDayOfWeek; }

    public Integer getDebitDayOfMonth() { return debitDayOfMonth; }
    public void setDebitDayOfMonth(Integer debitDayOfMonth) { this.debitDayOfMonth = debitDayOfMonth; }

    public Instant getNextDebitAt() { return nextDebitAt; }
    public void setNextDebitAt(Instant nextDebitAt) { this.nextDebitAt = nextDebitAt; }
}
