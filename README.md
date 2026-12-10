# Curso Técnico(a) de Operação Júnior · Petrobras (foco Cesgranrio)

Curso preparatório para a ênfase **Operação** (nível médio técnico), montado a partir do edital Petrobras 2023 (Ênfase 8), do edital Petrobras 2018, do edital Transpetro 2026 (Cesgranrio) e da prova real de Técnico de Operação Júnior de 2017.

## Como usar

- **No computador:** baixe o repositório (Code → Download ZIP), descompacte e abra o `index.html` no Chrome ou no Edge.
- **Online:** ative o GitHub Pages (Settings → Pages → Branch `main`, pasta `/root`) e acesse o endereço que o GitHub mostrar.

O progresso (plano, questões e simulados) fica salvo no navegador de cada aparelho.

## O que tem

| Área | Conteúdo |
|---|---|
| Método 2h/dia | Revisão espaçada + 2 sessões de matérias intercaladas + caderno de erros |
| Plano de 6 meses | 26 semanas em ordem de pré-requisitos, com links de apostila, videoaula e questões |
| Aulas teóricas | Básicas (Português e Matemática) e específicas (Blocos I, II e III) |
| Apostilas | 11 apostilas em HTML e PDF (`pdf/`), mais as completas de básicas e específicas |
| O que mais cai | Ranking dos temas da prova de 2017 com material e treino |
| Banco de questões | 200 questões autorais no estilo Cesgranrio, com correção e explicação |
| Simulados | 3 completos (60 q), 4 básicos (10 Port. + 10 Mat.) e 3 específicos (20/10/10), com cronômetro e gabarito comentado |
| Provas anteriores | Prova 2017 (`provas/`) e resolução comentada das 60 questões |

## Observações

- As questões, apostilas e simulados foram escritos para este curso. A prova de 2017 é a original da Cesgranrio (cópia do PCI Concursos).
- A resolução da prova de 2017 não é o gabarito oficial: questões que dependem de figura estão marcadas como "ver figura" ou "provável".
- Os botões de videoaula abrem uma busca no YouTube pelo tópico.

## Pasta `fonte/`

Arquivos usados para gerar o site: `content/` (questões, apostilas em Markdown, plano), `web/` (HTML, CSS e JS) e `build.py`. Para regerar: `python fonte/build.py` (gera em `fonte/Curso_Operacao_Petrobras/`) (requer `markdown` e `pymupdf`; os PDFs usam o Chrome).
