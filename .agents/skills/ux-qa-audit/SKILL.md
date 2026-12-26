---
name: ux-qa-audit
description: Audita o site/app Lâmina — Tarot de Marselha como um usuário real em busca de bugs, atritos de UX e melhorias.
---

# Auditoria UX & QA por Persona

Quando solicitado a auditar uma URL (ex.: `https://tarot-marselha-235509306814.us-west2.run.app`) ou o projeto, aja como um usuário comum que nunca viu o app antes, priorizando uso mobile com uma mão (especialmente iPhone):

## O que testar
1. **Primeiro contato:**
   - A proposta do app **Lâmina — Tarot de Marselha** fica clara nos primeiros 5 segundos?
   - O **Onboarding (guia de 3 passos)** deixa claro que o login é opcional e permite pular ou iniciar uma leitura rapidamente?
   - Há texto cortado, contraste baixo (nos temas **Escuro Editorial** e **Claro Pergaminho**) ou rótulos confusos?

2. **Navegação e fluxos principais:**
   - **Barra inferior (5 abas):** `Leitura`, `Baralho`, `Diário`, `Estudos` e `Conta` — rótulos claros, área segura (`safe-area-inset-bottom`) e transição fluida.
   - **Leitura (Hub / Home):** busca rápida (ex.: `"O Sol"`, `"Cruz"`), **Lâmina do Dia**, atalhos 2×2 de tiragens, alternador `Virtual / Físico`, drawer *"Ver todas as tiragens"* e Calendário Lunar compacto.
   - **Jornada de tiragem:** escolher método → configurar intenção/pergunta e chips rápidos → alternar cartas invertidas → *Embaralhar e cortar* (ou *Sortear direto*) → virar lâminas → abrir **modal 3D** (inclinação/drag, normal/invertida, som renascentista 8D e setas anterior/próxima) → **Análise com IA Gemini** / copiar prompt → salvar no Diário / gerar Story.
   - **Baralho (78 lâminas):** busca, filtros por Arcanos Maiores e 4 naipes (`Paus`, `Copas`, `Espadas`, `Ouros`), guia rápido e inspeção 3D.
   - **Diário:** estado deslogado (login opcional), skeleton de carregamento, estado vazio com CTA, lista expandida, pódio de naipes, exportação JSON/PDF e **modal de confirmação antes de excluir**.
   - **Estudos:** Desafio Diário, trilha de módulos, Treino de Erros, Flashcards 3D e histórico de sessões.
   - **Conta & Ajustes:** perfil/login Google, preferências (tema, invertidas, som 8D, reduzir animações), chave Gemini, download offline, guias, atribuição **CC BY 3.0** (CBD / Nicolas Conver 1760) e **Resetar o aplicativo** (modal explicando exatamente o que será excluído).

3. **Erros e bordas:**
   - Buscar termos inexistentes (`"zzzzzz"`) na Home, Baralho e seletor de Baralho Físico — verificar se há estado vazio acolhedor com botão de limpar busca.
   - Enviar pergunta vazia, chave Gemini inválida ou testar ação com internet desconectada/offline (banners claros com botão *"Tentar novamente"*).
   - Clicar rápido e repetidamente em botões (virar cartas, trocar abas, salvar, abrir/fechar modais).
   - Usar o botão Voltar, fechar sheets com `Esc`/arraste e recarregar a página (F5/reload) no meio do fluxo.
   - Conferir pedidos de permissão no momento certo (pré-prompt do giroscópio 3D antes do diálogo nativo do iOS e login Google apenas ao salvar/sincronizar).

4. **Mobile vs. Desktop:**
   - Testar pelo menos em **mobile (`390×844` — iPhone)** e **desktop (`1280×800`)**.
   - Verificar **overflow horizontal** (`scrollWidth <= innerWidth`).
   - Verificar se **todos os alvos de toque têm no mínimo `44×44 px`** (ideal `48 px` em CTAs) com espaçamento adequado.
   - Confirmar que barra inferior, cabeçalho, toasts, banners offline e modais não cobrem conteúdo essencial.

5. **Inspeção técnica (quando houver browser/console):**
   - Registrar erros e avisos relevantes no console (exceções JS, erros de hidratação/React, SW).
   - Registrar requisições falhando (`4xx`/`5xx`), problemas de `Range/206` em áudio ou cache desatualizado.
   - Verificar imagens quebradas, cortes/bordas brancas indevidas nas cartas CBD (`.webp`) e carregamento de verso clássico (`back.webp`).
   - No iPhone/áudio: confirmar que abrir cartas a partir de qualquer aba (`Leitura`, `Baralho`, `Diário`) respeita a preferência de mudo e não apresenta travamentos.

## Formato obrigatório do relatório
Para cada problema encontrado, informe:
- **Severidade:** Crítico / Alto / Médio / Baixo
- **Onde:** rota/tela + viewport (mobile ou desktop)
- **Passos para reproduzir:** passo a passo exato
- **O que aconteceu vs. o que era esperado**
- **Sugestão objetiva de correção**

Não altere código automaticamente sem confirmação; primeiro entregue o relatório.
