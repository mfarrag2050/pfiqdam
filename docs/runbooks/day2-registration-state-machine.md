# Runbook — Day 2: v6.5 Registration State Machine

> **Phase 2 — Day 2 of 5**
> الهدف: نشر v6.5 + اختبار state machine بدون 360dialog (محاكاة عبر curl)

## ما الجديد في v6.5

✅ State machine: `idle → awaiting_name → grade → gender → siblings → course → confirm → awaiting_payment`
✅ Intent detection — keywords: تسجيل، أسجّل، أحجز، حجز، إلخ
✅ Cancel detection — keywords: إلغاء، إيقاف، cancel، stop
✅ Idle timeout: 30 دقيقة من عدم النشاط → reset state
✅ Apps Script integration — يكتب لـSheet عند `awaiting_payment`
✅ Price calculation — مع خصم الأخوة من packages sheet
✅ 4 button payloads جديدة (gender, siblings, package_choice, confirm)

## النشر — 4 خطوات

### 1. Push v6.5 لـGitHub
```bash
cd /Users/mfarrag/Desktop/5may/pfiqdam
# انسخ النسخة الجديدة من /mnt/user-data/outputs/pfiqdam/

git add lib/process-message-360dialog-v1.js n8n-workflows/iqdam-cloudapi-prod.json
git commit -m "feat(registration): state machine + Apps Script Sheet integration (v6.5)

- 7-step conversational state machine for new registrations
- Intent detection (تسجيل، أحجز، إلخ) → enters collecting flow
- Cancel detection (إلغاء، cancel) at any step
- Idle timeout 30 min → auto-reset state
- Buttons for gender/siblings/package/confirm
- Sibling discount calculation from packages sheet
- Apps Script API integration (append + update)
- Writes row with status='awaiting_payment' after summary confirm
- Day 3 will add receipt OCR + status update to pending_review
"
git push
```

### 2. حدّث Code node في n8n
- افتح workflow `iqdam-cloudapi-prod`
- افتح Code node `Process Message`
- احذف الكل (Cmd+A → Delete)
- الصق محتوى v6.5 الجديد (1504 سطر)
- **Save** (Cmd+S)
- **لا تفعّل الـworkflow بعد** — يبقى Inactive حتى نختبر

### 3. اختبار parser-only via curl

⚠️ هذا اختبار محاكاة — لن يصل لـ360dialog فعلاً، ولن يبعث رسائل لأي رقم. فقط نتحقق إن الـlogic يشتغل.

في n8n:
- اضغط **Listen for Test Event** على الـwebhook node

في Terminal:
```bash
WEBHOOK_URL='https://flow.primeflow.co/webhook-test/iqdam-cloudapi-prod'

# === Test 1: User sends "أريد التسجيل" ===
echo "=== Test 1: Intent detection ==="
curl -sL -X POST "${WEBHOOK_URL}" \
  -H "Content-Type: application/json" \
  -d '{
    "object": "whatsapp_business_account",
    "entry": [{
      "id": "TEST",
      "changes": [{
        "value": {
          "messaging_product": "whatsapp",
          "metadata": { "display_phone_number": "96897158937", "phone_number_id": "TEST" },
          "contacts": [{ "profile": { "name": "Test Parent" }, "wa_id": "905551234567" }],
          "messages": [{
            "from": "905551234567",
            "id": "wamid.TEST1",
            "timestamp": "'$(date +%s)'",
            "type": "text",
            "text": { "body": "أريد التسجيل" }
          }]
        },
        "field": "messages"
      }]
    }]
  }'
```

في n8n executions، يجب أن ترى:
- ✓ parseInbound نجح
- ✓ detectRegistrationIntent = true
- ✓ State transition: idle → awaiting_student_name
- ✗ send360Text فشل (لأن D360_API_KEY = placeholder) — **متوقع، لا يُعتبر خطأ**

الـoutput سيكون فيه `error: 'send_failed'` — هذا طبيعي. المهم أن المنطق وصل لخطوة send.

### 4. اختبار end-to-end فقط بعد Embedded Signup
الاختبار الفعلي يحتاج:
1. Embedded Signup مكتمل ← API key
2. استبدال `[D360_API_KEY_PLACEHOLDER]` في الكود
3. تفعيل الـworkflow
4. رسالة من رقم حقيقي

## فحوصات الجودة

| الاختبار | كيف تتحقق |
|---|---|
| Sheet يستقبل registrations | بعد كل اختبار end-to-end، افتح Sheet `iqdam_registrations` |
| Status filter يعمل | تأكد إن `status` = `awaiting_payment` بعد summary confirm |
| Sibling discount صحيح | اختبر تسجيل بـ3 أخوة في Barka P1: لازم total = 1050 ر.ع. (350 × 3) |
| Cancel يعمل | في منتصف collecting، أرسل "إلغاء" — الحالة تُمسح |
| Idle timeout | اترك المحادثة 30 دقيقة + أرسل رسالة → الحالة reset |

## Day 3 المقبل

- معالجة صور/PDF الإيصالات
- Gemini Vision OCR لاستخراج المبلغ والتاريخ والرقم
- التحقق من المبلغ مقابل deposit_required
- تحديث Sheet إلى `pending_review`
- إرسال ملخص للموظف مع registration_id
