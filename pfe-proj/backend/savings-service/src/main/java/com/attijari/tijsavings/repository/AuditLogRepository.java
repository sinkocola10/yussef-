package com.attijari.tijsavings.repository;

import com.attijari.tijsavings.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {}
