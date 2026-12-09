# LeadRadar — configurare

## Cerințe

- Node.js 20+
- Proiect portofoliu: `npm install` în `paul-bradeanu`

## Variabile de mediu

Copiază `.env.example` în `.env.local` și completează:

| Variabilă | Obligatoriu | Descriere |
| --- | --- | --- |
| `ADMIN_EMAILS` | Da (prod) | Email-uri admin, separate prin virgulă |
| `LEADRADAR_ADMIN_PASSWORD` | Da (prod) | Parola pentru login LeadRadar |
| `LEADRADAR_SESSION_SECRET` | Da (prod) | Min. 32 caractere aleatoare |
| `LEADRADAR_SUPABASE_URL` | Nu | URL proiect Supabase **dedicat** LeadRadar |
| `LEADRADAR_SUPABASE_SERVICE_ROLE_KEY` | Nu | Cheie service role (doar server) |

**Important:** Nu folosiți proiectul Supabase al aplicației fitness. Migrațiile se aplică manual pe proiectul LeadRadar când sunteți gata.

## Rulare locală (mod demo)

```bash
cd paul-bradeanu
npm run dev:site
```

Deschideți [http://localhost:3000/leadradar/login](http://localhost:3000/leadradar/login).

Fără `LEADRADAR_SUPABASE_*`, datele demo rămân în memorie (reset la restart).

## Rulare cu Supabase

1. Creați un proiect Supabase nou pentru LeadRadar.
2. Aplicați migrația locală (CLI Supabase sau SQL editor pe proiectul nou):

   `supabase/migrations/20261209120000_leadradar_core.sql`

3. Setați `LEADRADAR_SUPABASE_URL` și `LEADRADAR_SUPABASE_SERVICE_ROLE_KEY`.
4. Reporniți serverul Next.js.

## Verificare rapidă

```bash
node workers/leadradar/cli.mjs doctor
```

## Date exportate local

Directorul `leadradar-data/` (ignorat în git) poate fi folosit pentru exporturi viitoare; în faza 1 nu este obligatoriu.