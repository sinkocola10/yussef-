package com.attijari.tijapi.entity;

import jakarta.persistence.*;


/**
 * هذا الملف هو مرجع لمعلومات المستخدم (مثل الاسم والبريد الإلكتروني).
 * نستخدمه لنعرف "من هو الشخص" الذي نتعامل معه في العمليات المختلفة.
 * تخيل أنه "بطاقة هوية" مخزنة داخل النظام.
 */
@Entity
@Table(name = "users")
public class UserRef {

    // الرقم التعريفي الخاص بالمستخدم
    @Id
    private Long id;

    // الاسم الأول
    @Column(name = "first_name", length = 100)
    private String firstName;

    // اسم العائلة
    @Column(name = "last_name", length = 100)
    private String lastName;

    // اسم المستخدم أو المعرف الذي يدخل به للنظام
    @Column(length = 100)
    private String authenticator;

    // دور المستخدم (مثلاً: مستخدم عادي USER أو مدير ADMIN)
    @Column(length = 20)
    private String role;

    // البريد الإلكتروني للتواصل
    @Column(length = 255)
    private String email;

    // رقم الهاتف
    @Column(length = 50)
    private String phone;

    // الفرع البنكي الرئيسي الذي يتبع له هذا المستخدم
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "master_agency_id")
    private AgencyRef masterAgency;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getAuthenticator() {
        return authenticator;
    }

    public void setAuthenticator(String authenticator) {
        this.authenticator = authenticator;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    // دالة تعطينا الاسم الكامل (الاسم الأول + اللقب) بشكل جميل
    public String getFullName() {
        if (firstName != null && lastName != null) {
            return firstName + " " + lastName;
        }
        if (firstName != null) return firstName;
        if (lastName != null) return lastName;
        return "User #" + id;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public AgencyRef getMasterAgency() {
        return masterAgency;
    }

    public void setMasterAgency(AgencyRef masterAgency) {
        this.masterAgency = masterAgency;
    }
}
