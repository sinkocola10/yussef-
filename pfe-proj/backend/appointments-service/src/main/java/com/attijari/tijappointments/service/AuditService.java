package com.attijari.tijappointments.service;

import com.attijari.tijappointments.entity.AuditLog;
import com.attijari.tijappointments.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(String adminAuthenticator, String action, String entityType,
                    Long entityId, String details) {
        AuditLog log = new AuditLog();
        log.setAdminAuthenticator(adminAuthenticator != null ? adminAuthenticator : "unknown");
        log.setAction(action);
        log.setEntityType(entityType);
        log.setEntityId(entityId);
        log.setDetails(details != null && details.length() > 500 ? details.substring(0, 500) : details);
        auditLogRepository.save(log);
    }
}

