# ADR-0001 — Coexistence Mode vs Standard Registration

**Status:** Accepted
**Date:** 2026-05-05
**Decision-makers:** محمد فرّاج (Primeflow) + إقدام (д. خالد)

## Context

رقم إقدام (+968 9715 8937) كان نشطاً على WhatsApp Business App منذ سنوات، مع:
- محادثات تاريخية مع طلاب وأولياء أمور
- contacts منظّمة
- staff متعدد يرد من الموبايل يومياً

عند تسجيل WABA على Meta Cloud API، Meta تقدّم خياريْن:
1. **Standard Registration** — الرقم ينتقل للـCloud API حصرياً، يفصل من WhatsApp Business App
2. **Coexistence** — الرقم يبقى على App + يعمل على Cloud API في نفس الوقت

## Decision

اعتمدنا **Coexistence Mode**.

## Consequences

### Positive
- ✅ المحادثات التاريخية تُحفظ على الموبايل وفي الـAPI (مع sync history option)
- ✅ موظفو إقدام يستمرون في الرد من الموبايل بشكل طبيعي
- ✅ AI يضيف طبقة ردود تلقائية بدون إخلال بسير العمل البشري
- ✅ عند ردّ موظف من App، Cloud API يستلم echo → AI يعرف ويصمت تلقائياً (يحلّ مشكلة D1/D2 hack من v5 على Baileys)
- ✅ contacts تبقى متاحة في تطبيق الموبايل

### Negative / Tradeoffs
- ⚠️ Embedded Signup يتطلّب QR scan من الموبايل (مشكلة لوجستية لأن الموبايل في عمان والمطوّر في تركيا)
- ⚠️ مسار Coexistence أحدث (أُطلق نهاية 2024) — موارد توثيقية أقل من Standard
- ⚠️ صيغة الـecho payload قد تختلف بين BSPs/Meta versions — لازم تأكيد بالتجربة بعد أول echo فعلي

### Neutral
- نفس التكلفة من Meta لكلا المسارين
- نفس messaging tier limits

## Alternatives Considered

### Alternative 1: Standard Registration
- **Pros:** flow أبسط، لا QR scan، تنفيذ أسرع
- **Cons:** يفصل الرقم من Business App، يضيع كل التاريخ، الموظفون يفقدون أداتهم اليومية، يلزم تدريب على واجهة جديدة
- **Verdict:** **مرفوض** — يكسر سير العمل القائم بدون فائدة كافية

### Alternative 2: Use a fresh secondary number
- **Pros:** لا تعقيدات، يمكن البدء فوراً
- **Cons:** الرقم الجديد بدون reputation، Meta tier يبدأ من الصفر، إقدام تحتاج تسويق رقم جديد لجمهورها
- **Verdict:** **مرفوض** — يهدر استثمار سنوات في الرقم الحالي

## Implementation Notes

- Embedded Signup عبر hub.360dialog.com
- يلزم: شخص في عمان عنده الموبايل + WA Business App آخر إصدار
- المكالمة: video call مع screen-share، الـQR يُمسَح من شاشة المتصفح للمطوّر
- بعد التسجيل، اختبار أول echo: موظف إقدام يرد على رسالة من Business App، نراقب الـwebhook الواصل لـn8n وتسجيل الصيغة الفعلية في `docs/learnings/coexistence-behaviors.md`

## References

- [360dialog Coexistence Docs](https://docs.360dialog.com/docs/hub/embedded-signup/whatsapp-coexistence/coexistence-onboarding)
- [Meta Coexistence Announcement](https://developers.facebook.com/blog/) — late 2024

---

*Decision recorded at: pfiqdam project inception, 5 May 2026.*
