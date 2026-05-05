# pfiqdam — Iqdam Cloud API Service

> Production-grade WhatsApp AI service for Iqdam Academy via 360dialog Cloud API (Coexistence mode).

**Status:** Phase 0 (initial setup) · 5 May 2026
**Owner:** Primeflow Digital Consulting
**Customer:** Iqdam Educational Academy (Oman)
**Migration target:** FlowOps Phase 9 Channels Module (Q3 2026+)

---

## What this is

A WhatsApp Business automation that:

- Receives messages on Iqdam's official Oman number via Meta Cloud API (through 360dialog as BSP)
- Routes them through camp-specific knowledge bases (Barka / Salalah / Turkey / Maqraa)
- Generates contextual replies via Gemini 2.0 Flash inside an n8n workflow
- Coexists with WhatsApp Business App: Iqdam staff still reply manually from the phone, AI fills gaps

## What this is NOT

- Not a SaaS product
- Not a sibling of [pfwpservice](../pfwpservice) (which is now frozen as a Primeflow demo on Baileys)
- Not multi-tenant — Iqdam only
- Not permanent — Iqdam will migrate to Primeflow's direct Meta Cloud API once approved

---

## Stack

| Layer | Choice |
|---|---|
| WhatsApp transport | **360dialog Cloud API** (BSP, Direct plan) |
| Mode | **Coexistence** (App + API on same number) |
| Workflow engine | n8n on `flow.primeflow.co` |
| AI model | Gemini 2.0 Flash |
| Knowledge bases | 4 × Google Sheets (one per camp) |
| Audio transcription | Gemini multimodal |
| Hosting | n8n cloud (no self-hosted infra for this project) |

---

## Repository structure

```
pfiqdam/
├── CLAUDE.md            # AI co-pilot guide — read first
├── HANDOFF.md           # session continuity
├── PHASES.md            # execution plan
├── docs/
│   ├── decisions/       # ADRs
│   ├── learnings/       # quirks discovered in production
│   ├── runbooks/        # operational procedures
│   └── customer-log/    # incidents and feedback
├── n8n-workflows/       # exported workflow JSONs
└── lib/                 # n8n Code Node logic
```

---

## Why 360dialog (and not Baileys / direct Cloud API)

- **Not Baileys**: ban risk, no official path, can't run the Iqdam campaign safely
- **Not direct Cloud API**: Primeflow's Meta App Review still pending (submitted 18 April 2026)
- **360dialog**: official Meta BSP, fast onboarding, Coexistence support, clean migration path when Primeflow is approved

See `docs/decisions/ADR-0002-360dialog-vs-other-bsps.md` for full reasoning.

---

## Why Coexistence

Iqdam's number has been live on WhatsApp Business App for years with active conversations and contacts. Standard registration would orphan all of that. Coexistence keeps the App working while exposing the same number to the API for AI augmentation.

See `docs/decisions/ADR-0001-coexistence-vs-standard.md`.

---

## License

Proprietary. All rights reserved. © 2026 Primeflow Digital Consulting.
