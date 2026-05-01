# Pilares + Cultura

Ferramenta web para a dinamica "Pilares + Cultura" do metodo GPMV (Master Point Cursos), usada em palestras presenciais ministradas pelo Salatiel Batista.

## Visao geral

Cada palestra = uma turma. Participantes acessam via QR code, fazem autoavaliacao em 10 pilares, escolhem 1 compromisso, e veem resultado individual. O Salatiel administra turmas e ve mural realtime + drill-down individual.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS (paleta marrom/creme/dourado herdada do prototipo HTML)
- Supabase (Postgres + Realtime + RLS)
- Vercel (hospedagem)
- Dominio: `pilares.salatielbatista.com.br`

## Estrutura

```
referencia/                              # HTML single-file original (referencia visual)
supabase/schema.sql                      # schema, RLS e realtime
src/lib/                                 # pilares, supabase clients, slug, phone, admin-auth
src/app/page.tsx                         # landing
src/app/t/[slug]/page.tsx                # tela do participante (4 etapas)
src/app/t/[slug]/mural/page.tsx          # mural publico realtime
src/app/admin/                           # painel administrativo (login + CRUD turmas)
src/app/api/                             # rotas API (server-side)
```

## Rotas

### Publicas
- `/` — landing
- `/t/[slug]` — fluxo do participante (cadastro -> diagnostico -> compromisso -> resultado)
- `/t/[slug]/mural` — mural realtime

### Admin (cookie httpOnly)
- `/admin` — login
- `/admin/turmas` — lista
- `/admin/turmas/nova` — criar
- `/admin/turmas/[slug]` — detalhe (QR + drill-down)

### API
- `POST /api/participantes` — cria participante
- `POST /api/participantes/diagnostico` — salva 10 notas
- `POST /api/participantes/compromisso` — salva compromisso
- `POST /api/admin/login` — autentica
- `POST /api/admin/logout` — limpa cookie
- `GET/POST /api/admin/turmas` — lista/cria turma
- `POST /api/admin/encerrar` — encerra turma

## Setup local

1. `npm install`
2. Copie `.env.example` para `.env.local` e preencha as 4 variaveis.
3. No Supabase, execute `supabase/schema.sql` no SQL Editor.
4. `npm run dev` -> http://localhost:3000

## Deploy

Cada push para `main` dispara deploy automatico no Vercel.

Variaveis de ambiente no Vercel:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_PASSWORD`

DNS: CNAME `pilares` -> `cname.vercel-dns.com` (Cloudflare, proxied=false).
