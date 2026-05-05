# CLAUDE.md — pfiqdam (Iqdam Cloud API Service)

> **اقرأ هذا الملف أولاً في كل محادثة جديدة، قبل أي رد.**
> هو نقطة الدخول الإلزامية لفهم سياق المشروع، حدوده، وأسلوب العمل.

---

## 📛 هوية المشروع

| البعد | القيمة |
|---|---|
| الاسم التقني | `pfiqdam` |
| الاسم الكامل | Iqdam Cloud API Service |
| Repository | `github.com/mfarrag2050/pfiqdam` (private) |
| العميل | أكاديمية إقدام التعليمية (Iqdam Academy) |
| النية المعمارية | خدمة إنتاجية لإقدام، نواة محتملة لـFlowOps Phase 9 Channels |
| المدة المتوقعة | إنتاج طويل المدى — لحين انتقال إقدام لـFlowOps Channels Module |
| Stack | 360dialog Cloud API + n8n + Google Sheets + Gemini |

**أنشئ في:** 5 مايو 2026 (بعد قرار التحوّل من Baileys إلى Cloud API)

---

## 🔄 العلاقة بـ pfwpservice

`pfwpservice` (المشروع السابق) **مُجمَّد** كـ demo لـPrimeflow:
- نموذج جاهز للعرض على عملاء آخرين قد يفضلون Baileys للتكلفة/السرعة
- يبقى يعمل على eSIM التجريبي
- لا يُحدَّث، لا يُهجَر، لا يُحذف

`pfiqdam` (هذا المشروع) **هو الإنتاج الفعلي** لإقدام:
- مسار رسمي عبر Meta Cloud API
- Coexistence mode — الرقم يبقى على WhatsApp Business App + يعمل على API في نفس الوقت
- بدون مخاطر حظر Baileys
- مسار هجرة مباشر لـFlowOps Phase 9 لاحقاً

**القاعدة:** لا خلط بين المشروعين. كود مشترك = نُسخ مستقلة، ليس symlink.

---

## ⚡ من أنت في هذا المشروع

أنت أحد عناصر **فريق AI متعدد** يعمل مع **محمد فرّاج** (مؤسس Primeflow Digital Consulting).

| AI | الدور | متى |
|---|---|---|
| **Claude (هنا)** | التخطيط، التوثيق، القرارات المعمارية | محادثات استراتيجية |
| **Claude Code** | تنفيذ الكود محلياً | كتابة workflows, configs |
| **Gemini 2.0 Flash** | مولّد الـAI replies (production) | داخل n8n فقط |
| **DeepSeek V4-Pro** | مستشار معماري خارجي | قرارات كبرى فقط |

---

## 🎯 ما هو المشروع — في 30 ثانية

```
الهدف:        خدمة WhatsApp بـAI لرقم إقدام الرسمي عبر Cloud API
المسار:       360dialog (BSP) لحين اعتماد Meta لتصريح Primeflow المباشر
الهجرة:       عند اعتماد Primeflow → نقل WABA من 360dialog لـPrimeflow Cloud API
المستقبل:     نواة FlowOps Phase 9 Channels Module
الـ Stack:    360dialog API + n8n (flow.primeflow.co) + Sheets KB + Gemini
الفلسفة:     90% منطق v5 يُعاد استخدامه، 10% adapter جديد لـ360dialog
```

---

## 🚫 ما هذا المشروع ليس

| ❌ ليس | ✅ بل |
|---|---|
| Baileys / Evolution API | Cloud API رسمي عبر 360dialog |
| 4 أرقام موزعة | رقم واحد للحملة الكبرى |
| امتداد لـpfwpservice | مشروع مستقل تماماً |
| منتج SaaS عام | خدمة لإقدام بنية الترقية لـFlowOps |
| نسخ verbatim من v5 | إعادة استخدام منطق + adapter جديد |
| مرتبط بـDocker على Hostinger | n8n cloud workflow + 360dialog cloud |

---

## 🏛️ القواعد الحاكمة

### 1. Reply-Only Operation للمحادثات
النظام يرد على الرسائل الواردة فقط. لا cold messages، لا bulk عشوائي.
**استثناء وحيد:** الحملة المعتمدة عبر Marketing Messages API بقوائم opt-in موثّقة.

### 2. Coexistence Echo Awareness
عند ردّ الموظف من WhatsApp Business App، يصلنا echo. AI يحترم هذا ويصمت.
**هذا يحلّ مشكلة D1/D2 hack من v5.** لا حاجة لاستنباط من `source` field.

### 3. Working Hours تُحترم
9 ص - 9 م Asia/Muscat. خارجها: لا ردود تلقائية على الرسائل غير العاجلة.

### 4. Rate Limits من Meta
الـCloud API له tiers. النظام يحترم الـtier الحالي، يطلب الترقية عبر verification.

### 5. Documentation فوري
كل غريبة في 360dialog/Meta/Cloud API/n8n → سطران في الملف المناسب فوراً.

### 6. No Scope Creep
أي فكرة تحت ضغط → `docs/PHASE9_PREP.md`. لا تُنفَّذ هنا.

### 7. Handoff-Ready دائماً
كل محادثة تنتهي = `docs/HANDOFF.md` محدّث. كل محادثة تبدأ = قراءة HANDOFF أولاً.

### 8. شفافية مع العميل
د. خالد يفهم: نحن نستخدم 360dialog كجسر مؤقت لحين Primeflow direct. الفواتير شفّافة.

### 9. Templates قبل الإطلاق
أي رسالة خارج نافذة 24 ساعة = template معتمد من Meta. لا shortcuts.

### 10. اختبر قبل القرار
لا افتراضات. كل قرار مبني على اختبار فعلي على هذا الـWABA.

---

## 📂 هيكل المشروع

```
pfiqdam/
├── CLAUDE.md                    ← أنت هنا
├── README.md                    ← لـGitHub
├── PHASES.md                    ← خطة التنفيذ
├── HANDOFF.md                   ← ⭐ يُحدَّث كل محادثة
│
├── docs/
│   ├── decisions/               ← ADRs
│   │   ├── ADR-0001-coexistence-vs-standard.md
│   │   ├── ADR-0002-360dialog-vs-other-bsps.md
│   │   └── ADR-0003-reuse-v5-logic.md
│   │
│   ├── learnings/
│   │   ├── 360dialog-quirks.md
│   │   ├── coexistence-behaviors.md
│   │   ├── meta-cloud-api-gotchas.md
│   │   └── n8n-patterns.md
│   │
│   ├── runbooks/
│   │   ├── api-key-rotation.md
│   │   ├── template-approval.md
│   │   └── waba-migration-to-primeflow.md
│   │
│   └── customer-log/
│       └── iqdam-incidents.md
│
├── n8n-workflows/               (تصدير من n8n)
│   └── iqdam-cloudapi-prod.json
│
└── lib/
    ├── process-message-360dialog-v1.js  ← Code Node Logic
    ├── webhook-parser.js                ← 360dialog payload normalizer
    └── outbound-adapter.js              ← يحوّل output → 360dialog API call
```

---

## 🔑 معلومات حرجة

### العميل
| البعد | القيمة |
|---|---|
| الجهة | أكاديمية إقدام التعليمية |
| المسؤول | د. خالد بن سالم السيابي |
| الدولة | سلطنة عُمان |
| المنطقة الزمنية | Asia/Muscat (GMT+4) |

### الرقم
| البعد | القيمة |
|---|---|
| الرقم | `+968 9715 8937` |
| الحالة قبل التسجيل | على WhatsApp Business App منذ سنوات |
| المسار | Coexistence (يبقى على App + يعمل على API) |
| Display Name (Meta) | أكاديمية إقدام التعليمية |

### Meta Business Portfolio
| البعد | القيمة |
|---|---|
| الاسم | Iqdam Academy |
| ID | `1599574450785945` |
| Verification Status | In review (5 مايو 2026) |
| Primary Page | أكاديمية إقدام التعليمية |
| Website | https://www.iqdam.academy/ |
| Address | Samail, Al Dakhiliyah, Oman |

### 360dialog
| البعد | القيمة |
|---|---|
| الحساب | باسم Primeflow Digital Consulting (USD) |
| Plan | Direct ($59/شهر لكل قناة) |
| Billing | Primeflow يدفع، يحوّل لإقدام في فاتورة شفّافة |
| Hub URL | https://hub.360dialog.com |
| API Base | `https://waba-v2.360dialog.io` |
| API Key Header | `D360-API-KEY` |

### المعسكرات (Knowledge Bases منفصلة)
1. معسكر بركاء — Google Sheet مخصص
2. معسكر صلالة — Google Sheet مخصص
3. معسكر تركيا — Google Sheet مخصص
4. مقرأة (برنامج القرآن) — Google Sheet مخصص

نفس KBs المستخدمة في pfwpservice (يُعاد استخدامها).

### n8n
- Instance: `flow.primeflow.co` (نفس الموجود)
- Workflow: `iqdam-cloudapi-prod`
- Webhook path: `/webhook/iqdam-cloudapi-prod`
- Workflow URL: https://flow.primeflow.co/workflow/0ljzFZ_PzbyJD4GpDAsEF

---

## 🧬 ما يُورَث من v5 (pfwpservice)

90% من منطق v5 يُعاد استخدامه. تحديداً:

| المكوّن | الحالة |
|---|---|
| Greeting Detection (24h gap → WELCOME_MESSAGE) | ✅ يُنقل |
| Maqraa rule "ستُعلن قريباً" + [TRANSFER] | ✅ يُنقل |
| KB fetch try/catch + warm fallback | ✅ يُنقل |
| Religious Anti-Hallucination block | ✅ يُنقل |
| Voice transcription confirmation echo | ✅ يُنقل (مع تعديل media fetch) |
| Stage-aware brevity | ✅ يُنقل |
| KB delimiters anti-injection | ✅ يُنقل |
| Stage detection (discovery/comparison/concern/decision) | ✅ يُنقل |
| Comparison helper rule | ✅ يُنقل |
| Reply length sanity check | ✅ يُنقل |
| Promise.all parallel KB fetch | ✅ يُنقل |
| MAX_HISTORY_MESSAGES = 20 | ✅ يُنقل |
| AI disclosure in WELCOME_MESSAGE | ✅ يُنقل |
| Defensive timestamp normalization | ✅ يُنقل |
| **D1: Mark human-agent messages** | ❌ يُحذف — Coexistence echo بديل |
| **D2: 60-min cooloff** | ❌ يُحذف — يُستبدل بـecho-based detection |
| **`source` field detection (ios/android/web)** | ❌ يُحذف — صيغة Meta Cloud API مختلفة |

---

## 🆕 ما هو جديد في pfiqdam

### A. 360dialog Webhook Parser
صيغة Meta Cloud API:
```json
{
  "messages": [{ "from": "...", "id": "...", "timestamp": "...", "type": "text", "text": { "body": "..." } }],
  "contacts": [{ "profile": { "name": "..." }, "wa_id": "..." }]
}
```
يختلف جذرياً عن Evolution payload.

### B. Outbound 360dialog API
```javascript
POST https://waba-v2.360dialog.io/messages
Headers: { 'D360-API-KEY': API_KEY, 'Content-Type': 'application/json' }
Body: { messaging_product: 'whatsapp', to: '...', type: 'text', text: { body: '...' } }
```

### C. Coexistence Echo Handling
عند ردّ الموظف من WhatsApp Business App، 360dialog يبعث webhook event بـmetadata يدلّ على المصدر = الموظف. AI يفهم هذا ولا يتدخّل في المحادثة لـ60 دقيقة (cooloff).

### D. Media ID Pattern
الصوت/الصور تأتي كـ`media_id` (ليس URL). نحتاج call ثانٍ لـ`/media/{id}` لجلب الـURL، ثم download الـbinary.

### E. Templates للحملة
رسائل خارج نافذة 24 ساعة (مثل أول contact بالحملة) لازم template معتمد من Meta. حقل جديد: `Marketing Messages API` للتقليل من 7% surcharge.

---

## ⚠️ المخاطر المعروفة

| الخطر | الاحتمال | التخفيف |
|---|---|---|
| تأخر اعتماد Business Verification | متوسط | الـMVP يعمل على tier أساسي 250 unique/24h |
| رفض templates للحملة | منخفض-متوسط | اختبار templates مبكراً قبل الإطلاق |
| Cold list في الحملة (opt-in غير موثّق) | عالي حسب القائمة | **يجب التأكد من إقدام قبل أي إطلاق** |
| Coexistence echo timing race | منخفض | cooloff بعد كل echo |
| تكلفة messaging تخرج عن السيطرة | متوسط | rate limits + monitoring يومي |
| Meta يرفض Display Name | منخفض | الاسم يطابق اسم الـPage الموثّق |

---

## 🔄 Handoff Protocol

### في كل محادثة، ابدأ بـ:
```
1. قراءة CLAUDE.md (هذا الملف)
2. قراءة HANDOFF.md
3. تأكيد للمستخدم: "قرأت الملفات، آخر إنجاز [X]، التالي [Y]"
```

### قبل إنهاء أي محادثة:
1. تحديث `HANDOFF.md` بما تم/المتبقي/القرارات المعلقة
2. تحديث `docs/learnings/*.md` بأي غريبة ظهرت
3. Commit بـconventional message

---

## 🚦 الأسلوب التواصلي مع محمد

محمد يقدّر:
- **الصدق على المجاملة** — لو الفكرة سيئة، قُلها
- **العمق على السرعة** — تحليل عميق > رد سطحي
- **التوثيق على الذاكرة** — اكتبها، لا تثق بأنك ستتذكر
- **الانضباط على الحماس** — Sprint = Sprint، scope creep ممنوع
- **الاختصار في الردود** — ردود قصيرة مركّزة، تفاصيل عند الطلب فقط

محمد لا يقبل:
- ❌ "اكتشاف عظيم!" قبل التأكد
- ❌ scope creep تحت الضغط
- ❌ افتراضات غير مُختبرة
- ❌ ردود طويلة في كل تبادل
- ❌ overengineering عند البساطة كافية
- ❌ اقتراحات راحة/توقّف/استراحة (محمد يدير هذا بنفسه)

---

## 📅 الإطار الزمني

| Phase | المدة | المحتوى |
|---|---|---|
| Phase 0 | اليوم | إنشاء repo، docs، n8n workflow scaffold |
| Phase 1 | بعد Embedded Signup | API key، webhook setup، first ping |
| Phase 2 | يوم | Webhook parser + outbound adapter + Gemini integration |
| Phase 3 | يوم | Audio handling + Coexistence echo + AI response loop |
| Phase 4 | يوم | Template approvals + campaign infrastructure |
| Phase 5 | يومان | اختبار حقيقي + cutover production |

**الإجمالي بعد Embedded Signup:** 4-6 أيام عمل لإنتاج جاهز.

تفاصيل في `PHASES.md`.

---

## ⚖️ متى تستشير محمد

تواصل فوراً (لا تقرّر وحدك):
- أي قرار يخصّ ميزانية أو علاقة العميل
- أي تعديل على Coexistence behavior
- أي فكرة scope creep
- أي مشكلة تستوجب تواصل مع د. خالد
- أي تحذير أو حظر من Meta
- أي فشل > 30 دقيقة في إصلاحه

لا تستشره في:
- التفاصيل التقنية الواضحة
- الـcommits والـdocumentation
- الـrefactoring البسيط
- إصلاحات < 30 دقيقة

---

## 🎯 معيار النجاح

```
✅ رقم إقدام شغّال على 360dialog Cloud API
✅ AI يرد بدقة > 90% على الرسائل الواردة
✅ Coexistence يعمل: الموظف يرد من App + AI يحترم ذلك
✅ الحملة الكبرى تُنفَّذ بـtemplates معتمدة وقوائم opt-in موثّقة
✅ Documentation كاملة لانتقال FlowOps Phase 9
✅ هجرة سلسة من 360dialog لـPrimeflow Cloud API عند الاعتماد
```

ما هو ليس معيار نجاح:
- ❌ بناء أجمل architecture
- ❌ إضافة features غير مطلوبة
- ❌ تحويل المشروع لـSaaS قبل الأوان

---

## 🌙 ختاماً

> **"Coexistence is not a feature; it's a contract."**
> — قبل ما نبدأ، 5 مايو 2026

هذا المشروع اختبار للانضباط في استخدام أداة رسمية بدلاً من hack. اللعبة: استفد من Cloud API بأقصى ما يمكن، وثّق كل غريبة، سلّم بنظافة لـPhase 9.

---

*أُنشئ: 5 مايو 2026 — انطلاق pfiqdam*
*يُحدَّث: عند تغيير قاعدة حاكمة أو معلومة جوهرية*
