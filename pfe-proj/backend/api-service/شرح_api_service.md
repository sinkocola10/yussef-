# دليل شامل لفهم خدمة الواجهة البرمجية الأساسية (API-Service)

مرحباً بك مرة أخرى! سنستكمل رحلتنا في فهم المشروع، والآن جاء دور الخدمة المركزية الأهم: `api-service`.

## 1. ما هي الـ API-Service؟
تعتبر هذه الخدمة (المبنية بلغة Java Spring Boot) بمثابة **قلب النظام** (Core Service) بالنسبة لبيانات المستخدم الأساسية. وظائفها الأساسية تشمل:
- تجميع سياق المستخدم (User Context): وهي نقطة النهاية (Endpoint) التي تستخدمها الـ `ai-service` لتعرف رصيد المستخدم، بطاقاته، والعمليات التي قام بها.
- إدارة الحساب البنكي الأساسي (الرصيد).
- إدارة البطاقات البنكية (Cards).
- تجميع وعرض معلومات مصغرة وموحدة (Aggregate) من خدمات أخرى (مثل جلب آخر عمليات التحويل، والمواعيد).

---

## 2. هيكل مجلد المشروع (Architecture)
نفس الهيكلة المعتادة لتطبيقات Spring Boot التي رأيناها في الـ `auth-service`:
- **Entity:** الجداول مثل `UserAccount` (الحساب)، `Card` (البطاقة)، الخ.
- **Repository:** للتواصل مع جداول قاعدة البيانات.
- **Controller:** الأهم هنا هو `UserContextController` و `UserAccountController`.

---

## 3. شرح الكود سطرًا بسطر لأهم الملفات

### أ. ملف `UserContextController.java` (مُجمّع البيانات)
هذا الملف هو الذي يُنشئ "السياق" (Context) الذي يحتاجه الذكاء الاصطناعي لفهم وضعك المالي.

```java
18: @RestController
19: @RequestMapping("/api/user")
20: public class UserContextController {
// تحديد الرابط الأساسي للمتحكم.

49:     @GetMapping("/context")
50:     @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
// هذا الرابط (GET /api/user/context) مسموح فقط لمن يمتلك صلاحية USER أو ADMIN.

51:     public ResponseEntity<UserContextDto> getContext(
52:             @RequestHeader(value = "Authorization", required = false) String authHeader) {
// نستقبل الطلب ونأخذ الـ Authorization Header (الذي يحتوي على التوكن).

53:         Long userId = getUserIdFromToken(authHeader);
// نقوم بفك تشفير التوكن لمعرفة من هو المستخدم (جلب الـ ID).

55:         UserRef userRef = userRefRepository.findByIdWithMasterAgency(userId).orElse(null);
// نجلب البيانات الأساسية للمستخدم (اسمه، وكالته).

70:         BigDecimal balance = userAccountRepository.findByUserId(userId)
71:                 .map(UserAccount::getBalance)
72:                 .orElse(BigDecimal.ZERO);
// نجلب رصيد المستخدم الحالي من قاعدة البيانات. إذا لم يكن لديه رصيد مسجل، نفترض أنه 0.

75:         List<Card> cards = cardRepository.findByUserIdOrderByIdDesc(userId);
// نجلب جميع البطاقات البنكية المرتبطة بهذا المستخدم.

80:         List<SavingPlan> plans = savingPlanRepository.findByUserIdOrderByIdDesc(userId);
// نجلب جميع خطط التوفير (الادخار) الخاصة به.

86:         List<AccountTransaction> allTx = accountTransactionRepository.findByUserIdOrderByCreatedAtDesc(userId);
87:         List<AccountTransactionDto> lastTxDtos = allTx.stream()
88:                 .limit(LAST_TRANSACTIONS_LIMIT) ...
// نجلب تاريخ عملياته (تحويلات، سحب، إيداع) ونأخذ آخر 5 عمليات فقط (LAST_TRANSACTIONS_LIMIT = 5).

98:         List<Appointment> appointments = appointmentRepository.findByUserIdOrderByDateDescTimeDesc(userId);
// نجلب مواعيده القادمة مع البنك.

103:         UserContextDto context = new UserContextDto( ... );
111:         return ResponseEntity.ok(context);
// نقوم بتجميع كل هذه البيانات في كائن واحد كبير (context) ونعيده كـ JSON.
```

### ب. ملف `UserAccountController.java`
ملف صغير ومباشر لإرجاع وعرض الرصيد الحالي للمستخدم.

```java
28:     @GetMapping("/account")
33:         UserAccount account = userAccountRepository.findByUserId(userId)
34:                 .orElseGet(() -> {
35:                     UserAccount a = new UserAccount();
36:                     a.setUserId(userId);
37:                     a.setBalance(BigDecimal.ZERO);
38:                     return userAccountRepository.save(a);
39:                 });
40:         return ResponseEntity.ok(new UserAccountSummaryDto(account.getBalance()));
// هذه حركة ذكية: نحاول إيجاد حساب المستخدم. إذا لم نجده (`orElseGet`)، نقوم فوراً بإنشاء حساب جديد له برصيد صفر وحفظه، ثم إرجاع النتيجة. هذا يمنع أخطاء الـ NullPointerException إذا كان المستخدم جديداً ولم يُنشأ له حساب بعد.
```

---

## 4. أسئلة محتملة وإجاباتها

**س1: لماذا يوجد كلاس يسمى `UserRef` في هذه الخدمة بينما بيانات المستخدم (User) موجودة أصلاً في `auth-service`؟**
> **الإجابة:** في المعمارية المصغرة (Microservices)، كل خدمة مستقلة بقاعدة بياناتها. خدمة الـ API لا تشارك نفس الجداول مع خدمة الـ Auth. لذلك نستخدم `UserRef` ليكون بمثابة "مرجع" (Reference) أو نسخة مصغرة تحتوي فقط على المعلومات التي نحتاجها (الاسم والـ ID) دون تفاصيل المصادقة وكلمات المرور، وذلك لربط البيانات بشكل صحيح.

**س2: لماذا نقوم بجمع كل هذه البيانات في نقطة نهاية واحدة (`/context`) بدلاً من أن تقوم `ai-service` باستدعاء كل خدمة على حدة؟**
> **الإجابة:** هذا يُسمى بنمط (API Composition أو Aggregation). إذا قامت خدمة الذكاء الاصطناعي بعمل 5 طلبات مختلفة لخدمات مختلفة، فسيأخذ ذلك وقتاً طويلاً جداً وسيبطئ الرد (Network Latency). استدعاء رابط واحد يقوم بجمع كل شيء في الـ Backend يُحسن الأداء بشكل كبير.

**س3: ما هو `@PreAuthorize("hasAnyRole('USER', 'ADMIN')")`؟**
> **الإجابة:** هو أمر حماية (Annotation) من Spring Security يمنع أي شخص لا يمتلك صلاحية `USER` أو `ADMIN` في التوكن الخاص به من تنفيذ هذه الدالة. إذا أرسل أحدهم توكن بدون هذه الصلاحيات، سيتم رفض الطلب قبل أن يصل للكود داخل الدالة.

**س4: نرى أن الدالة تستخدم `stream().limit(5)`. ما فائدة الـ Stream في جافا؟**
> **الإجابة:** الـ Streams في Java توفر طريقة نظيفة ومختصرة للتعامل مع القوائم (Lists) مثل فلترتها أو التعديل عليها أو قص جزء منها (limit)، دون الحاجة لكتابة حلقات (loops) طويلة ومعقدة.
