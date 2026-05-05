package com.attijari.tijtransfers.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class UserRef {

    @Id
    private Long id;

    @Column(name = "first_name", length = 100)
    private String firstName;

    @Column(name = "last_name", length = 100)
    private String lastName;

    @Column(length = 100)
    private String authenticator;

    @Column(length = 20)
    private String role;

    @Column(name = "master_agency_id")
    private Long masterAgencyId;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getFirstName() { return firstName; }
    public void setFirstName(String firstName) { this.firstName = firstName; }
    public String getLastName() { return lastName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public String getAuthenticator() { return authenticator; }
    public void setAuthenticator(String authenticator) { this.authenticator = authenticator; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
    public Long getMasterAgencyId() { return masterAgencyId; }
    public void setMasterAgencyId(Long masterAgencyId) { this.masterAgencyId = masterAgencyId; }

    public String getFullName() {
        if (firstName != null && lastName != null) return firstName + " " + lastName;
        if (firstName != null) return firstName;
        if (lastName != null) return lastName;
        return "User #" + id;
    }
}
