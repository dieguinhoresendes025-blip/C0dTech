# Project memory

## Product intent & audience

- Site da "Codtech", agência digital (recriado a partir do site publicado em `digital-agency-websi-juza.bolt.host`).
- Objetivo central: captar leads — pedido de conversa vai direto ao WhatsApp do dono (+55 47 8914-1306).
- Público: empresas/potenciais clientes que desejam conversar sobre projetos digitais.
- Área autenticada: usuários criam conta (e-mail/senha) e veem seus próprios pedidos num painel ("Meus pedidos").

## Brand personality & voice

- Tom profissional de agência digital; mensagens de feedback em português, claras e amigáveis.
- Identidade visual: **preto com roxo** — roxo nos destaques, botões, bordas e estados de hover/interação.

## Visual design & UX direction

- Fundo preto com acentos roxos (não trocar o preto; roxo aplicado em botões, destaques, bordas, hover).
- Logo enviada pelo usuário é a marca principal: usada no topo do site, nas telas de entrar/criar conta, no painel e como favicon.
- Seções: hero, processo em 3 etapas, portfólio, seção "Conversa" (formulário), rodapé; topo com botões "Entrar"/"Criar conta" (ou "Meus pedidos" quando logado).
- Formulário: nome, e-mail, WhatsApp, empresa, mensagem sobre o negócio; e-mail vem preenchido/bloqueado com o da conta.
- Padrão de UX preferido: confirmação visível na tela após envio e erro claro com convite a tentar novamente (formulário nunca "desaparece").

## Decisions, constraints & rationale

- Stack: Vite + React (JSX) com Tailwind, hooks e `lucide-react`; evitar pacotes extras (ver `.bolt/prompt`).
- Autenticação obrigatória para enviar pedido: sem conta, a seção "Conversa" mostra convite para entrar/criar conta.
- Ao enviar: pedido salvo no Supabase (tabela `conversation_requests`) **e** WhatsApp abre automaticamente (wa.me) com mensagem pronta preenchida para +55 47 8914-1306.
- RLS: usuários autenticados veem apenas seus próprios pedidos; inserção exige autenticação.
- Logo do usuário adicionada ao projeto como asset de marca + favicon.
- Build e checagem de tipos passando sem erros.

## Open questions & assumptions

- Papéis do painel ainda ambíguos: assumido que é acompanhamento do próprio cliente; pode precisar de visão administrativa para o dono.
- Usuário mencionou "ir para o número do site": implementado como WhatsApp; confirmar se quer salvar apenas no banco ou também outro encaminhamento.