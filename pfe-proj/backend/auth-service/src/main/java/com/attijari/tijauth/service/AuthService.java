package com.attijari.tijauth.service;

import com.attijari.tijauth.dto.LoginRequest;
import com.attijari.tijauth.dto.LoginResponse;
import com.attijari.tijauth.dto.RegisterRequest;
import com.attijari.tijauth.entity.AdminRole;
import com.attijari.tijauth.entity.User;
import com.attijari.tijauth.repository.UserRepository;
import com.attijari.tijauth.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

// هذا الكلاس هو "عقل" خدمة المصادقة، هنا نفكر ونتخذ القرارات
@Service
public class AuthService {

    // نحتاج هذه الأدوات لنعمل: دفتر العناوين (لقاعدة البيانات)، جهاز تشفير (لكلمة المرور)، وصانع المفاتيح (للتوكن)
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuditService auditService;

    // نقوم بتجهيز أدواتنا عند تشغيل البرنامج
    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil,
                       AuditService auditService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.auditService = auditService;
    }

    // هذه هي عملية تسجيل الدخول
    public LoginResponse login(LoginRequest request) {
        // الخطوة 1: نبحث في دفتر العناوين (قاعدة البيانات) عن اسم المستخدم
        // إذا لم نجده، نقول "اسم المستخدم أو كلمة المرور غير صحيحة"
        User user = userRepository.findByAuthenticator(request.getAuthenticator())
                .orElseThrow(() -> new IllegalArgumentException("Invalid authenticator or password"));
        
        // الخطوة 2: نقارن كلمة المرور التي أدخلها بكلمة المرور المشفرة لدينا
        // إذا لم تتطابق، نرفض دخوله
        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid authenticator or password");
        }
        
        // الخطوة 3: إذا كان المستخدم مدرباً أو مديراً (Admin)، نسجل أنه دخل للنظام في دفتر الزوار
        if (AdminRole.isAdminRole(user.getRole())) {
            auditService.log(user.getAuthenticator(), "ADMIN_LOGIN", null, null, null);
        }
        
        // الخطوة 4: نصنع له مفتاحاً سحرياً (Token) ليدخل به في المرات القادمة بدون كلمة مرور
        String token = jwtUtil.generateToken(user.getId(), user.getAuthenticator(), user.getRole());
        
        // نجمع بعض المعلومات الإضافية عنه مثل اسم فرع البنك الذي يتعامل معه
        String masterAgencyName = user.getMasterAgency() != null ? user.getMasterAgency().getName() : null;
        
        // نجهز طرداً (Dto) نضع فيه بياناته الشخصية لإرسالها له
        LoginResponse.UserDto userDto = new LoginResponse.UserDto(
                user.getId(),
                user.getAuthenticator(),
                user.getRole(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getProfilePicture(),
                masterAgencyName
        );
        
        // نسلمه المفتاح (التوكن) وطرده الذي يحتوي على بياناته
        return new LoginResponse(token, jwtUtil.getExpirationMs(), userDto);
    }

    // هذه هي عملية إنشاء حساب جديد
    public LoginResponse register(RegisterRequest request) {
        // الخطوة 1: نتأكد أولاً أن اسم المستخدم غير محجوز لشخص آخر
        if (userRepository.existsByAuthenticator(request.getAuthenticator())) {
            throw new IllegalArgumentException("Authenticator already registered");
        }
        
        // الخطوة 2: نجهز ملفاً جديداً (User) لنحفظ فيه معلوماته
        User user = new User();
        user.setAuthenticator(request.getAuthenticator());
        
        // نأخذ كلمة مروره، نشفرها (نخبئها) لكي لا يقرأها أحد، ثم نحفظها
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        
        // نعطيه صفة "مستخدم عادي" إذا لم يُحدد له صفة أخرى
        user.setRole(request.getRole() != null ? request.getRole() : "USER");
        
        // نحفظ الملف في دفتر العناوين (قاعدة البيانات)
        user = userRepository.save(user);
        
        // الخطوة 3: نصنع له مفتاحاً سحرياً (Token)
        String token = jwtUtil.generateToken(user.getId(), user.getAuthenticator(), user.getRole());
        
        // نجهز الطرد الذي يحتوي على بياناته الأساسية
        LoginResponse.UserDto userDto = new LoginResponse.UserDto(
                user.getId(),
                user.getAuthenticator(),
                user.getRole(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getAddress(),
                user.getProfilePicture(),
                null
        );
        
        // نسلمه المفتاح والبيانات
        return new LoginResponse(token, jwtUtil.getExpirationMs(), userDto);
    }
}
