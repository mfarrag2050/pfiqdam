# HANDOFF.md — pfiqdam Session Continuity

> **اقرأ هذا الملف قبل أي عمل في جلسة جديدة.**
> **حدّثه قبل إنهاء أي جلسة.**

---

## 📍 لقطة الحالة

**آخر تحديث:** 2026-05-05 (مساء)
**حدّثه:** Claude (Opus, planning) عبر محادثة مع محمد
**Session #:** 1 (افتتاح المشروع)

---

## 🔴 الخطوة التالية فور بدء جلسة جديدة

1. اقرأ `CLAUDE.md` كاملاً
2. اقرأ هذا الملف كاملاً
3. تحقّق من:
   - حالة Embedded Signup (هل تمّ؟)
   - وجود API key من 360dialog
   - اتفاق Webhook URL في 360dialog Hub
4. اسأل محمد: **"هل تمّت Embedded Signup مع إقدام؟ ما الـAPI key المتوفّر الآن؟"**
5. لا تبدأ Phase 2 (n8n integration) قبل توفّر API key

---

## ✅ ما تمّ في هذه الجلسة (Session 1)

### Strategic shift
- قرار التحوّل من 4 أرقام Baileys → خط واحد على 360dialog Cloud API
- pfwpservice **مُجمَّد** كـPrimeflow demo
- pfiqdam **مشروع جديد** كإنتاج فعلي لإقدام

### 360dialog account setup
- الحساب أُنشئ على hub.360dialog.com باسم Primeflow Digital Consulting (USD)
- Plan: Direct
- Embedded Signup: **بدأ، توقّف عند Step 4/5** انتظاراً لتنسيق المكالمة مع شخص في عمان للـQR scan

### Pre-flight checks (اكتملت بنجاح)
- Iqdam Academy Business Portfolio: موجود وفعّال (ID: 1599574450785945)
- Business Info: مكتمل (Legal name، Address، Phone، Website)
- Business Verification: **In review** (إيجابي)
- صلاحية محمد: Full / Everything على Iqdam BM ✅
- Two-factor authentication: مفعّل
- Account Quality: نظيف 100% — لا قيود، لا rejections
- WhatsApp Business App: مثبّت على رقم +968 9715 8937 منذ سنوات

### Repository scaffolding
- GitHub repo: `mfarrag2050/pfiqdam` (مُنشأ، فارغ)
- n8n workflow: `iqdam-cloudapi-prod` على flow.primeflow.co (مُنشأ، فارغ)
- ملفات أولية أُعدّت في `/home/claude/pfiqdam/`:
  - `CLAUDE.md` (هوية المشروع، 11 قاعدة حاكمة، تاريخ القرار)
  - `README.md` (وجه الـrepo على GitHub)
  - `HANDOFF.md` (هذا الملف)
  - `lib/process-message-360dialog-v1.js` (Code Node scaffold)

---

## ⏳ في الانتظار / قيد التنفيذ

- [ ] **مكالمة فيديو مع شخص في عمان** للـQR scan في Embedded Signup
  - محمد بلّغ إقدام، ينتظر تحديد موعد
  - الشخص في عمان عنده الموبايل برقم +968 9715 8937 + WA Business App
  - لازم يتأكد من تثبيت آخر إصدار من WA Business App قبل المكالمة
- [ ] **إكمال Embedded Signup** عند المكالمة:
  - السؤال 4/5: Yes (connected to WA Business App)
  - السؤال 5/5: No (not on personal WhatsApp)
  - Continue with Facebook → Embedded Signup popup
  - Business Portfolio: **Iqdam Academy**
  - Display Name: **أكاديمية إقدام التعليمية**
  - Phone: **+968 9715 8937**
  - Category: Education / Educational Services
  - Timezone: Asia/Muscat (GMT+4)
  - Coexistence flow → QR code → scan from phone in Oman
  - Sync history: Yes (للحفاظ على المحادثات)
- [ ] **API Key generation** بعد Embedded Signup من Hub
- [ ] **Webhook URL** في 360dialog Hub: `https://flow.primeflow.co/webhook/iqdam-cloudapi-prod`

---

## 🚫 محجوز / منتظر محمد

- ⏸️ موعد المكالمة مع إقدام
- ⏸️ تأكيد آخر إصدار WA Business App على الموبايل
- ⏸️ قرار حول صياغة AI disclosure النهائية (Q3 من v5 لسّا placeholder)
- ⏸️ KB Sheets للمعسكرات الأربعة (هل نُعيد استخدام نفس Sheets من v5؟)
- ⏸️ معلومات الحملة (100K أرقام): opt-in proof + توقيت الإطلاق

---

## ⚠️ مشاكل / مخاطر حرجة

1. 🔴 **opt-in proof لحملة الـ100K**
   حتى مع Cloud API، لو القائمة باردة (مشتراة/مُجمَّعة بدون موافقة)، Meta هيبان الرقم خلال أيام من spam reports.
   **لازم تأكيد رسمي من إقدام قبل أي إطلاق.**

2. 🟡 **QR window timing**
   عند Embedded Signup، الـQR صالح لدقائق فقط. لو الشخص في عمان متأخر/شبكة بطيئة → ينتهي ونبدأ من جديد.
   **التخفيف:** كل المعلومات مُحضَّرة قبل المكالمة، الحقول جاهزة للنسخ السريع.

3. 🟡 **Coexistence echo format غير موثّق بدقة**
   ملف الـscaffold يفترض أن `from = business number` يدلّ على echo، لكن لازم تأكيد بالتجربة بعد أول رد فعلي من موظف إقدام عبر App.
   **التخفيف:** سجّل أول 10 webhook events بعد التشغيل في `docs/learnings/coexistence-behaviors.md` ثم اضبط المنطق.

4. 🟡 **Business Verification in review**
   إذا رُفض، الـtier سيبقى عند 250 unique recipients/24h ولن نقدر نوسّع. التخفيف: ابدأ بحجم صغير، ارفع تدريجياً.

---

## 📋 قرارات معلّقة تحتاج محمد

1. **Phase 9 prep mode**: هل أوثّق الـpatterns بصيغة Phase 9-ready من الآن، أم نركز على Iqdam فقط ونؤجل التعميم؟
2. **AI disclosure wording**: لسّا placeholder من v5 ("هذا رد آلي..."). هل إقدام جاهزة بالصياغة النهائية؟
3. **KB sharing**: Sheets نفسها من pfwpservice v5 أم نسخ مستقلة لـpfiqdam؟ (موصى: نفسها — لا داعي للتكرار)
4. **Templates للحملة**: ما الرسالة الأولى المراد إرسالها على الـ100K رقم؟ (يلزم تصميمها وتقديمها لـMeta للاعتماد قبل الإطلاق بأيام)

---

## 🎯 جاهزية المرحلة القادمة (Phase 1)

عند توفّر API key:

1. ضبط Webhook URL في 360dialog Hub
2. نسخ محتوى `lib/process-message-360dialog-v1.js` كـCode Node في n8n workflow `iqdam-cloudapi-prod`
3. إضافة nodes preceding (Webhook trigger, fetch history, fetch KB)
4. إضافة nodes following (Gemini call, sanitize, HTTP POST لـ360dialog)
5. اختبار رسالة text inbound + outbound
6. اختبار audio inbound + transcription
7. اختبار Coexistence echo (يحتاج موظف إقدام يرد من App)
8. تسجيل أول 10 events في learnings

**التوقع:** Phase 1 تستغرق 2-4 ساعات بعد توفّر API key.

---

## 📜 سجل الجلسات (append-only)

- **Session 1** (2026-05-05) — قرار استراتيجي بالتحوّل من Baileys إلى 360dialog Cloud API. تجميد pfwpservice كـdemo. إنشاء pfiqdam كمشروع جديد. حساب 360dialog أُنشئ. Pre-flight checks لـIqdam BM اكتملت بنجاح. Embedded Signup توقّف عند Step 4/5 انتظاراً لتنسيق QR scan مع شخص في عمان. ملفات أولية أُعدّت محلياً (CLAUDE.md, README.md, HANDOFF.md, scaffold للـCode Node).

---

*هذا الملف هو أهم ملف في المشروع. حافظ على دقته.*
