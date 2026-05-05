/**
 * pfiqdam — process-message-360dialog-v1.js
 * ==========================================
 * n8n Code Node logic for Iqdam Cloud API service via 360dialog.
 *
 * @version 1.0 (initial scaffold)
 * @date    2026-05-05
 *
 * STATUS: SCAFFOLD — porting from pfwpservice v5 in progress.
 *   - NEW parts (360dialog webhook parser, outbound builder, Coexistence echo) are complete.
 *   - PORTED parts from v5 are marked with [PORT FROM v5] and need to be filled by Claude Code
 *     using the actual production process-message-v5-trust-upgrade.js as source of truth.
 *
 * ARCHITECTURE:
 *   Inbound (360dialog webhook) ──┐
 *                                 ├─→ normalizeInbound()
 *                                 │     ↓
 *                                 │   isCoexistenceEcho? ──── yes ──→ markHumanReply, return null reply
 *                                 │     ↓ no
 *                                 │   isGreeting? ─────────── yes ──→ WELCOME_MESSAGE, return
 *                                 │     ↓ no
 *                                 │   detectStage()
 *                                 │   fetchKB() (parallel)
 *                                 │   buildGeminiPrompt()
 *                                 │   callGemini()  (separate node)
 *                                 │   sanitizeReply()
 *                                 │     ↓
 *                                 ├─→ buildOutbound360dialogPayload()
 *                                 │     ↓
 *                                 └─→ POST https://waba-v2.360dialog.io/messages
 *
 * KEY DIFFERENCES FROM v5 (Evolution/Baileys):
 *   - Webhook payload is Meta Cloud API format (messages[], contacts[], statuses[])
 *   - No `source` field hack — Coexistence sends explicit metadata for human replies
 *   - Outbound goes to 360dialog API with D360-API-KEY header
 *   - Media comes as IDs requiring a separate /media/{id} call to fetch URL
 *   - Templates needed for messages outside 24h window (campaign use case)
 *
 * REMOVED FROM v5:
 *   - D1: `source`-based human-agent marking (replaced by Coexistence echo)
 *   - D2: 60-min cooloff via source detection (replaced by echo-driven cooloff)
 *   - Evolution `addressingMode` / `@lid` JID handling (Cloud API uses E.164)
 */

// ============================================================
// CONSTANTS
// ============================================================

const VERSION = 'v1';
const TWENTY_FOUR_HOURS_SECONDS = 24 * 60 * 60;
const MAX_HISTORY_MESSAGES = 20;
const HUMAN_COOLOFF_MINUTES = 60;            // after a Coexistence echo, AI silent for this long
const MIN_REPLY_LENGTH_CHARS = 5;            // shorter replies trigger fallback
const D360_API_BASE = 'https://waba-v2.360dialog.io';

// Iqdam-specific
const TIMEZONE = 'Asia/Muscat';
const WORKING_HOURS_START = 9;               // 9 AM Muscat
const WORKING_HOURS_END = 21;                // 9 PM Muscat
const DISPLAY_NAME = 'أكاديمية إقدام التعليمية';

// Camp routing — KB sheet IDs (set as n8n env or workflow variables)
const KB_SHEETS = {
  barka:    '[BARKA_SHEET_ID]',     // [TO FILL] from existing v5 config
  salalah:  '[SALALAH_SHEET_ID]',
  turkey:   '[TURKEY_SHEET_ID]',
  maqraa:   '[MAQRAA_SHEET_ID]',
};

// Welcome menu (Q2 from v5: keep current order)
const WELCOME_MESSAGE = `أهلاً بكم في أكاديمية إقدام التعليمية 🌟

أساعدكم في الاستفسار عن:
1️⃣ معسكر بركاء
2️⃣ معسكر صلالة
3️⃣ معسكر تركيا
4️⃣ مقرأة بيت القرآن

(هذا رد آلي — للحالات الخاصة سيتواصل معكم أحد المشرفين خلال ساعات العمل: 9 ص – 9 م بتوقيت مسقط)`;

const TRANSFER_MESSAGE = 'شكراً لتواصلكم. سيردّ عليكم أحد المشرفين خلال ساعات العمل (9 ص – 9 م بتوقيت مسقط).';
const KB_FALLBACK_MESSAGE = 'شكراً لتواصلكم. أحد المشرفين سيردّ خلال دقائق.';

// ============================================================
// 1. INBOUND WEBHOOK PARSER (NEW for 360dialog)
// ============================================================

/**
 * 360dialog forwards Meta Cloud API webhook payloads. Top-level structure:
 *
 * {
 *   "object": "whatsapp_business_account",
 *   "entry": [{
 *     "id": "<WABA_ID>",
 *     "changes": [{
 *       "value": {
 *         "messaging_product": "whatsapp",
 *         "metadata": { "display_phone_number": "...", "phone_number_id": "..." },
 *         "contacts": [{ "profile": { "name": "..." }, "wa_id": "..." }],
 *         "messages": [{
 *           "from": "9686...",                  // E.164, no +
 *           "id": "wamid.xxx",
 *           "timestamp": "1714900000",          // unix seconds (string)
 *           "type": "text" | "audio" | "image" | "interactive" | ...,
 *           "text": { "body": "..." },          // for type=text
 *           "audio": { "id": "...", "mime_type": "audio/ogg; codecs=opus" },
 *           "context": { "from": "...", "id": "..." }  // when replying to a previous msg
 *         }],
 *         "statuses": [...]                      // delivery / read receipts (skip for AI)
 *       },
 *       "field": "messages"
 *     }]
 *   }]
 * }
 *
 * For COEXISTENCE ECHO (staff replied via WA Business App):
 *   The same `messages` structure may appear but with:
 *     - `from` = the BUSINESS phone number (not the customer)
 *     - OR a dedicated indicator (still verifying exact 360dialog format —
 *       see runbook docs/learnings/coexistence-behaviors.md after first observation)
 *
 *   When confirmed, set `isEcho` = true on the normalized event.
 */
function normalizeInbound(rawPayload) {
  // Defensive: 360dialog may send nested or flat
  const entry = rawPayload?.entry?.[0] ?? rawPayload?.entry;
  if (!entry) {
    return { skip: true, reason: 'no entry in payload' };
  }

  const change = entry.changes?.[0] ?? entry.changes;
  const value = change?.value;

  if (!value) {
    return { skip: true, reason: 'no change.value' };
  }

  // Skip status updates (delivery/read receipts) — not for AI processing
  if (value.statuses && !value.messages) {
    return { skip: true, reason: 'status update only', kind: 'status' };
  }

  const message = value.messages?.[0];
  if (!message) {
    return { skip: true, reason: 'no message in value' };
  }

  const contact = value.contacts?.[0];
  const businessPhoneNumberId = value.metadata?.phone_number_id;
  const businessDisplayNumber = value.metadata?.display_phone_number;

  // === Coexistence Echo Detection ===
  // If `from` matches our own business number, this is a staff reply via App.
  // [VERIFY]: confirm exact mechanism after first observation in production —
  //          may also use a dedicated `from_me` flag or different webhook field.
  const isEcho = message.from === businessDisplayNumber?.replace(/^\+/, '');

  return {
    skip: false,
    isEcho,
    messageId: message.id,
    from: message.from,                                // customer phone (E.164 no +)
    businessPhoneNumberId,
    businessDisplayNumber,
    timestamp: parseInt(message.timestamp, 10),         // unix seconds
    type: message.type,
    text: message.text?.body ?? null,
    audio: message.audio ? { id: message.audio.id, mimeType: message.audio.mime_type } : null,
    image: message.image ? { id: message.image.id, mimeType: message.image.mime_type, caption: message.image.caption } : null,
    interactive: message.interactive ?? null,           // button reply / list reply
    contextRef: message.context?.id ?? null,            // wamid being replied to
    contactName: contact?.profile?.name ?? null,
    contactWaId: contact?.wa_id ?? null,
    raw: message,
  };
}

// ============================================================
// 2. ROUTING — DETECT CAMP FROM CONTEXT
// ============================================================

/**
 * Determines which camp KB to consult based on:
 *   - explicit menu choice (1/2/3/4)
 *   - keyword detection in message
 *   - conversation history
 *
 * [PORT FROM v5]: copy logic verbatim from process-message-v5-trust-upgrade.js
 */
function detectCamp(messageText, conversationHistory) {
  // [STUB] — Claude Code to port from v5
  // Should return one of: 'barka' | 'salalah' | 'turkey' | 'maqraa' | 'unknown'
  return 'unknown';
}

// ============================================================
// 3. GREETING DETECTION (PORTED from v5 with modifications)
// ============================================================

/**
 * v5 logic Q4: short greeting + 24h gap → WELCOME_MESSAGE, skip Gemini
 * [PORT FROM v5] — keep verbatim, only adjust timestamp parsing for unix-seconds.
 */
function isGreetingTrigger(messageText, lastMessageTimestamp, currentTimestamp) {
  // [STUB] — Claude Code to port
  // Conditions:
  //   1. message is a short greeting ("سلام", "مرحبا", "هاي", "اهلا", etc.)
  //   2. AND no message from this contact in TWENTY_FOUR_HOURS_SECONDS window
  return false;
}

// ============================================================
// 4. RELIGIOUS ANTI-HALLUCINATION (PORTED)
// ============================================================

/**
 * v5 C3: detect religious sensitive queries (halal food, Quran teachers, prayer)
 * and append guardrail to prevent Gemini from inventing fatwas/rulings.
 *
 * [PORT FROM v5]
 */
function getReligiousGuardrail(messageText) {
  // [STUB] — Claude Code to port
  return '';
}

// ============================================================
// 5. STAGE DETECTION (PORTED)
// ============================================================

/**
 * v5 N1: detect conversation stage to adjust reply tone/length.
 * Stages: 'discovery' | 'comparison' | 'concern' | 'decision' | 'logistical'
 *
 * [PORT FROM v5]
 */
function detectStage(messageText, conversationHistory) {
  // [STUB] — Claude Code to port
  return 'discovery';
}

// ============================================================
// 6. KB FETCH (PORTED with try/catch hardening)
// ============================================================

/**
 * v5 C2: parallel KB fetch with try/catch + warm fallback.
 * Reads camp-specific Google Sheet, normalizes columns into KB blocks
 * delimited by <<<KB_START>>> ... <<<KB_END>>> (S7 anti-injection).
 *
 * [PORT FROM v5] — but the actual fetch call lives in a separate n8n HTTP/Sheets node.
 * This function just consumes the result and formats it.
 */
function formatKB(rawKBData) {
  // [STUB] — Claude Code to port
  return '<<<KB_START>>>\n[KB content here]\n<<<KB_END>>>';
}

// ============================================================
// 7. GEMINI PROMPT BUILDER (PORTED)
// ============================================================

/**
 * Builds the full prompt sent to Gemini in the next n8n node.
 * Includes: system instruction, KB block, history, religious guardrail, stage hint, user query.
 *
 * [PORT FROM v5]
 */
function buildGeminiPrompt({
  systemInstruction,
  kbBlock,
  conversationHistory,
  religiousGuardrail,
  stage,
  userMessage,
  contactName,
}) {
  // [STUB] — Claude Code to port
  return '';
}

// ============================================================
// 8. REPLY SANITY CHECKS (PORTED)
// ============================================================

/**
 * v5 E5: replies under MIN_REPLY_LENGTH_CHARS → fallback warm message
 * [TRANSFER] tag → trigger handoff message
 */
function sanitizeReply(geminiReply) {
  if (!geminiReply || geminiReply.length < MIN_REPLY_LENGTH_CHARS) {
    return { text: KB_FALLBACK_MESSAGE, tag: 'fallback_short_reply' };
  }
  if (geminiReply.includes('[TRANSFER]')) {
    return { text: TRANSFER_MESSAGE, tag: 'transfer' };
  }
  return { text: geminiReply, tag: 'normal' };
}

// ============================================================
// 9. OUTBOUND BUILDER (NEW for 360dialog)
// ============================================================

/**
 * Builds the JSON body for POST to https://waba-v2.360dialog.io/messages.
 * Headers (set in n8n HTTP node):
 *   D360-API-KEY: <api_key>
 *   Content-Type: application/json
 *
 * For replies WITHIN the 24h window, type='text' is fine.
 * For first contact / outside window, MUST use a pre-approved template.
 */
function buildOutboundTextPayload(toPhone, replyText, contextWamId = null) {
  const body = {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: toPhone,
    type: 'text',
    text: {
      body: replyText,
      preview_url: false,
    },
  };
  if (contextWamId) {
    body.context = { message_id: contextWamId };
  }
  return body;
}

function buildOutboundTemplatePayload(toPhone, templateName, languageCode, components = []) {
  return {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: toPhone,
    type: 'template',
    template: {
      name: templateName,
      language: { code: languageCode },
      components,
    },
  };
}

// ============================================================
// 10. WORKING HOURS CHECK (PORTED)
// ============================================================

function isInWorkingHours(unixTimestamp) {
  const date = new Date(unixTimestamp * 1000);
  const muscatHour = (date.getUTCHours() + 4) % 24;  // GMT+4
  return muscatHour >= WORKING_HOURS_START && muscatHour < WORKING_HOURS_END;
}

// ============================================================
// 11. MAIN ENTRY — n8n Code Node body
// ============================================================
//
// In n8n, the Code node receives `items` and returns an array.
// Wire this code node AFTER the Webhook node and any preceding fetch nodes
// (history fetch, KB fetch). Place Gemini call AFTER this node, then
// another Code node calls sanitizeReply + buildOutboundTextPayload.

(async () => {
  const rawPayload = items[0].json;

  const event = normalizeInbound(rawPayload);
  if (event.skip) {
    return [{ json: { skip: true, reason: event.reason, version: VERSION } }];
  }

  // === Coexistence echo: staff replied via WA Business App ===
  if (event.isEcho) {
    return [{
      json: {
        skip: true,
        reason: 'coexistence_echo',
        action: 'mark_human_reply',
        from: event.from,
        timestamp: event.timestamp,
        cooloffMinutes: HUMAN_COOLOFF_MINUTES,
        version: VERSION,
      },
    }];
  }

  // === Working hours guard ===
  if (!isInWorkingHours(event.timestamp)) {
    // Outside 9am-9pm Muscat: log but don't auto-reply (per CLAUDE.md rule 3)
    return [{
      json: {
        skip: true,
        reason: 'outside_working_hours',
        from: event.from,
        version: VERSION,
      },
    }];
  }

  // === Voice transcription (audio messages) ===
  if (event.type === 'audio' && event.audio) {
    // Pass to next node which will:
    //   1. GET https://waba-v2.360dialog.io/{media_id}  → returns { url, ... }
    //   2. GET that url with same auth header → binary
    //   3. Send to Gemini multimodal for transcription
    //   4. Re-enter this code path with transcribed text + voice confirmation echo
    return [{
      json: {
        action: 'transcribe_audio',
        mediaId: event.audio.id,
        from: event.from,
        contextRef: event.messageId,
        version: VERSION,
      },
    }];
  }

  // === Text message processing path ===
  if (event.type !== 'text' || !event.text) {
    return [{
      json: {
        skip: true,
        reason: `unsupported_type_${event.type}`,
        version: VERSION,
      },
    }];
  }

  // History is fetched by a preceding n8n node — assumed available on items[0].json.history
  const history = items[0].json.history ?? [];
  const lastMsgTs = history[0]?.timestamp ?? 0;

  // === Greeting short-circuit ===
  if (isGreetingTrigger(event.text, lastMsgTs, event.timestamp)) {
    return [{
      json: {
        action: 'send_text',
        to: event.from,
        text: WELCOME_MESSAGE,
        contextRef: event.messageId,
        skipGemini: true,
        tag: 'welcome',
        version: VERSION,
      },
    }];
  }

  // === Camp routing + KB ===
  const camp = detectCamp(event.text, history);
  // [TODO] — fetch KB from the right Sheet via preceding HTTP node, expose on items[0].json.kb

  // === Build prompt for Gemini (next node) ===
  const stage = detectStage(event.text, history);
  const religiousGuardrail = getReligiousGuardrail(event.text);
  const kbBlock = formatKB(items[0].json.kb);

  const prompt = buildGeminiPrompt({
    systemInstruction: '[PORT FROM v5: full system instruction with AI disclosure, brevity rules, [TRANSFER] usage, Maqraa rule, etc.]',
    kbBlock,
    conversationHistory: history.slice(0, MAX_HISTORY_MESSAGES),
    religiousGuardrail,
    stage,
    userMessage: event.text,
    contactName: event.contactName,
  });

  return [{
    json: {
      action: 'call_gemini',
      prompt,
      // Pass-through metadata for the post-Gemini sanitize/send step
      meta: {
        to: event.from,
        contextRef: event.messageId,
        camp,
        stage,
        version: VERSION,
      },
    },
  }];
})();
