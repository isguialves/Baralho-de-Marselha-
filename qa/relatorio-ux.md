# Relatório Contínuo de UI/UX & QA — Lâmina

- **Status:** Ativo (`auto-fix-commit-deploy`)
- **Gatilho:** A cada nova versão do app (`package.json`)
- **Última versão base:** `1.6.2` (`5b513b1` · revisão `tarot-marselha-00049-2nq`)
- **URL ao vivo:** https://tarot-marselha-235509306814.us-west2.run.app
- **Comandos no chat:**
  - `/testeparar` — pausa o testador e retorna o relatório completo de tudo o que foi feito.
  - `/testeexecutar` — retoma a auditoria e correções exatamente do próximo item em `qa/state.json`.

## Diretrizes Internacionais Verificadas
1. **WCAG 2.2 AA** — contraste de texto/botões (temas Escuro Editorial e Claro Pergaminho), rótulos `aria-label`, foco visível, navegação por teclado e respeito a `prefers-reduced-motion`.
2. **10 Heurísticas de Nielsen** — feedback de estado, prevenção de erros, consistência, clareza de rótulos e estados vazios.
3. **iOS HIG / Material 3** — alvos de toque mínimos (`>= 44×44 px`), `safe-area-inset-*`, ausência de sobreposição com a barra inferior flutuante e rolagem fluida.
4. **Qualidade Técnica** — ausência de overflow horizontal (`390×844` e `1280×800`), build limpo, console sem erros e integridade de ativos.

## Fila Inicial de Auditoria
- [ ] Home / Leitura: Carta do Dia (Tarot, Cigano, Prism) e seletor de baralho
- [ ] Fluxo de tiragem: configuração, embaralhar/virar, layout de mesa e cartas predominantes
- [ ] Modal 3D (`CardInspectModal`): contraste, fechamento acima da barra inferior, áudio 8D e mudo
- [ ] Análise com IA: login + consentimento (10/dia), resumo no topo, conclusão destacada e TTS feminino/masculino
- [ ] Exportação para Instagram Stories (Marselha, Lilifer, Lenormand, Prism + síntese IA)
- [ ] Baralho (`DeckExplorer`): alinhamento do seletor de 4 baralhos, filtros e busca vazia
- [ ] Diário (`JournalView`): tags de baralho, atualização com IA, exclusão e exportação
- [ ] Estudos (`StudyView`) e Conta (`AccountView`): arquivos offline, créditos dos 4 baralhos e reset do app

## Histórico de Rodadas
_Nenhuma rodada automática executada ainda. A primeira rodada ocorrerá automaticamente na próxima nova versão (ou quando você digitar `/testeexecutar`)._
