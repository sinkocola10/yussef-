package com.attijari.tijauth.dto;

import java.time.Instant;

public class UserListDto {

    private Long id;
    private String authenticator;
    private String role;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String address;
    private Long masterAgencyId;
    private String masterAgencyName;
    private String createdAt;

    public UserListDto() {
    }

    public UserListDto(Long id, String authenticator, String role,
                       String firstName, String lastName, String email, String phone, String address,
                       Long masterAgencyId, String masterAgencyName, Instant createdAt) {
        this.id = id;
        this.authenticator = authenticator;
        this.role = role;
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.address = address;
        this.masterAgencyId = masterAgencyId;
        this.masterAgencyName = masterAgencyName;
        this.createdAt = createdAt != null ? createdAt.toString() : null;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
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

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public Long getMasterAgencyId() {
        return masterAgencyId;
    }

    public void setMasterAgencyId(Long masterAgencyId) {
        this.masterAgencyId = masterAgencyId;
    }

    public String getMasterAgencyName() {
        return masterAgencyName;
    }

    public void setMasterAgencyName(String masterAgencyName) {
        this.masterAgencyName = masterAgencyName;
    }
}
