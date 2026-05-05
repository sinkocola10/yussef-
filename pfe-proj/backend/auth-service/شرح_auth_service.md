# دليل شامل لفهم خدمة المصادقة (Auth-Service)

مرحباً بك! بما أنك مبرمج جديد وتود فهم هذا المشروع، فقد تم إعداد هذا الملف خصيصاً لك. سنقوم هنا بشرح خدمة الـ `auth-service` (خدمة المصادقة) بالتفصيل الممل، وسنمر على الكود سطرًا بسطر لتفهم كيف تعمل الأمور من الداخل.

## 1. ما هي الـ Auth-Service؟
في أي تطبيق حديث يعتمد على المعمارية المصغرة (Microservices)، تعتبر الـ `auth-service` هي "حارس البوابة". وظيفتها الأساسية هي:
- **تسجيل الدخول (Login):** التأكد من أن اسم المستخدم (Authenticator) وكلمة المرور صحيحان.
- **إنشاء الحسابات (Register):** إضافة مستخدمين جدد إلى النظام.
- **إصدار التوكن (JWT Token):** عند نجاح تسجيل الدخول، تُصدر الخدمة مفتاحاً (Token) يُستخدم في كل الطلبات المستقبلية لإثبات هوية المستخدم دون الحاجة لإدخال كلمة المرور في كل مرة.

---

## 2. هيكل مجلد المشروع (Architecture)
ينقسم الكود في Spring Boot إلى عدة طبقات (Layers) لتنظيم العمل:
- **Entity:** تمثل الجداول في قاعدة البيانات (مثل `User`).
- **Repository:** مسؤولة عن التحدث مع قاعدة البيانات (جلب، إضافة، تعديل).
- **Service:** تحتوي على "المنطق البرمجي" (Business Logic)، مثل التحقق من صحة كلمة المرور وإصدار التوكن.
- **Controller:** نقطة استقبال الطلبات من الـ Frontend (مثل تطبيق الويب أو الموبايل) وتوجيهها للـ Service.
- **Security / Config:** تحتوي على إعدادات الأمان وكيفية توليد الـ JWT.
- **DTO (Data Transfer Object):** كائنات بسيطة تُستخدم لنقل البيانات بين الـ Frontend والـ Backend (مثل `LoginRequest`).

---

## 3. شرح الكود سطرًا بسطر لأهم الملفات

### أ. ملف `AuthController.java` (المتحكم)
هذا الملف يستقبل طلبات تسجيل الدخول والتسجيل من الخارج.

```java
1: package com.attijari.tijauth.controller;
// تحديد مسار المجلد الذي يوجد به هذا الملف.

3-8: import ...
// استيراد (إحضار) الكلاسات الأخرى التي يحتاجها هذا الملف ليعمل.

10: @RestController
// نخبر Spring Boot أن هذا الكلاس هو "متحكم" يعيد البيانات بصيغة JSON.

11: @RequestMapping("/auth")
// أي رابط (URL) يبدأ بـ /auth سيتم توجيهه إلى هذا الكلاس.

12: public class AuthController {
// بداية تعريف الكلاس.

14:     private final AuthService authService;
// تعريف متغير من نوع AuthService لنستطيع استخدام وظائف الـ Service.

16:     public AuthController(AuthService authService) {
17:         this.authService = authService;
18:     }
// الـ Constructor: Spring Boot يقوم تلقائيًا بحقن (Inject) الـ AuthService هنا.

20:     @PostMapping("/login")
// هذا الدالة ستعمل عندما يأتي طلب من نوع POST على الرابط /auth/login.

21:     public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
// دالة تستقبل بيانات الدخول (request) المحولة من JSON، وتعيد استجابة تحتوي على LoginResponse.

22:         LoginResponse response = authService.login(request);
// نرسل الطلب إلى طبقة Service لتقوم بالعمل الحقيقي وتعيد لنا النتيجة.

23:         return ResponseEntity.ok(response);
// نُعيد النتيجة (التوكن وبيانات المستخدم) إلى الـ Frontend مع حالة نجاح (HTTP 200 OK).
24:     }
```

### ب. ملف `AuthService.java` (المنطق البرمجي)
هنا يحدث العمل الحقيقي، كالبحث في قاعدة البيانات والتحقق من كلمة المرور.

```java
31:     public LoginResponse login(LoginRequest request) {
// دالة تسجيل الدخول التي تستقبل بيانات الطلب.

32:         User user = userRepository.findByAuthenticator(request.getAuthenticator())
33:                 .orElseThrow(() -> new IllegalArgumentException("Invalid authenticator or password"));
// نبحث عن المستخدم في قاعدة البيانات بواسطة اسم المستخدم (Authenticator).
// إذا لم نجده، نطلق خطأ (Exception) برسالة "بيانات غير صالحة".

34:         if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
35:             throw new IllegalArgumentException("Invalid authenticator or password");
36:         }
// نقارن كلمة المرور المُدخلة بكلمة المرور المُشفرة والمخزنة في قاعدة البيانات باستخدام passwordEncoder.
// إذا لم تتطابق، نطلق خطأ.

37:         if (AdminRole.isAdminRole(user.getRole())) {
38:             auditService.log(user.getAuthenticator(), "ADMIN_LOGIN", null, null, null);
39:         }
// إذا كان المستخدم "مدير" (Admin)، نقوم بتسجيل هذه العملية في سجل التدقيق (Audit Log) لأغراض المراقبة والأمان.

40:         String token = jwtUtil.generateToken(user.getId(), user.getAuthenticator(), user.getRole());
// نقوم بتوليد التوكن (JWT) باستخدام الـ ID واسم المستخدم والصلاحية (Role).

41:         String masterAgencyName = user.getMasterAgency() != null ? user.getMasterAgency().getName() : null;
// نجلب اسم الوكالة التابع لها المستخدم إن وجدت.

42-53:         LoginResponse.UserDto userDto = new LoginResponse.UserDto( ... );
// نقوم بإنشاء كائن يحتوي على بيانات المستخدم التي سنرسلها للـ Frontend (بدون كلمة المرور طبعاً).

54:         return new LoginResponse(token, jwtUtil.getExpirationMs(), userDto);
// نُعيد التوكن مع مدة صلاحيته وبيانات المستخدم.
55:     }
```

### ج. ملف `User.java` (نموذج البيانات - Entity)
هذا الملف يمثل كيف يبدو جدول المستخدمين في قاعدة البيانات.

```java
8: @Entity
// يخبر إطار العمل JPA أن هذا الكلاس يمثل جدولاً في قاعدة البيانات.

9: @Getter
10: @Setter
// أوامر مكتبة Lombok لتوليد دوال الجلب والتعيين (getters and setters) تلقائيًا لتوفير كتابة الكود.

11: @Table(name = "users")
// تحديد اسم الجدول في قاعدة البيانات ليكون "users".

14:     @Id
// تحديد أن المتغير التالي هو المفتاح الأساسي (Primary Key) للجدول.

15:     @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "users_seq")
// تحديد أن قيمة الـ ID سيتم توليدها تلقائيًا بتسلسل من قاعدة البيانات.

17:     private Long id;
// معرف المستخدم الفريد.

19:     @Column(nullable = false, unique = true, length = 50)
20:     private String authenticator;
// حقل "اسم المستخدم"، لا يمكن أن يكون فارغاً، ويجب أن يكون فريداً (لا يتكرر).

22:     @Column(name = "password_hash", nullable = false)
23:     private String passwordHash;
// حقل "كلمة المرور"، يتم تخزينها مشفرة (Hash) وليس كنص عادي لحماية البيانات.
```

---

## 4. أسئلة محتملة وإجاباتها (للتعلم والمقابلات)

**س1: لماذا نستخدم `DTO` (مثل `LoginRequest`) بدلاً من استخدام كلاس `User` مباشرة لاستقبال البيانات؟**
> **الإجابة:** لأسباب أمنية ولتنظيم البيانات. كلاس `User` يمثل كل ما في قاعدة البيانات (بما في ذلك كلمة المرور المشفرة وبيانات حساسة أخرى). الـ `DTO` يمثل فقط البيانات التي نحتاجها من الـ Frontend أو التي نريد إرسالها إليه، مما يمنع تسريب بيانات غير مرغوب فيها أو تحديث حقول لا يجب للمستخدم تعديلها.

**س2: ما هو الـ `JWT` (JSON Web Token) ولماذا نستخدمه؟**
> **الإجابة:** هو معيار آمن لنقل المعلومات ككائن JSON. بعد تسجيل الدخول بنجاح، يأخذ المستخدم هذا الـ Token ويضعه في كل طلب قادم (في الهيدر Header). الخادم يتحقق من صحة هذا التوكن (أنه لم يتم العبث به وأنه لم تنته صلاحيته) ليتأكد من هوية المستخدم دون الحاجة للرجوع إلى قاعدة البيانات في كل مرة للتأكد من كلمة المرور.

**س3: في دالة الـ Login، لماذا لا نخبر المستخدم تحديداً إذا كان "اسم المستخدم" هو الخطأ أم "كلمة المرور" هي الخطأ؟ (الكود يقول Invalid authenticator or password في كلتا الحالتين)**
> **الإجابة:** هذا إجراء أمني معروف. إذا أخبرنا المهاجم بأن "اسم المستخدم صحيح ولكن كلمة المرور خاطئة"، فسيعرف أن هذا المستخدم موجود فعلاً في النظام وسيركز هجومه على تخمين كلمة المرور. إعطاء رسالة عامة يحمي خصوصية المستخدمين.

**س4: ما هو `passwordEncoder.matches` وكيف يعمل؟**
> **الإجابة:** عند إنشاء حساب، لا نقوم بحفظ كلمة المرور كما هي (مثل 123456)، بل نقوم بتشفيرها (Hashing) باستخدام خوارزميات مثل BCrypt لتصبح سلسلة معقدة. دالة `matches` تأخذ كلمة المرور العادية التي أدخلها المستخدم، تقوم بتشفيرها بنفس الطريقة، ثم تقارن النتيجة مع الـ Hash المخزن في قاعدة البيانات. هذه الطريقة تمنع أي شخص (حتى مطوري قاعدة البيانات) من معرفة كلمات المرور الحقيقية للمستخدمين.

**س5: لماذا نستخدم حقن التبعية (Dependency Injection) عبر الـ Constructor في الكنترولر؟**
> **الإجابة:** عندما نمرر الـ `AuthService` عبر الـ Constructor (كما في سطر 16 من الـ AuthController)، فإننا نسهل عملية اختبار الكود (Unit Testing)، ونضمن أن الـ Controller لا يمكن إنشاؤه أبدًا بدون أن يكون لديه `AuthService` جاهز للعمل. هذا أفضل وأكثر أمانًا من استخدام الـ `@Autowired` مباشرة على المتغير.

---
أتمنى أن يكون هذا الشرح قد أزال الغموض عن خدمة المصادقة. يمكنك دائماً العودة إلى هذا الملف أو التعديل عليه لإضافة ملاحظاتك الشخصية أثناء رحلة تعلمك!
