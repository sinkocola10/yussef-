# دليل شامل لفهم خدمة المواعيد (Appointments-Service)

مرحباً بك مجدداً. الآن ننتقل إلى خدمة مخصصة ومستقلة وهي `appointments-service`.

## 1. ما هي الـ Appointments-Service؟
وظيفة هذه الخدمة الأساسية واضحة من اسمها: **إدارة المواعيد** بين العملاء والبنك. في تطبيق بنكي متكامل، يمكن للمستخدم حجز موعد للذهاب إلى الفرع لحل مشكلة أو استلام بطاقة أو التحدث مع المستشار المالي.
تتكفل هذه الخدمة بـ:
- عرض الفروع المتاحة (Branches).
- عرض الخدمات التي يقدمها البنك في الفروع (Services).
- حجز المواعيد واختيار الوقت والتاريخ (Appointments).
- السماح للمستخدم بإلغاء الموعد.

---

## 2. هيكل مجلد المشروع (Architecture)
نفس الهيكلة المعتادة لـ Spring Boot. يوجد مجلدات مخصصة لـ:
- `Branch` (الفرع).
- `Service` (الخدمة البنكية، مثل "فتح حساب").
- `Appointment` (الموعد نفسه، والذي يربط بين المستخدم، الفرع، والخدمة).
- يوجد متحكمات (Controllers) خاصة للمستخدم العادي `UserAppointmentsController` ومتحكمات خاصة للإدارة `AdminAppointmentsController` لمشاهدة جميع المواعيد.

---

## 3. شرح الكود سطرًا بسطر لأهم الملفات

### أ. ملف `UserAppointmentsController.java` (إدارة مواعيد المستخدم)

```java
26: @RestController
27: @RequestMapping("/api/user")
28: public class UserAppointmentsController {
// نقطة البداية للمتحكم. مسار الـ API يبدأ بـ /api/user.

58:     @PostMapping("/appointments")
59:     @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
// هذا الرابط مسؤول عن استقبال طلبات حجز المواعيد الجديدة.

60:     public ResponseEntity<AppointmentDto> bookAppointment(
61:             @RequestHeader(value = "Authorization", required = false) String authHeader,
62:             @Valid @RequestBody AppointmentCreateRequest request) {
// نستقبل التوكن لمعرفة المستخدم، ونستقبل بيانات الطلب (الفرع، الخدمة، الوقت، التاريخ).

63:         Long userId = getUserIdFromToken(authHeader);
// نستخرج معرف المستخدم (ID) من التوكن.

64:         Service service = serviceRepository.findById(request.serviceId())
65:                 .orElseThrow(() -> new IllegalArgumentException("Service not found"));
66:         Branch branch = branchRepository.findById(request.branchId())
67:                 .orElseThrow(() -> new IllegalArgumentException("Branch not found"));
// نتأكد من أن الخدمة المختارة والفرع المختار موجودان فعلياً في قاعدة البيانات.

69:         LocalDate date = LocalDate.parse(request.date());
70:         LocalTime time = parseTime(request.time());
// نحول النص القادم (التاريخ والوقت) إلى صيغ Date و Time التي تفهمها جافا وقاعدة البيانات.

72:         Appointment appointment = new Appointment();
73:         appointment.setUserId(userId);
74:         appointment.setService(service);
75:         appointment.setBranch(branch);
76:         appointment.setDate(date);
77:         appointment.setTime(time);
78:         appointment.setStatus("awaiting");
// نقوم بإنشاء الموعد وتعبئة بياناته. نلاحظ أن الحالة الافتراضية هي "awaiting" (قيد الانتظار).

79:         appointment = appointmentRepository.save(appointment);
// نحفظ الموعد في قاعدة البيانات.

81:         return ResponseEntity.created(URI.create("/api/user/appointments/" + appointment.getId()))
82:                 .body(toDto(appointment));
// نُعيد حالة "201 Created" مع بيانات الموعد لتأكيد الحجز.
83:     }
```

```java
85:     @PatchMapping("/appointments/{id}/status")
86:     @PreAuthorize("hasAnyRole('USER', 'ADMIN')")
87:     public ResponseEntity<?> updateMyAppointmentStatus( ... ) {
// هذا الرابط (PATCH) يُستخدم لتحديث حالة الموعد (تحديداً لإلغائه).

92:         if (!"cancelled".equals(request.status())) {
93:             return ResponseEntity.badRequest()
94:                     .body(Map.of("message", "Users can only cancel appointments"));
95:         }
// قاعدة أمان: لا يُسمح للمستخدم العادي بتأكيد موعده (confirm)، بل يُسمح له فقط بإلغائه (cancel).

98:                     if (!appointment.getUserId().equals(userId)) {
99:                         return ResponseEntity.status(403).build();
100:                     }
// حماية إضافية: نتأكد أن المستخدم يحاول إلغاء موعد يخصه هو، ولا يحاول اختراق مواعيد الآخرين.

101:                     if (!"awaiting".equals(appointment.getStatus())) {
102:                         return ResponseEntity.badRequest()
103:                                 .body(Map.of("message", "Only awaiting appointments can be cancelled by user"));
104:                     }
// نمنع المستخدم من إلغاء موعد تم تأكيده بالفعل أو موعد ماضٍ.

105:                     appointment.setStatus("cancelled");
106:                     appointmentRepository.save(appointment);
// نغير الحالة للحفظ.
```

---

## 4. أسئلة محتملة وإجاباتها

**س1: لماذا نستخدم `@PatchMapping` في تحديث حالة الموعد بدلاً من `@PutMapping`؟**
> **الإجابة:** في تصميم واجهات الـ REST (RESTful APIs)، نستخدم `PUT` عندما نريد تحديث الكائن بالكامل (كل تفاصيله). بينما نستخدم `PATCH` عندما نريد تعديل أو تحديث **جزء صغير ومحدد** من الكائن، وفي حالتنا نحن نحدث فقط حقل الـ `status` (الحالة)، لذا فاستخدام `PATCH` هو الخيار الأصح والموصى به.

**س2: لماذا نمرر `userId` المستخرج من الـ Token ولا نطلب من الفرونت إند إرسال الـ `userId` في الـ Body (الطلب)؟**
> **الإجابة:** لأسباب أمنية بحتة! إذا طلبنا من الـ Frontend إرسال `userId: 5` لإنشاء الموعد، يمكن لأي مخترق أن يعدل هذا الرقم إلى `userId: 10` ويحجز مواعيد بأسماء مستخدمين آخرين. استخراج الـ ID من الـ Token المشفّر والموثوق يضمن أن المستخدم ينفذ العملية على حسابه الخاص فقط.

**س3: في دالة تحديث الحالة، لماذا تحققنا من ملكية الموعد `if (!appointment.getUserId().equals(userId))`؟ ألم نكن قد استخرجنا الـ userId مسبقاً؟**
> **الإجابة:** نعم استخرجناه، ولكن الموعد تم جلبه من قاعدة البيانات عبر الـ `id` المُرسل في الرابط (الـ URL). ربما يكتب المستخدم رابطاً مثل `/appointments/99/status` ليلغي الموعد رقم 99، وهذا الموعد قد يخص شخصاً آخر. لذا وجب التحقق.

**س4: نرى `AppointmentDto` و `AppointmentCreateRequest`... ما الفرق بينهما؟**
> **الإجابة:** كلاهما DTOs، لكن `AppointmentCreateRequest` مصمم خصيصاً لاستقبال الطلب الوارد من المستخدم لإنشاء الموعد (يحتوي فقط على فرع، خدمة، وتاريخ). بينما `AppointmentDto` مصمم لإرسال النتيجة إلى المستخدم بعد الإنشاء، ويحتوي على تفاصيل إضافية لا نطلبها منه مثل `id` الموعد المُنشأ و `status` (حالته). فصلهما يرتب الكود ويحميه.
