package com.attijari.tijauth.dto;

import java.time.Instant;

public class AuditLogDto {

    private Long id;
    private String adminAuthenticator;
    private String action;
    private String entityType;
    private Long entityId;
    private String details;
    private Instant createdAt;

    public AuditLogDto() {
    }

    public AuditLogDto(Long id, String adminAuthenticator, String action,
                       String entityType, Long entityId, String details, Instant createdAt) {
        this.id = id;
        this.adminAuthenticator = adminAuthenticator;
        this.action = action;
        this.entityType = entityType;
        this.entityId = entityId;
        this.details = details;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getAdminAuthenticator() {
        return adminAuthenticator;
    }

    public void setAdminAuthenticator(String adminAuthenticator) {
        this.adminAuthenticator = adminAuthenticator;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getEntityType() {
        return entityType;
    }

    public void setEntityType(String entityType) {
        this.entityType = entityType;
    }

    public Long getEntityId() {
        return entityId;
    }

    public void setEntityId(Long entityId) {
        this.entityId = entityId;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}
