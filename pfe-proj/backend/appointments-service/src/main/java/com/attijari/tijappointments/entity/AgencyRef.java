package com.attijari.tijappointments.entity;

import jakarta.persistence.*;

/**
 * Read-only reference to agencies table (owned by tij-auth).
 * Used for user context (master agency).
 */
@Entity
@Table(name = "agencies")
public class AgencyRef {

    @Id
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "governorate_code", nullable = false, length = 10)
    private String governorateCode;

    @Column(length = 500)
    private String address;

    public Long getId() {
        return id;
    }

    public String getCode() {
        return code;
    }

    public String getName() {
        return name;
    }

    public String getGovernorateCode() {
        return governorateCode;
    }

    public String getAddress() {
        return address;
    }
}

