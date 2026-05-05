package com.attijari.tijappointments.entity;

import jakarta.persistence.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * هذا الملف يمثل "موعداً" في البنك.
 * تخيل أنه "تذكرة" مسجل عليها متى وأين سيأتي الزبون.
 */
@Entity
@Table(name = "appointments")
public class Appointment {

    // رقم الموعد الفريد
    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "appointments_seq")
    @SequenceGenerator(name = "appointments_seq", sequenceName = "appointments_seq", allocationSize = 1)
    private Long id;

    // صاحب الموعد (رقم المستخدم)
    @Column(name = "user_id", nullable = false)
    private Long userId;

    // وقت إنشاء طلب الموعد
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    // الخدمة المطلوبة (مثلاً: فتح حساب، طلب قرض)
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "service_id", nullable = false)
    private Service service;

    // فرع البنك الذي سيذهب إليه المستخدم
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "branch_id", nullable = false)
    private Branch branch;

    // تاريخ الموعد (يوم/شهر/سنة)
    @Column(name = "appointment_date", nullable = false)
    private LocalDate date;

    // ساعة الموعد
    @Column(name = "appointment_time", nullable = false)
    private LocalTime time;

    // حالة الموعد: هل هو في الانتظار (awaiting)، تم قبوله (accepted)، أو تم رفضه (rejected)؟
    @Column(name = "appointment_status", nullable = false, length = 20)
    private String status = "awaiting";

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

    public Service getService() {
        return service;
    }

    public void setService(Service service) {
        this.service = service;
    }

    public Branch getBranch() {
        return branch;
    }

    public void setBranch(Branch branch) {
        this.branch = branch;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalTime getTime() {
        return time;
    }

    public void setTime(LocalTime time) {
        this.time = time;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    // هذه الدالة تعمل تلقائياً لتسجيل وقت إنشاء الموعد فور كتابته في قاعدة البيانات
    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}

