# LeadRadar

LeadRadar este un modul CRM privat din portofoliul Next.js, accesibil la `/leadradar`. Nu apare în navigația publică și este marcat `noindex`.

## Scop

- Urmărirea lead-urilor (firme) pentru outreach B2B
- Status CRM, note și activități
- Pregătire pentru automatizări (job-uri, worker-i) pe industrii configurabile

## Arhitectură

| Strat | Rol |
| --- | --- |
| `src/app/leadradar/(auth)` | Autentificare admin (faza 1: cookie + env) |
| `src/app/leadradar/(app)` | UI aplicație (shell propriu) |
| `src/app/api/leadradar/*` | API route handlers |
| `src/lib/leadradar/*` | Tipuri, auth, store (demo în memorie sau Supabase) |
| `config/leadradar/industries/*` | Config per industrie |
| `supabase/migrations/*_leadradar_*.sql` | Schema izolată (`lr_*`) — **nu** partajează proiectul Supabase al aplicației fitness |

## Mod demo vs producție

Fără variabile `LEADRADAR_SUPABASE_*`, API-ul folosește un **store în memorie** populat cu firme `[DEMO]`. Cu Supabase configurat, datele persistă în tabelele `lr_*`.

## Autentificare (faza 1)

- `ADMIN_EMAILS` — listă separată prin virgulă
- `LEADRADAR_ADMIN_PASSWORD` — parolă comună admin
- `LEADRADAR_SESSION_SECRET` — secret pentru semnarea cookie-ului de sesiune

## Documentație

- [LEADRADAR_SETUP.md](./LEADRADAR_SETUP.md) — variabile și rulare locală
- [LEADRADAR_CHECKLIST.md](./LEADRADAR_CHECKLIST.md) — lansare și verificări

## CLI

```bash
node workers/leadradar/cli.mjs doctor
```