// Supabase clients (browser + server + admin)
import { createClient, SupabaseClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

if (!URL && typeof window === "undefined") {
  // No build sem env vars o Next pode chamar isso. Nao quebra hard, so loga.
  // Em runtime de prod tem que estar definido.
  // eslint-disable-next-line no-console
  console.warn("[supabase] NEXT_PUBLIC_SUPABASE_URL ausente");
}

// Cliente publico (usa anon key) — pode rodar no browser e no server.
export function supabasePublic(): SupabaseClient {
  return createClient(URL, ANON, {
    auth: { persistSession: false },
    realtime: { params: { eventsPerSecond: 5 } },
  });
}

// Cliente admin (service role) — APENAS em rotas server-side. Bypassa RLS.
export function supabaseAdmin(): SupabaseClient {
  if (!SERVICE) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY nao configurado");
  }
  return createClient(URL, SERVICE, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

// Tipos compartilhados
export type Turma = {
  id: string;
  slug: string;
  cliente_nome: string;
  mural_anonimo: boolean;
  encerrada: boolean;
  criada_em: string;
};

export type Participante = {
  id: string;
  turma_id: string;
  nome: string;
  telefone: string;
  criado_em: string;
};

export type Diagnostico = {
  id: string;
  participante_id: string;
  pilar_id: number;
  nota: number;
};

export type Compromisso = {
  id: string;
  participante_id: string;
  pilar_id: number;
  acao: string;
  criado_em: string;
};
