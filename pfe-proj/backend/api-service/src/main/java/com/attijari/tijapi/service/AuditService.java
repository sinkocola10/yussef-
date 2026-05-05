package com.attijari.tijapi.service;

import com.attijari.tijapi.entity.AuditLog;
import com.attijari.tijapi.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

/**
 * هذه الخدمة تشبه "دفتر الملاحظات الخاص بالمراقب".
 * وظيفتها تسجيل كل حركة يقوم بها المدير (Admin) لكي نتمكن من مراجعتها لاحقاً والتأكد من أمان النظام.
 */
@Service
public class AuditService {

    private final AuditLogRepository auditLogRepository;

    public AuditService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    /**
     * هذه الدالة تقوم بكتابة سطر جديد في دفتر الملاحظات.
     * تسجل: من فعل الحركة، ما هي الحركة، وعلى أي شيء تمت، وما هي التفاصيل.
     */
    public void log(String adminAuthenticator, String action, String entityType,
                    Long entityId, String details) {
        AuditLog log = new AuditLog();
        log.setAdminAuthenticator(adminAuthenticator != null ? adminAuthenticator : "unknown"); // من فعل هذا؟
        log.setAction(action); // ما هو الفعل؟ (مثلاً: حذف، إضافة)
        log.setEntityType(entityType); // على ماذا تم الفعل؟ (مثلاً: بطاقة بنكية)
        log.setEntityId(entityId); // رقم الشيء الذي تم عليه الفعل
        log.setDetails(details != null && details.length() > 500 ? details.substring(0, 500) : details); // تفاصيل إضافية
        
        // حفظ السجل في قاعدة البيانات
        auditLogRepository.save(log);
    }
}
