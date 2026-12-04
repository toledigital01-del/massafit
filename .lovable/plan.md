# Revisão de consistência: Plano, Semana e Compras

## O que encontrei
- Semana e Compras já usam o mesmo cálculo de semana com as suas trocas — isso continua valendo.
- **Dias de treino:** Semana e Compras usam sempre 4 treinos fixos (seg, ter, qui, sex), ignorando quantos dias de treino estão no seu perfil. A aba Hoje calcula o treino do dia separadamente, então pode mostrar "treino" num dia em que a Semana mostra "descanso" (e quantidades diferentes).
- **Plantão:** o Plano trata plantão como "todos os dias ou nenhum"; Compras guarda um número de dias e aplica aos primeiros dias da semana. Ao mudar o número em Compras, a lista deixa de bater com a Semana.
- **Metas:** cada tela monta as metas por conta própria; Compras não tem o valor padrão de visitante que o Plano tem.

## O que vou fazer
1. Uma única "configuração da semana" (metas, objetivo, refeições, preferências, trocas, dias de treino do perfil, dias de plantão) usada por Hoje, Semana e Compras.
2. Hoje passa a ser exatamente o dia correspondente da Semana — mesmas quantidades e mesmo rótulo treino/descanso.
3. Dias de plantão escolhidos no Plano valem também para Compras (Compras mostra e não recalcula diferente).
4. Compras funciona igual para visitante, usando os mesmos valores de exemplo do Plano.
5. Testes novos:
   - Hoje = dia da Semana (gramas iguais) com troca aplicada.
   - Perfil com 3 treinos: Semana e Compras usam os mesmos 3 dias.
   - Plantão marcado num dia aparece igual na Semana e em Compras.
   - Lista de 2 semanas = 2 × a soma da Semana, antes de arredondar embalagens.
6. Conferir no celular, logado, trocando um alimento e vendo Semana e Compras.

## Detalhes técnicos
- Novo helper puro `weekConfig(profile, goals, settings, prefs, states)` em `plan-engine.ts` retornando `{ base, opts }`; `plano.tsx` usa `buildWeek(...)[weekday]` para Hoje e `compras.tsx` consome o mesmo helper.
- `trainingDays: trainingWeekdays(profile.training_days)` passado em todos os pontos.
- `shiftDays` salvo como lista de dias em plan-storage, substituindo o booleano/contagem (com migração do valor antigo).
