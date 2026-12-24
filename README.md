# Lâmina — Tarot de Marselha

Web app / PWA em português do Brasil dedicado ao **Tarot de Marselha** histórico, usando exclusivamente xilogravuras em domínio público de **Jean Dodal (Lyon, 1701–1715)** com textos 100% originais para iniciantes.

## Recursos principais
- **78 Lâminas em Domínio Público:** 22 Arcanos Maiores (`0 O Louco` a `XXI O Mundo`, ordem clássica VIII A Justiça / XI A Força) + 56 Arcanos Menores (**Paus, Copas, Espadas e Ouros** — Ás a 10 + Valete, Cavaleiro, Rainha e Rei), otimizadas em `.webp` em `public/cards/` (veja `public/cards/ATTRIBUTION.md`).
- **6 Tiragens Clássicas:** Carta do Dia, Passado/Presente/Futuro, Conselho Rápido, Decisão A vs B, Cruz Simples (*Tirage en Croix*) e Cruz Celta, nos modos virtual e baralho físico.
- **Cartas Invertidas Opcionais:** desativadas por padrão para facilitar a curva de aprendizado, com ativação rápida na tela de tiragem ou em Configurações.
- **Motor 3D Holográfico & Giroscópio:** relevo dourado em GPU pura (`HoloCard` + `CardInspectModal`) com drag 3D, giroscópio e suporte a `prefers-reduced-motion`.
- **Áudio Espacial 8D Sem Ruído:** 10 efeitos rituais + 5 paisagens sonoras elementais em loop gapless via Web Audio API (`audioSession.type = 'ambient'` no iOS Safari).
- **PWA Offline Real:** Service Worker com cache-first para as 78 cartas WebP e suporte a `Range/206` para áudios no Safari iOS.
- **Diário, Estudos & IA Gemini:** sincronização privada via Firebase Auth + Firestore (`lamina-tarot-db`), exportação JSON/PDF, compartilhamento em Stories, trilha de estudos estilo Duolingo com Flashcards 3D e síntese com Gemini API.

## Desenvolvimento local

```bash
bun install
bun run dev
```

## Build & Deploy

```bash
bun run build
bun run deploy:stage
```
