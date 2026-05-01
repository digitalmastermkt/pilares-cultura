-- Pilares + Cultura — Schema Supabase
-- Aplicar no SQL Editor do projeto Supabase
-- (idempotente: pode rodar varias vezes)

-- ============== TABELAS ==============

create table if not exists turmas (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  cliente_nome text not null,
  mural_anonimo boolean not null default false,
  encerrada boolean not null default false,
  criada_em timestamptz not null default now()
);

create table if not exists participantes (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references turmas(id) on delete cascade,
  nome text not null,
  telefone text not null,
  criado_em timestamptz not null default now(),
  unique (turma_id, telefone)
);

create table if not exists diagnosticos (
  id uuid primary key default gen_random_uuid(),
  participante_id uuid not null references participantes(id) on delete cascade,
  pilar_id int not null check (pilar_id between 1 and 10),
  nota int not null check (nota between 1 and 5),
  unique (participante_id, pilar_id)
);

create table if not exists compromissos (
  id uuid primary key default gen_random_uuid(),
  participante_id uuid not null references participantes(id) on delete cascade unique,
  pilar_id int not null check (pilar_id between 1 and 10),
  acao text not null,
  criado_em timestamptz not null default now()
);

-- ============== INDICES ==============

create index if not exists idx_participantes_turma on participantes (turma_id);
create index if not exists idx_diag_part on diagnosticos (participante_id);
create index if not exists idx_comp_part on compromissos (participante_id);

-- ============== RLS ==============

alter table turmas        enable row level security;
alter table participantes enable row level security;
alter table diagnosticos  enable row level security;
alter table compromissos  enable row level security;

-- Politica: turmas — qualquer um le; ninguem escreve via anon (apenas service_role).
drop policy if exists "turmas_select_anon" on turmas;
create policy "turmas_select_anon" on turmas
  for select using (true);

-- Politica: participantes — anon pode ler e inserir (em turma nao encerrada).
drop policy if exists "participantes_select_anon" on participantes;
create policy "participantes_select_anon" on participantes
  for select using (true);

drop policy if exists "participantes_insert_anon" on participantes;
create policy "participantes_insert_anon" on participantes
  for insert with check (
    exists (
      select 1 from turmas t
      where t.id = participantes.turma_id and t.encerrada = false
    )
  );

drop policy if exists "participantes_update_anon" on participantes;
create policy "participantes_update_anon" on participantes
  for update using (
    exists (
      select 1 from turmas t
      where t.id = participantes.turma_id and t.encerrada = false
    )
  )
  with check (
    exists (
      select 1 from turmas t
      where t.id = participantes.turma_id and t.encerrada = false
    )
  );

-- Politica: diagnosticos — anon pode ler/inserir/atualizar se turma da do participante nao estiver encerrada.
drop policy if exists "diag_select_anon" on diagnosticos;
create policy "diag_select_anon" on diagnosticos
  for select using (true);

drop policy if exists "diag_insert_anon" on diagnosticos;
create policy "diag_insert_anon" on diagnosticos
  for insert with check (
    exists (
      select 1 from participantes p
      join turmas t on t.id = p.turma_id
      where p.id = diagnosticos.participante_id and t.encerrada = false
    )
  );

drop policy if exists "diag_update_anon" on diagnosticos;
create policy "diag_update_anon" on diagnosticos
  for update using (
    exists (
      select 1 from participantes p
      join turmas t on t.id = p.turma_id
      where p.id = diagnosticos.participante_id and t.encerrada = false
    )
  )
  with check (
    exists (
      select 1 from participantes p
      join turmas t on t.id = p.turma_id
      where p.id = diagnosticos.participante_id and t.encerrada = false
    )
  );

drop policy if exists "diag_delete_anon" on diagnosticos;
create policy "diag_delete_anon" on diagnosticos
  for delete using (
    exists (
      select 1 from participantes p
      join turmas t on t.id = p.turma_id
      where p.id = diagnosticos.participante_id and t.encerrada = false
    )
  );

-- Politica: compromissos — anon pode ler/inserir/atualizar (turma aberta).
drop policy if exists "comp_select_anon" on compromissos;
create policy "comp_select_anon" on compromissos
  for select using (true);

drop policy if exists "comp_insert_anon" on compromissos;
create policy "comp_insert_anon" on compromissos
  for insert with check (
    exists (
      select 1 from participantes p
      join turmas t on t.id = p.turma_id
      where p.id = compromissos.participante_id and t.encerrada = false
    )
  );

drop policy if exists "comp_update_anon" on compromissos;
create policy "comp_update_anon" on compromissos
  for update using (
    exists (
      select 1 from participantes p
      join turmas t on t.id = p.turma_id
      where p.id = compromissos.participante_id and t.encerrada = false
    )
  )
  with check (
    exists (
      select 1 from participantes p
      join turmas t on t.id = p.turma_id
      where p.id = compromissos.participante_id and t.encerrada = false
    )
  );

-- ============== REALTIME ==============
-- Habilitar realtime nas 4 tabelas (replica de mudancas via WAL).
-- No Dashboard Supabase: Database > Replication > supabase_realtime
-- Aqui faco via SQL pra garantir:

alter publication supabase_realtime add table turmas;
alter publication supabase_realtime add table participantes;
alter publication supabase_realtime add table diagnosticos;
alter publication supabase_realtime add table compromissos;
