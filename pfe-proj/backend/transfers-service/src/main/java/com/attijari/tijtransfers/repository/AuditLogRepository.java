package com.attijari.tijtransfers.repository;

import com.attijari.tijtransfers.entity.AuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {}
