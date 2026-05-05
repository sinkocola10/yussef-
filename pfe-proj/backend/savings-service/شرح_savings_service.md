# دليل شامل لفهم خدمة التوفير (Savings-Service)

مرحباً! ننتقل الآن إلى خدمة متعلقة بالادخار والتوفير: `savings-service`.

## 1. ما هي الـ Savings-Service؟
تسمح هذه الخدمة للمستخدمين بإنشاء خطط توفير (حصالات إلكترونية) لتحقيق أهداف مالية معينة (مثلاً: توفير لشراء سيارة، توفير للسفر).
وظائفها الأساسية هي:
- إنشاء وتعديل وحذف "خطط التوفير" (Saving Plans).
- إيداع الأموال يدوياً من الحساب الجاري إلى خطة التوفير (Deposit).
- سحب الأموال من خطة التوفير وإعادتها للحساب الجاري (Withdraw).
- دعم ميزة السحب التلقائي (Auto-Debit) لخصم مبلغ معين شهرياً أو أسبوعياً.
- عرض سجل العمليات (Contributions) لكل خطة توفير.

---

## 2. هيكل مجلد المشروع (Architecture)
نفس هيكلة Spring Boot المعتادة، مع التركيز على الكيانات التالية:
- `SavingPlan`: خطة التوفير نفسها (الاسم، المبلغ المستهدف، إعدادات السحب التلقائي).
- `SavingContribution`: كل عملية إيداع أو سحب تحدث داخل هذه الخطة.
- `UserSavingPlansController`: حيث يتفاعل المستخدم مع حصالته.

---

## 3. شرح الكود سطرًا بسطر لأهم الملفات

### أ. ملف `UserSavingPlansController.java` (إدارة خطط التوفير للمستخدم)

```java
94:     @PostMapping("/saving-plans/{id}/deposit")
95:     @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
96:     @Transactional
// الدالة المسؤولة عن نقل الأموال من حساب المستخدم الأساسي إلى خطة التوفير.
// نلاحظ وجود `@Transactional`. هذا أمر مهم جداً (شرحه في الأسفل).

97:     public ResponseEntity<?> deposit(
98:             @RequestHeader(value = "Authorization", required = false) String authHeader,
99:             @PathVariable Long id,
100:             @Valid @RequestBody AmountRequest request) {
// نستقبل الـ Token، رقم خطة التوفير (id)، والمبلغ المراد إيداعه (request.amount).

101:         Long userId = getUserIdFromToken(authHeader);
102:         SavingPlan plan = savingPlanRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("Saving plan not found"));
104:         BigDecimal amount = request.amount();
// نجلب المستخدم، خطة التوفير، والمبلغ.

105:         if (amount.compareTo(BigDecimal.ZERO) <= 0) return ResponseEntity.badRequest().body(Map.of("message", "Amount must be positive"));
// نتأكد أن المستخدم لم يدخل مبلغاً سالباً أو صفراً.

106:         UserAccount account = userAccountRepository.findByUserId(userId).orElse(null);
108:         if (account.getBalance().compareTo(amount) < 0) return ResponseEntity.badRequest().body(Map.of("message", "Insufficient balance"));
// نجلب الحساب الجاري للمستخدم ونتأكد أن رصيده يكفي للقيام بهذا الإيداع.

109:         account.setBalance(account.getBalance().subtract(amount));
110:         userAccountRepository.save(account);
// نخصم المبلغ من الحساب الجاري.

111:         plan.setCurrentAmount(plan.getCurrentAmount().add(amount));
112:         savingPlanRepository.save(plan);
// نضيف المبلغ إلى خطة التوفير.

113:         AccountTransaction tx = new AccountTransaction();
114:         tx.setUserId(userId);
115:         tx.setAmount(amount);
116:         tx.setType("SAVING_DEPOSIT");
117:         accountTransactionRepository.save(tx);
// نسجل هذه الحركة في "كشف الحساب" ليراها المستخدم لاحقاً.

118:         SavingContribution contrib = new SavingContribution();
119:         contrib.setSavingPlanId(plan.getId());
120:         contrib.setUserId(userId);
121:         contrib.setAmount(amount);
122:         contrib.setType("MANUAL_DEPOSIT");
123:         savingContributionRepository.save(contrib);
// نسجل هذه الحركة داخل "سجل خطة التوفير" نفسه.

124:         return ResponseEntity.ok(toDto(plan, null));
// نُعيد الخطة بعد تحديث رصيدها.
125:     }
```

```java
174:     @DeleteMapping("/saving-plans/{id}")
...
183:         BigDecimal balance = plan.getCurrentAmount();
184:         if (balance != null && balance.compareTo(BigDecimal.ZERO) > 0) {
...
192:             account.setBalance(account.getBalance().add(balance));
193:             userAccountRepository.save(account);
...
206:         savingPlanRepository.delete(plan);
// خدعة ذكية: عندما يقرر المستخدم حذف (كسر) خطة التوفير، لا تضيع أمواله! الكود يتحقق إذا كان هناك رصيد داخل الخطة، فيقوم بإرجاعه فوراً إلى حسابه الجاري قبل أن يحذف الخطة بالكامل.
```

---

## 4. أسئلة محتملة وإجاباتها

**س1: ما هي فائدة `@Transactional` الموجودة فوق دالة الإيداع (`deposit`)؟**
> **الإجابة:** هذا من أهم مفاهيم قواعد البيانات (Transactions). في دالة الإيداع نحن نقوم بخطوتين: 1. خصم المال من الحساب الجاري. 2. إضافة المال لخطة التوفير.
> ماذا لو تم خصم المال من حسابك (الخطوة 1)، ثم حدث انقطاع مفاجئ في الكهرباء للسيرفر قبل تنفيذ (الخطوة 2)؟ ستختفي أموالك!
> وجود `@Transactional` يضمن أن كل العمليات في الدالة إما أن تكتمل كلها بنجاح، أو تتراجع كلها (Rollback) في حال حدوث أي خطأ برمجي أو توقف، وبالتالي نضمن عدم ضياع الأموال أبدًا.

**س2: لماذا نحتاج جدولين لتسجيل نفس العملية (`AccountTransaction` و `SavingContribution`)؟**
> **الإجابة:** لأننا نعرض البيانات في واجهتين مختلفتين للعميل. `AccountTransaction` يُستخدم لعرض الكشف المالي العام للحساب الجاري (الذي يشمل الحوالات والتسوق و... الإيداع في التوفير). بينما `SavingContribution` مخصص فقط لعرض تفاصيل (History) خطة التوفير المحددة ليعرف المستخدم متى وضع المال في حصالته.

**س3: هل يمكنني سحب أموال أكثر مما هو موجود في الخطة؟**
> **الإجابة:** لا، ففي دالة `withdraw` (السطر 139) يوجد شرط: `if (plan.getCurrentAmount().compareTo(amount) < 0) return error;` والذي يمنع سحب أموال تتجاوز رصيد الحصالة الفعلي.

**س4: ما معنى استخدام `compareTo` مع الأرقام بدلاً من علامات `>` أو `<` المعتادة؟**
> **الإجابة:** في الأنظمة المالية والبنكية يُمنع تماماً استخدام الأنواع العادية مثل `double` أو `float` بسبب أخطاء التقريب العشري في البرمجة (Rounding errors). عوضاً عنها نستخدم الكلاس `BigDecimal` الذي يضمن دقة 100% في الحسابات المالية. وبما أن `BigDecimal` هو (كائن - Object)، فلا يمكن استخدام العلامات الرياضية العادية للمقارنة، بل يجب استخدام دالته الخاصة `compareTo`.
