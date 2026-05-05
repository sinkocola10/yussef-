package com.attijari.tijauth.controller;

import com.attijari.tijauth.dto.LoginRequest;
import com.attijari.tijauth.dto.LoginResponse;
import com.attijari.tijauth.dto.RegisterRequest;
import com.attijari.tijauth.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

// هذا الكلاس يمثل "الباب الأمامي" الذي يستقبل طلبات تسجيل الدخول من المستخدمين
@RestController
@RequestMapping("/auth") // أي طلب يبدأ بـ /auth سيأتي إلى هنا
public class AuthController {

    // هنا نستدعي "عامل الخدمة" الذي سيقوم بالعمل الحقيقي مثل التحقق من كلمة المرور
    private final AuthService authService;

    // نقوم بتوصيل عامل الخدمة بالباب الأمامي عند تشغيل البرنامج
    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // هذه الدالة تعمل عندما يحاول شخص تسجيل الدخول
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        // نطلب من عامل الخدمة أن يتأكد من صحة بيانات الدخول
        LoginResponse response = authService.login(request);
        // نرد على المستخدم برسالة "نجاح" ونعطيه مفتاح الدخول (التوكن)
        return ResponseEntity.ok(response);
    }

    // هذه الدالة تعمل عندما يحاول شخص إنشاء حساب جديد
    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(@RequestBody RegisterRequest request) {
        // نطلب من عامل الخدمة أن يقوم بإنشاء الحساب الجديد
        LoginResponse response = authService.register(request);
        // نرد على المستخدم برسالة "نجاح" ونعطيه مفتاحه الجديد
        return ResponseEntity.ok(response);
    }
}
