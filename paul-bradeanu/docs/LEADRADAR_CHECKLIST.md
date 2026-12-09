# LeadRadar — checklist

## Înainte de primul login

- [ ] `.env.local` cu `ADMIN_EMAILS`, `LEADRADAR_ADMIN_PASSWORD`, `LEADRADAR_SESSION_SECRET`
- [ ] `node workers/leadradar/cli.mjs doctor` — fără erori critice
- [ ] `/leadradar` nu apare în Header/Footer
- [ ] Metadata `noindex` pe rutele `/leadradar/*`

## Mod demo (fără Supabase)

- [ ] Login cu email din `ADMIN_EMAILS` și parola setată
- [ ] Lista lead-uri afișează firme `[DEMO]`
- [ ] Creare lead nouă din API/UI
- [ ] Detaliu lead — actualizare status CRM

## Cu Supabase LeadRadar

- [ ] Proiect Supabase separat de aplicația fitness
- [ ] Migrația `20261209120000_leadradar_core.sql` aplicată **doar** pe acel proiect
- [ ] `LEADRADAR_SUPABASE_URL` + `LEADRADAR_SUPABASE_SERVICE_ROLE_KEY` setate
- [ ] Lead-uri persistă după restart server

## Securitate

- [ ] Parola admin nu este commitată
- [ ] Service role key doar pe server (fără prefix `NEXT_PUBLIC_`)
- [ ] Cookie sesiune `httpOnly`, `secure` în producție

## Operațional

- [ ] Documentație citită: [LEADRADAR.md](./LEADRADAR.md)
- [ ] Plan pentru backup `lr_*` pe proiectul Supabase dedicat