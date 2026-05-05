package com.attijari.tijappointments.repository;

import com.attijari.tijappointments.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}

