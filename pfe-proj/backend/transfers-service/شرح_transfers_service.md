# دليل شامل لفهم خدمة التحويلات (Transfers-Service)

مرحباً! الآن سنشرح الخدمة التي تجعل البنك "بنكاً" حقيقياً: خدمة التحويلات المالية `transfers-service`.

## 1. ما هي الـ Transfers-Service؟
وظيفتها معالجة انتقال الأموال من حساب مستخدم إلى حساب مستخدم آخر داخل نفس البنك.
الخدمة تقدم الميزات التالية:
- البحث عن المستفيدين (Beneficiaries) باستخدام أسمائهم أو معرفاتهم.
- إرسال الأموال (Transfers) إما عن طريق `User ID` أو عن طريق `Authenticator` (اسم المستخدم).
- عرض سجل الحوالات التي قام بها المستخدم.
- التعامل الحذر والموثوق (Transactional) مع الأرصدة البنكية لضمان عدم ضياع الأموال أثناء النقل.

---

## 2. هيكل مجلد المشروع (Architecture)
يحتوي المشروع على كيانات متقاطعة رأيناها مسبقاً (وهذا طبيعي في الـ Microservices لأن كل خدمة تحتفظ بنسختها من البيانات الهامة):
- `UserRef`: مرجع لمعلومات المستخدم لكي نبحث عن المستفيدين.
- `UserAccount`: رصيد حساب المستخدم الحالي (المرسل والمستقبل).
- `Transfer`: سجل الحوالة نفسها (مَن أرسل، لمَن، والمبلغ).
- `AccountTransaction`: حركات السحب والإيداع المرتبطة بالحوالة (تظهر في كشف الحساب).

---

## 3. شرح الكود سطرًا بسطر لأهم الملفات

### أ. ملف `UserTransfersController.java` (إجراء التحويلات)

```java
69:     @PostMapping("/transfers")
70:     @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
71:     @Transactional
// الدالة تستقبل طلب حوالة. وجود @Transactional مهم جداً هنا أيضاً لمنع ضياع الأموال إذا فشل النظام في منتصف التحويل.

72:     public ResponseEntity<?> createTransfer(
73:             @Valid @RequestBody CreateTransferRequest request,
74:             @RequestHeader(value = "Authorization", required = false) String authHeader) {
75:         Long fromUserId = getUserIdFromToken(authHeader);
76:         Long toUserId = request.recipientUserId();
// نحدد هوية "المرسل" من التوكن لحمايته، ونحدد "المستقبل" من محتوى الطلب.

77:         if (fromUserId.equals(toUserId)) {
78:             return ResponseEntity.badRequest().body(Map.of("message", "Cannot transfer to yourself"));
79:         }
// لا يمكن تحويل المال لنفسك.

80:         UserRef recipient = userRefRepository.findById(toUserId).orElse(null);
84:         if (recipient.getRole() == null || !BENEFICIARY_ROLE.equalsIgnoreCase(recipient.getRole())) {
85:             return ResponseEntity.badRequest().body(Map.of("message", "Transfers can only be made to user accounts"));
86:         }
// نتأكد أن المستفيد موجود في قاعدة البيانات، وأنه "مستخدم عادي" (ليس Admin مثلاً).

91:         UserAccount senderAccount = userAccountRepository.findByUserId(fromUserId) ...
98:         if (senderAccount.getBalance().compareTo(request.amount()) < 0) {
99:             return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of("message", "Insufficient balance"));
100:         }
// نتحقق من رصيد المرسل: إذا كان المبلغ المطلوب تحويله أكبر من رصيده الحالي، نرفض العملية فوراً (رصيد غير كافٍ).

102:         UserAccount receiverAccount = userAccountRepository.findByUserId(toUserId) ...
// نجلب حساب المستقبل (إذا لم يكن لديه حساب مُسجل ننشئ له واحداً برصيد 0 مؤقتاً).

110:         senderAccount.setBalance(senderAccount.getBalance().subtract(request.amount()));
111:         receiverAccount.setBalance(receiverAccount.getBalance().add(request.amount()));
112:         userAccountRepository.save(senderAccount);
113:         userAccountRepository.save(receiverAccount);
// قلب التحويل: نخصم (subtract) من المرسل، ونجمع (add) للمستقبل، ثم نحفظ الحسابين.

115:         AccountTransaction withdrawTx = new AccountTransaction();
116:         withdrawTx.setUserId(fromUserId);
117:         withdrawTx.setAmount(request.amount());
118:         withdrawTx.setType("WITHDRAW");
119:         accountTransactionRepository.save(withdrawTx);
// نكتب حركة "سحب" في كشف حساب المرسل.

121:         AccountTransaction depositTx = new AccountTransaction();
122:         depositTx.setUserId(toUserId);
123:         depositTx.setAmount(request.amount());
124:         depositTx.setType("DEPOSIT");
125:         accountTransactionRepository.save(depositTx);
// نكتب حركة "إيداع" في كشف حساب المستقبل.

127:         Transfer transfer = new Transfer();
128:         transfer.setFromUserId(fromUserId);
129:         transfer.setToUserId(toUserId);
130:         transfer.setAmount(request.amount());
131:         transfer.setReference(request.reference());
132:         transferRepository.save(transfer);
// وأخيراً، نوثق الحوالة ككل في جدول التحويلات ونعطيها مرجعاً (Reference) يمكن الرجوع إليه كإيصال مالي.

135:         return ResponseEntity.status(HttpStatus.CREATED).body(...);
// إرجاع نجاح العملية.
```

---

## 4. أسئلة محتملة وإجاباتها

**س1: نرى وجود جدول حساب المستخدم (`UserAccount`) هنا في هذه الخدمة، ورأيناه سابقاً في خدمة الـ `api-service` و `savings-service`. أليس هذا تكراراً للبيانات؟**
> **الإجابة:** نعم، في نمط الـ Microservices كل خدمة يجب أن تكون مستقلة وقادرة على العمل بمفردها (Decoupled). في الأنظمة الحقيقية الكبيرة، عندما تحدث الحوالة هنا، يقوم هذا السيرفر بإرسال رسالة صامتة (عبر أدوات مثل Kafka أو RabbitMQ) للـ `api-service` ليخبرها أن رصيد فلان قد تغير، لتقوم هي بتحديث نسختها. هذا يسمى بنمط (Event-Driven Architecture) و (Data Duplication/Eventual Consistency).

**س2: لماذا نمنع التحويلات إلى الـ Admin في السطر 84؟**
> **الإجابة:** الحسابات الإدارية (Admins) هي حسابات لإدارة النظام (Dashboard) وليست حسابات بنكية حقيقية بأرصدة شخصية. السماح بتحويل أموال للآدمن قد يسبب ثغرات محاسبية.

**س3: ماذا لو فشلت قاعدة البيانات عند السطر 125 (حفظ حركة إيداع المستقبل) بينما تم حفظ خصم المرسل في السطر 112؟**
> **الإجابة:** بفضل علامة `@Transactional` فوق الدالة، إطار عمل Spring يراقب كل شيء يحدث داخل هذه الدالة. إذا حدث أي خطأ برمجي (Exception) في أي لحظة قبل سطر `return`، فإن Spring سيأمر قاعدة البيانات بعمل `Rollback`، أي التراجع وإلغاء خصم الأموال من المرسل لتعود الأمور كما كانت قبل بداية الطلب. وهذا أهم عنصر في الأنظمة البنكية ويسمى بقاعدة ACID.
