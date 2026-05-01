# Pilares Cultura — Design Guidelines

Documento normativo para redesign visual da ferramenta. Substitui a paleta marrom/creme atual (Georgia serif + tons de padaria) por uma linguagem premium contemporânea, alinhada à autoridade da marca Salatiel Batista.

Autoria: Juliana, Sub-gerente Operacional.
Implementação: Paulo (paulo-dev).

---

## 0. Tom visual em uma frase

Premium contemporâneo, com leve toque editorial e energia de evento ao vivo. Sem infantilidade, sem corporativismo frio.

---

## 1. Paleta de cores

Direção escolhida: dark mode premium como base, com modo claro disponível para o admin (planilhas e formulários longos cansam menos em fundo claro). A cor de destaque mantém o teal #3A9E9C que já é parte do sistema de marca em salatielbatista.com.br, garantindo coerência visual entre os produtos.

Justificativa do dark: o mural é projetado em telão durante palestra (fundo escuro destaca os cards de compromisso vindo em tempo real), e o uso participante é majoritariamente noturno/ambiente de evento. Dark mode posiciona o produto como ferramenta profissional, não como app de consumidor.

5 cores oficiais:

| Token       | Hex        | Uso                                                         |
|-------------|------------|-------------------------------------------------------------|
| ink-950     | `#0A0E1A`  | Fundo principal (dark) — quase preto com sutil viés azul    |
| ink-800     | `#161B2C`  | Superfícies elevadas (cards, modais, nav)                   |
| teal-500    | `#3A9E9C`  | Cor de destaque, CTAs primárias, acentos, links             |
| paper-50    | `#F5F1EA`  | Texto principal sobre dark / fundo principal no modo claro  |
| crimson-600 | `#D14343`  | Estados destrutivos (excluir turma), erros, alertas         |

Cores derivadas (não contam como oficiais, são tints/shades dos 5 tokens):

- `ink-700` `#1F2538` — bordas sutis sobre superfícies escuras
- `paper-400` `#A0A4B0` — texto secundário, labels, metadados
- `teal-300` `#6FCFCD` — hover/focus do destaque, links visitados
- `teal-950/15` `#3A9E9C26` — backgrounds de chips e pills (15% alpha)
- `success-500` `#3CC68C` — confirmações pontuais (compromisso enviado)

Regra de contraste: todo texto sobre `ink-950` ou `ink-800` usa `paper-50` (corpo) ou `paper-400` (suporte). Nunca usar teal como cor de corpo de texto (só destaque, ícones, bordas, botões).

---

## 2. Tipografia

Duas famílias, ambas Google Fonts, ambas já usadas no ecossistema Salatiel:

- **Títulos e números grandes**: `Playfair Display` — serifa editorial, usada em salatielbatista.com.br. Pesos 600 (semibold) e 700 (bold). Aplica em h1 e h2 grandes (hero do participante, título do mural projetado, número do pilar em destaque).
- **Corpo, UI, dados**: `IBM Plex Sans` — sans humanista, alta legibilidade em telas pequenas e em projeção. Pesos 400, 500 e 600. Aplica em todo o resto: parágrafos, botões, inputs, labels, tabelas do admin, cards de compromisso.

Escala tipográfica (mobile primeiro, desktop entre parênteses quando muda):

| Nível        | Família     | Peso | Tamanho    | Line-height | Uso                                  |
|--------------|-------------|------|------------|-------------|--------------------------------------|
| Display      | Playfair    | 700  | 40 (56) px | 1.1         | Hero participante, mural projetado   |
| H1           | Playfair    | 600  | 28 (32) px | 1.2         | Título de tela                       |
| H2           | Playfair    | 600  | 22 (24) px | 1.25        | Título de seção, nome de pilar       |
| Body L       | IBM Plex    | 400  | 17 px      | 1.55        | Parágrafo principal participante     |
| Body         | IBM Plex    | 400  | 15 px      | 1.5         | Texto padrão UI                      |
| Caption      | IBM Plex    | 500  | 12 px      | 1.4         | Labels, metadados, timestamps        |
| Overline     | IBM Plex    | 600  | 11 px      | 1.3         | UPPERCASE com letter-spacing 0.08em  |
| Button       | IBM Plex    | 600  | 15 px      | 1           | Botões; sem uppercase forçado        |

Decisão importante: remover o `text-transform: uppercase` global dos botões do CSS atual. Uppercase só em overlines pequenos. Isso é uma das principais causas do visual datado.

Inputs: 16px mínimo no mobile (evita zoom automático do iOS).

---

## 3. Sistema de espaçamento

Base de 4px. Tokens nomeados (compatível com escala do Tailwind):

| Token | px   | Uso típico                                       |
|-------|------|--------------------------------------------------|
| 1     | 4    | Gap entre ícone e texto, ajustes finos           |
| 2     | 8    | Gap entre chips, padding interno de pills        |
| 3     | 12   | Padding vertical de inputs pequenos              |
| 4     | 16   | Padding interno padrão de cards mobile           |
| 5     | 20   | Gap entre cards na lista do mural                |
| 6     | 24   | Padding interno de cards desktop, gap de seções  |
| 8     | 32   | Margem entre blocos principais                   |
| 10    | 40   | Padding vertical de seção em desktop             |
| 12    | 48   | Espaço acima de hero em tela cheia               |
| 16    | 64   | Margem de respiro do mural projetado             |

Padrões fixos:

- **Card mobile**: padding 16px, border-radius 16px
- **Card desktop**: padding 24px, border-radius 20px
- **Botão primário**: padding 14px vertical, 24px horizontal, border-radius 12px
- **Botão secundário**: padding 10px vertical, 20px horizontal, border-radius 10px
- **Input**: padding 14px vertical, 16px horizontal, border-radius 12px
- **Largura máxima de conteúdo participante**: 480px (era 720, reduzir para sentir mais focado)
- **Largura máxima admin**: 1200px

---

## 4. Componentes-chave

### 4.1 Cards (turmas, participantes, pilares)

Base: superfície `ink-800`, border `1px solid ink-700`, border-radius 16 (mobile) / 20 (desktop). Sombra sutil `0 1px 3px rgba(0,0,0,0.4)` no estado normal.

Hover (desktop apenas): border vira `teal-500` com 40% alpha, transform `translateY(-2px)`, sombra cresce para `0 8px 24px rgba(0,0,0,0.5)`. Transição 200ms ease-out.

Pilar destacado (quando o participante seleciona um): borda esquerda de 3px em `teal-500` substitui o border full. Número do pilar em Playfair 600, 32px, em `teal-500`.

Card de compromisso no mural: nome do autor em IBM Plex 600 13px (paper-400 quando anônimo, paper-50 quando público), ação em IBM Plex 400 17px paper-50, pilar como pill no canto superior direito.

### 4.2 Botões

**Primário** (CTA do participante, "Enviar compromisso", "Confirmar"):
- Background `teal-500`, texto `ink-950`, peso 600
- Hover: background `teal-300`
- Active: scale 0.98
- Disabled: background `ink-700`, texto `paper-400`, sem cursor pointer
- Sem text-transform uppercase, sem letter-spacing exagerado, sem sombra colorida

**Secundário** (ações neutras, "Voltar", "Cancelar"):
- Background transparente, border `1px solid ink-700`, texto `paper-50`
- Hover: background `ink-800`, border `paper-400`

**Ghost** (ações dentro de cards, "Editar", "Ver mais"):
- Sem background nem border, texto `teal-500`
- Hover: sublinhado animado (border-bottom de 1px aparece em 150ms)

**Destrutivo** (NOVO — botão Excluir turma):
- Background transparente, border `1px solid crimson-600`, texto `crimson-600`
- Hover: background `crimson-600` com 12% alpha, texto se mantém crimson
- Variante sólida (dentro do modal de confirmação, no botão "Sim, excluir definitivamente"): background `crimson-600`, texto `paper-50`. Esta variante exige modal aberto, nunca aparece direto na lista.
- Posição: canto inferior direito do TurmaDetalhe, com margem-top 32px de separação visual do conteúdo principal. Ícone de lixeira (Lucide `Trash2`) à esquerda do label. Label: "Excluir turma".

### 4.3 Inputs e forms

Container do campo: label em IBM Plex 500 13px paper-400 acima do input, gap 6px.

Input em si: background `ink-950` (mais fundo que o card que o contém, dá sensação de profundidade), border `1px solid ink-700`, texto `paper-50` 16px, placeholder `paper-400`.

Focus: border passa para `teal-500`, ring de 3px `teal-500` com 20% alpha. Sem outline padrão do navegador.

Erro: border `crimson-600`, mensagem abaixo em IBM Plex 500 12px crimson-600.

Form de identificação do participante (nome + telefone): max-width 380px, gap 16px entre campos, botão primário ocupando 100% da largura do form, posicionado abaixo com margem-top 24px.

### 4.4 Tela de resultado individual

Layout: hero centralizado com max-width 480px.

- Overline: "SEU PILAR EM FOCO" (paper-400, IBM Plex 600 11px uppercase)
- Número grande do pilar: Playfair 700, 96px, teal-500, line-height 1
- Nome do pilar: Playfair 600, 28px, paper-50, abaixo do número com gap 8px
- Diagnóstico curto: Body L paper-400, max 3 linhas, gap 24px
- Card com o compromisso assumido: superfície ink-800, border-left 3px teal-500, padding 20px, contém label overline "SEU COMPROMISSO" e a frase do participante em Playfair 600 22px paper-50

Sem confetti, sem badges grandes, sem emoji. Celebração vem da hierarquia tipográfica e do destaque cromático, não de elementos lúdicos. É um momento de comprometimento adulto, não de gamificação.

### 4.5 Mural realtime (telão)

Layout grid responsivo: em projeção 1080p ou 4K, 3 colunas de cards de compromisso. No notebook do Salatiel, 2 colunas. Mobile, 1 coluna.

- Fundo: ink-950 puro, sem gradientes (gradiente desfoca em projetor)
- Header fixo no topo: nome da turma em Playfair 600 32px paper-50, contador "X compromissos · Y participantes" em IBM Plex 500 16px paper-400
- Cards entram com animação `slideInUp` 400ms ease-out, opacidade 0 → 1, translateY 16px → 0
- Card mais recente recebe glow sutil de teal-500 que fade out em 3s (chama atenção no momento da chegada)
- Tamanho de fonte do compromisso no mural: 20px no notebook, 24px ao detectar viewport > 1600px (telão). Garante leitura a 5+ metros.

Indicador de "ao vivo": pequeno dot teal-500 pulsante (animação 1.5s ease-in-out infinita, scale 1 → 1.3 → 1) ao lado do label "AO VIVO" no canto superior direito.

### 4.6 QR code no admin

Container centralizado max-width 360px. Card com padding 32px, background paper-50 (sim, claro mesmo no admin dark — QR precisa de contraste), border-radius 20px.

- QR em cima, ocupando 280x280px
- Abaixo do QR, em IBM Plex 500 13px ink-950: o slug da turma em mono (`/t/empresa-ola`)
- Acima do QR, em Playfair 600 18px ink-950: nome da turma
- Rodapé do card em IBM Plex 400 12px ink-800: "salatielbatista.com.br" — branding sutil

Botão abaixo do card: "Projetar em tela cheia" (secundário) — abre o QR em fullscreen ocupando viewport inteiro com fundo paper-50.

---

## 5. Microinterações

Todas as transições usam easing `cubic-bezier(0.4, 0, 0.2, 1)` (ease-out padrão) salvo indicação contrária. Duração padrão 200ms para hover/focus, 300ms para mudança de tela, 400ms para entrada de elementos.

- **Entre as 4 telas do participante**: fade + slide horizontal de 24px. Tela saindo: opacity 1 → 0, translateX 0 → -24px. Tela entrando: opacity 0 → 1, translateX 24px → 0. Duração 300ms.
- **Loading do realtime**: skeleton de cards (retângulos ink-700 com shimmer teal-500/10 de 1.5s loop) — não usar spinner. Skeleton dura até a primeira leva chegar.
- **Compromisso enviado**: botão primário transforma em estado success por 1.2s. Background vira success-500, ícone de check (Lucide `Check`) aparece à esquerda do label "Enviado!". Depois disso, transição para tela 4 (resultado).
- **Modal de excluir turma**: overlay `ink-950` com 75% alpha + backdrop-filter blur 8px. Modal entra com scale 0.96 → 1 e opacity 0 → 1 em 200ms. Sai com o inverso em 150ms. Modal contém: título Playfair 600 22px "Excluir turma?", corpo Body paper-400 explicando que ação é irreversível e listando o que será apagado (X participantes, Y compromissos), input de confirmação onde o admin digita o slug da turma para liberar o botão destrutivo (proteção contra clique acidental), botões "Cancelar" (secundário) e "Sim, excluir definitivamente" (destrutivo sólido, disabled até o slug ser digitado corretamente).

Reduzir movimento: respeitar `prefers-reduced-motion: reduce`. Quando ativo, todas as transições caem para 0ms exceto opacity, que mantém 150ms.

---

## 6. Mobile-first

- Touch targets mínimo 48px de altura (acima do mínimo de 44px do iOS, garante uso em sol forte com mão suada de evento)
- Fonte de corpo do participante: 17px (não 15) — palestra presencial, distância variável, ambiente nem sempre ideal
- Sem hover states no mobile (só active/pressed)
- Inputs com `inputmode` apropriado: telefone usa `inputmode="tel"`, nome usa `autocomplete="given-name"`
- Botão primário fica fixo no rodapé da viewport quando o conteúdo da tela é maior que a tela (sticky bottom com background `ink-950` e shadow superior sutil), evita o usuário precisar rolar para enviar
- Margem inferior generosa (60px) para não conflitar com home bar de iOS
- Largura máxima do conteúdo: 480px centralizado mesmo em desktop, mantém a sensação de app focado (não diluir em monitor grande)

---

## 7. Referências visuais

- **Linear** (linear.app) — dark mode premium, tipografia, hierarquia, micro-animações
- **Vercel Dashboard** — uso de superfícies elevadas em dark, restraint visual
- **Stripe Atlas / Stripe blog** — combinação serif editorial + sans humanista, sensação de produto premium adulto
- **Arc Browser landing** — hero com tipografia serif grande sem cair em luxuoso, energia contemporânea
- **Notion (modo dark)** — cards e listas legíveis sem ornamento, padrão para o admin

---

## 8. Decisões fora de escopo desta versão

Para manter a janela de implementação curta (1–2h Paulo), os itens abaixo ficam fora desta entrega e podem ser revisitados em iteração futura:

- Modo claro completo (admin em dark já resolve por hora)
- Animações 3D ou parallax
- Ilustrações customizadas
- Sistema completo de toasts (usar alert simples no canto inferior por enquanto)
- Tema sazonal/customizável por cliente

---

## 9. Checklist de aceite visual

Para o Paulo validar antes de considerar a tarefa concluída:

- [ ] Nenhum elemento usa Georgia ou serifa fora de Playfair
- [ ] Nenhum botão tem text-transform uppercase forçado
- [ ] Paleta marrom (`#7B3F00`, `#D4A574`, `#FAF3E7`, etc.) totalmente removida do CSS e do tailwind.config.ts
- [ ] Variáveis CSS no `:root` do globals.css refletem os 5 tokens oficiais
- [ ] Dark mode aplicado em participante e mural; admin pode ficar dark também nesta primeira passada
- [ ] Botão Excluir turma aparece em TurmaDetalhe, abre modal com confirmação por digitação do slug
- [ ] Em mobile real (não só DevTools), formulário de nome/telefone não causa zoom no foco
- [ ] Mural projetado em segunda tela tem fontes legíveis a 5m
- [ ] Tela de resultado individual passa a sensação de "compromisso assumido", não de "parabéns você ganhou"
