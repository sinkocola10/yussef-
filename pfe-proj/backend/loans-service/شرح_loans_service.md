# دليل شامل لفهم خدمة القروض (Loans-Service)

نواصل شرحنا مع الخدمة الرابعة وهي خدمة القروض `loans-service`.

## 1. ما هي الـ Loans-Service؟
تتولى هذه الخدمة مسؤولية واحدة من أهم العمليات البنكية: **طلبات القروض**.
سواء كان القرض شخصياً، سيارة، أو عقارياً، تقوم الخدمة بـ:
- إنشاء طلب قرض جديد.
- رفع المستندات المطلوبة للقرض (ملفات PDF، صور كشوفات الحساب، وغيرها).
- تتبع حالة القرض (مسودة DRAFT، قيد المراجعة PENDING، مقبول APPROVED، مرفوض REJECTED).
- السماح للمسؤول (Admin) بمراجعة القروض واتخاذ قرار بشأنها مع إضافة ملاحظات.

---

## 2. هيكل مجلد المشروع (Architecture)
في هذه الخدمة لدينا جداول (Entities) مهمة جداً:
- `LoanApplication`: ويمثل ملف طلب القرض (يحتوي على المبلغ، المدة، الراتب، نوع الوظيفة، وحالته الحالية).
- `LoanDocument`: ويمثل الملفات التي يرفعها المستخدم لإثبات دخله أو هويته، ويتم ربطه بالطلب عبر `loan_application_id`.
- `UserLoanController`: يستقبل طلبات المستخدم العادي.
- `AdminLoanController`: يستقبل طلبات موظف البنك للموافقة على القروض.

---

## 3. شرح الكود سطرًا بسطر لأهم الملفات

### أ. ملف `UserLoanController.java` (إدارة قروض المستخدم)

```java
27:     private static final Set<String> VALID_LOAN_TYPES = Set.of(
28:             "CREDEX", "TAKSIT", "ETUDES", "RACHAT",
29:             "AUTO_NEUF", "AUTO_OCCASION", ...
// قائمة ثابتة بأسماء القروض التي يقدمها البنك (قروض دراسية، سيارات، عقارات). إذا طلب المستخدم نوعاً غير موجود، نرفضه فوراً.

79:         LoanApplication app = new LoanApplication();
80:         app.setUserId(userId);
81:         app.setLoanType(req.loanType());
82:         app.setAmountRequested(req.amountRequested());
83:         app.setDurationMonths(req.durationMonths());
84:         app.setPurpose(req.purpose());
...
89:         app.setStatus("DRAFT");
90:         app = loanRepo.save(app);
// عند قيام المستخدم بإنشاء الطلب، يتم حفظه كـ "مسودة" (DRAFT) في قاعدة البيانات. هذا يسمح له بالعودة لاحقاً لرفع المستندات وتعديل الطلب قبل تقديمه نهائياً للبنك.

131:     @PostMapping(value = "/{id}/documents", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
132:     @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
133:     public ResponseEntity<?> uploadDocument( ...
137:             @RequestParam("file") MultipartFile file) throws IOException {
// دالة رفع المستندات. نلاحظ استخدام MULTIPART_FORM_DATA_VALUE والذي يعني أن الطلب يحتوي على ملفات (Files) وليس مجرد نصوص (JSON).

140:         LoanApplication app = loanRepo.findById(id).orElse(null);
144:         if ("APPROVED".equals(app.getStatus()) || "REJECTED".equals(app.getStatus()))
145:             return ResponseEntity.badRequest().body(Map.of("message", "Cannot modify a finalized application"));
// قبل أن نقبل رفع الملف، نتحقق أن القرض لم يتم اتخاذ قرار نهائي بشأنه.

148:         if (file.getSize() > 10 * 1024 * 1024)
149:             return ResponseEntity.badRequest().body(Map.of("message", "File exceeds 10MB limit"));
// حماية للخادم (Server): نمنع رفع ملفات حجمها أكبر من 10 ميجابايت حتى لا تمتلئ الذاكرة أو قاعدة البيانات بسرعة.

151:         LoanDocument doc = new LoanDocument();
152:         doc.setLoanApplicationId(id);
...
156:         doc.setFileData(file.getBytes());
158:         doc = docRepo.save(doc);
// هنا نقوم بتخزين محتوى الملف (Bytes) مباشرة في قاعدة البيانات.

186:     @PostMapping("/{id}/submit")
...
196:         app.setStatus("PENDING");
197:         loanRepo.save(app);
// بعد أن يرفع المستخدم كل أوراقه ويتأكد من الطلب، يضغط على "إرسال"، فتتغير حالة القرض من "DRAFT" إلى "PENDING" (قيد الانتظار) ليتمكن موظف البنك من رؤيتها.
```

---

## 4. أسئلة محتملة وإجاباتها

**س1: أين يتم حفظ الملفات التي يرفعها المستخدم؟ في المجلدات (Folders) أم قاعدة البيانات؟**
> **الإجابة:** في هذا الكود السطر 156 (`doc.setFileData(file.getBytes())`) يوضح أننا نقوم بتخزين الملفات مباشرة داخل قاعدة البيانات كـ (BLOB/Byte Array) في جدول `LoanDocument`.

**س2: ما هي إيجابيات وسلبيات حفظ الملفات في قاعدة البيانات؟**
> **الإجابة:**
> - **الإيجابيات:** سهولة عمل النسخ الاحتياطية (Backup) لأن كل البيانات في مكان واحد، والحماية ممتازة لأن الملف لا يوضع في مجلد عام.
> - **السلبيات:** يجعل حجم قاعدة البيانات يتضخم بسرعة هائلة، وقد يسبب بطء في الاستعلامات إذا لم يكن مصمماً بشكل صحيح. في المشاريع الكبيرة جداً نفضل استخدام خدمات تخزين سحابية مثل (Amazon S3).

**س3: لماذا قمنا بتحديد `VALID_LOAN_TYPES` كـ `Set.of(...)` ولم نقم بإنشاء جدول لها في قاعدة البيانات؟**
> **الإجابة:** هذه تُسمى بـ Hardcoded Values. ميزتها أنها سريعة جداً ولا تتطلب استعلاماً إضافياً لقاعدة البيانات في كل مرة، ومناسبة جداً إذا كانت أنواع القروض ثابتة ولا تتغير باستمرار. لكن إذا كان البنك يضيف ويحذف عروض قروض كل يوم، فالأفضل جعلها كجدول في الـ Database أو كـ (Enum).

**س4: نرى `consumes = MediaType.MULTIPART_FORM_DATA_VALUE`. ماذا لو أرسل المستخدم بيانات القرض (كـ JSON) والملفات معاً في طلب واحد؟**
> **الإجابة:** بروتوكول HTTP يفصل بين الاثنين. إما نرسل `application/json` للبيانات النصية، أو `multipart/form-data` للملفات والبيانات معاً. في مشروعنا فضلنا فصل الخطوتين: الخطوة الأولى إنشاء الطلب كنص (JSON)، والخطوة الثانية رفع الملفات للطلب المُنشأ (Multipart)، وهذا هو التصميم الأنظف.
