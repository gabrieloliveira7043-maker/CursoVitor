---
titulo: Matemática – Formulário e Resumo Cesgranrio
sub: Conjuntos · Porcentagem · Equações e funções · Exponencial e log · PA e PG · Combinatória e probabilidade · Matrizes · Trigonometria · Geometrias · Juros · Estatística
bloco: Conhecimentos Básicos (10 questões)
---

> **Como a Cesgranrio cobra:** questões curtas, cálculo "limpo", mas com uma pegadinha conceitual (condição de existência do log, ordem importa ou não, base −1 com expoente par, aumentos sucessivos). Na prova de 2017 caíram: conjuntos (subconjuntos), logaritmo, equação exponencial, combinatória com restrição, PG, determinante, geometria espacial, geometria plana, geometria analítica e porcentagem.

## 1. Conjuntos
- União: n(A ∪ B) = n(A) + n(B) − n(A ∩ B). Use **diagrama de Venn**, começando pela interseção.
- Número de **subconjuntos** de um conjunto com n elementos: **2ⁿ** (inclui ∅ e o próprio conjunto).
- Diferença A − B: elementos de A que não estão em B.
- Conjuntos numéricos: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ. **Dízima periódica é racional**; √2, π, e são irracionais.

> **2017, Q11:** 2ᵖ/2^q = 32 → p − q = 5; p + q = 13 → p = 9, q = 4 → pq = **36**.

## 2. Razão, proporção, porcentagem
- Regra de três: direta (grandezas aumentam juntas) ou inversa (uma aumenta, a outra diminui). **Composta**: monte a fração isolando a incógnita e analise cada grandeza em relação a ela.
- **Fatores multiplicativos**: aumento de p% → × (1 + p/100); desconto de p% → × (1 − p/100).
- **Aumentos/descontos sucessivos se MULTIPLICAM**: +20% e −20% → 1,2 × 0,8 = 0,96 (−4%).

> **2017, Q20:** 10 → +25% → 12,50 → +20% → 15,00. Para chegar a 5,00: desconto de **R$ 10,00**.

## 3. Equações e funções
- 1º grau: f(x) = ax + b (a = coeficiente angular, b = linear).
- 2º grau: ax² + bx + c = 0; **Δ = b² − 4ac**; x = (−b ± √Δ)/2a.
  - **Soma = −b/a**; **produto = c/a**. r² + s² = (soma)² − 2·produto.
  - Vértice: **xv = −b/2a**; **yv = −Δ/4a**. a < 0 → máximo; a > 0 → mínimo.
  - Δ > 0: duas raízes reais; Δ = 0: uma (dupla); Δ < 0: nenhuma real.
- Equações "reduzidas ao 2º grau" (biquadradas, substituição de variável).

## 4. Exponencial e logaritmo
- aᵐ·aⁿ = aᵐ⁺ⁿ; aᵐ/aⁿ = aᵐ⁻ⁿ; (aᵐ)ⁿ = aᵐⁿ; a⁰ = 1; a⁻ⁿ = 1/aⁿ.
- Equação exponencial: iguale as bases (9ˣ = 27 → 3²ˣ = 3³ → x = 3/2).
- **logₐ b = x ⇔ aˣ = b**. **Condição de existência: b > 0, a > 0 e a ≠ 1** (SEMPRE teste!).
- log(a·b) = log a + log b; log(a/b) = log a − log b; log aⁿ = n·log a; mudança de base: logₐ b = log b / log a.
- Valores usuais: log 2 ≈ 0,30; log 3 ≈ 0,48; log 5 ≈ 0,70.
- Crescimento/decaimento: M(t) = M0·(1 + i)ᵗ; meia-vida: M = M0·(1/2)^(t/T).

> **2017, Q12:** log(kx) = 2log(x + 3) → kx = (x + 3)² → x² + (6 − k)x + 9 = 0. Raiz única quando Δ = 0 → (6 − k)² = 36 → k = 0 ou k = 12; para k > 12 há duas raízes positivas. Maior k: **12**.
> **2017, Q13:** aᵇ = 1 em três casos: **expoente 0** (com base ≠ 0), **base 1**, **base −1 com expoente par**. Resultado: **5** valores.

## 5. Progressões
| | PA | PG |
|---|---|---|
| Termo geral | aₙ = a₁ + (n − 1)r | aₙ = a₁·qⁿ⁻¹ |
| Soma | Sₙ = (a₁ + aₙ)·n/2 | Sₙ = a₁(qⁿ − 1)/(q − 1) |
| Soma infinita | — | S∞ = a₁/(1 − q), se −1 < q < 1 |
| Três termos | x − r, x, x + r | x/q, x, x·q |

Truque: aₙ = Sₙ − Sₙ₋₁ (quando a soma é dada por fórmula — **caiu em 2017, Q15**).

## 6. Análise combinatória e probabilidade
- **Princípio fundamental da contagem**: multiplique as possibilidades de cada etapa.
- **A ordem importa?** Sim → **arranjo** (senhas, cargos, pódio): A(n,p) = n!/(n − p)!. Não → **combinação** (comissões, grupos): **C(n,p) = n!/[p!(n − p)!]**.
- **Permutação**: Pₙ = n! (anagramas). Com repetição: n!/(a!·b!…).
- Com restrição de valor/condição: **separe em casos e some** (2017, Q14: 119 modos de comprar 3 calças gastando até R$ 400).
- **Probabilidade** = casos favoráveis / casos possíveis.
  - "E" com eventos **independentes**: P(A ∩ B) = P(A)·P(B).
  - "OU": P(A ∪ B) = P(A) + P(B) − P(A ∩ B).
  - Complementar: P(não A) = 1 − P(A) ("pelo menos um" → use o complementar).

## 7. Matrizes, determinantes e sistemas
- Produto A(m×n)·B(n×p) existe se colunas de A = linhas de B; resultado m×p. Não é comutativo.
- det 2×2 = ad − bc. det 3×3: regra de Sarrus.
- Propriedades: det(kA) = kⁿ·det A (n = ordem); det(A·B) = det A·det B; det(Aᵀ) = det A; fila nula ou filas iguais/proporcionais → det = 0; matriz triangular → produto da diagonal; trocar duas filas troca o sinal.
- **Vandermonde** (linhas 1, a, a²…): det = produto das diferenças (b − a)(c − a)(c − b) — **caiu em 2017, Q16** com m, n, p ímpares consecutivos: 2 × 4 × 2 = 16.
- Sistemas: substituição, adição, Cramer (x = Dx/D). D ≠ 0 → sistema possível e determinado.

## 8. Trigonometria
- No triângulo retângulo: **sen = oposto/hipotenusa; cos = adjacente/hipotenusa; tg = oposto/adjacente**.
- **sen²x + cos²x = 1**; tg x = sen x/cos x.
| | 30° | 45° | 60° |
|---|---|---|---|
| sen | 1/2 | √2/2 | √3/2 |
| cos | √3/2 | √2/2 | 1/2 |
| tg | √3/3 | 1 | √3 |
- Lei dos senos: a/sen A = b/sen B = c/sen C. **Lei dos cossenos: a² = b² + c² − 2bc·cos A**.
- Radianos: π rad = 180°. Ciclo trigonométrico, equações trigonométricas básicas (sen x = 1/2 → x = 30° ou 150°).

## 9. Geometria plana
- **Pitágoras**: a² = b² + c². Ternos: 3-4-5, 5-12-13, 6-8-10, 8-15-17, **7-24-25**.
- Relações métricas no triângulo retângulo: **a·h = b·c**; h² = m·n; b² = a·m.
- Áreas: retângulo b·h; triângulo b·h/2; **triângulo equilátero ℓ²√3/4** (altura ℓ√3/2); trapézio (B + b)h/2; losango D·d/2; círculo πr²; coroa π(R² − r²); setor (θ/360°)·πr².
- Soma dos ângulos internos de polígono: (n − 2)·180°.
- Semelhança de triângulos: lados proporcionais; razão das áreas = k².

## 10. Geometria espacial
| Sólido | Volume | Observação |
|---|---|---|
| Prisma / cilindro | **V = Ab·h** (cilindro: πr²h) | área lateral do cilindro: 2πrh |
| Pirâmide / cone | **V = Ab·h/3** (cone: πr²h/3) | geratriz do cone: g² = r² + h² |
| Esfera | **V = 4πr³/3** | área: 4πr² |
| Cubo | a³ | diagonal a√3; diagonal da face a√2 |
| Paralelepípedo | a·b·c | diagonal √(a² + b² + c²) |
- **1 m³ = 1.000 L**; 1 dm³ = 1 L.

> **2017, Q17:** cilindro e cone de raio 7 e altura 24 (geratriz 25 → triângulo 7-24-25); esfera de raio 3 (raio do círculo inscrito no triângulo de catetos 7 e 24: r = (7 + 24 − 25)/2 = 3). V = 1176π − 392π − 36π = **748π**.

## 11. Geometria analítica
- Distância: d = √[(x2 − x1)² + (y2 − y1)²]. Ponto médio: ((x1 + x2)/2, (y1 + y2)/2).
- Coeficiente angular: **m = Δy/Δx**. Reta: y − y0 = m(x − x0); forma reduzida y = mx + n.
- Paralelas: m1 = m2. **Perpendiculares: m1·m2 = −1** (2017, Q19: altura relativa a BC → coeficiente angular oposto do inverso).
- **Circunferência**: (x − a)² + (y − b)² = r²; da forma geral x² + y² + Dx + Ey + F = 0 → centro (−D/2, −E/2), r² = a² + b² − F.
- Parábola: y = ax² + bx + c (vértice e raízes, ver item 3).

## 12. Matemática financeira
- **Juros simples**: J = C·i·t; M = C(1 + i·t). (Taxa e tempo na mesma unidade!)
- **Juros compostos**: **M = C(1 + i)ᵗ**; J = M − C.
- Taxas equivalentes (compostos): (1 + i_anual) = (1 + i_mensal)¹².

## 13. Estatística básica (edital Transpetro/Cesgranrio)
- **Média** = soma/quantidade. **Mediana**: valor central do rol ordenado (se par, média dos dois centrais). **Moda**: valor mais frequente.
- **Amplitude** = máximo − mínimo. **Variância** = média dos quadrados dos desvios em relação à média. **Desvio padrão** = √variância.
- Somar uma constante a todos os dados muda a média, mas não o desvio padrão; multiplicar por k multiplica ambos por k.

## Checklist de prova
1. Log: condição de existência. 2. Combinatória: a ordem importa? 3. Porcentagem: multiplique fatores. 4. Volume: unidade (m³ ↔ L). 5. Matriz: det(kA) = kⁿ·det A.
