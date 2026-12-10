---
titulo: Eletricidade, Eletromagnetismo, Radiação e Eletrônica
sub: Eletrostática · Corrente e circuitos · Potência · Eletromagnetismo e indução · Ondas eletromagnéticas · Diodos e LEDs
bloco: Blocos I e II
---

## 1. Eletrostática

- Carga elementar: e = 1,6 × 10⁻¹⁹ C. Q = n·e. Cargas iguais se repelem; opostas se atraem.
- Processos de eletrização: atrito (cargas opostas), contato (mesmo sinal), indução (sinal oposto ao indutor).
- **Lei de Coulomb**: **F = k·|Q·q| / d²** (k = 9×10⁹ N·m²/C²). Dobrar a distância → F/4; reduzir à metade → 4F.
- **Campo elétrico**: E = F/q = k·Q/d² (N/C). Linhas de campo **saem das cargas positivas** e **chegam nas negativas**; quanto mais linhas numa carga, maior seu módulo.
- **Potencial elétrico**: V = k·Q/d. Trabalho: W = q·(VA − VB). Campo uniforme: U = E·d.
- Condutor em equilíbrio: cargas na superfície externa; campo interno nulo (gaiola de Faraday).

> **Já caiu (2017, Q32):** diagrama de linhas de campo de Q1 e Q2 — pela direção das linhas (saindo = positivas; entrando = negativas) e pela **quantidade de linhas** em cada carga (mais linhas = maior |Q|).

## 2. Cargas em movimento (eletrodinâmica)

- **Corrente**: i = Q/Δt (A). Sentido convencional: do + para o −.
- **1ª Lei de Ohm**: **U = R·i**.
- **2ª Lei de Ohm**: **R = ρ·L/A** (dobrar o diâmetro → área ×4 → R/4).
- **Potência**: **P = U·i = R·i² = U²/R**. **Energia**: E = P·Δt (kWh = kW × h).

### Associação de resistores
| Série | Paralelo |
|---|---|
| mesma corrente | mesma tensão |
| Req = R1 + R2 + … | 1/Req = 1/R1 + 1/R2 + … |
| tensão se divide ∝ R | corrente se divide ∝ 1/R |
| | dois resistores: Req = R1·R2/(R1 + R2); n iguais: R/n |

### Problema típico (caiu em 2017, Q31)
Aquecedor 15 W – 9 V em série com R numa fonte de 30 V. Corrente nominal: i = P/U = 15/9 ≈ 1,67 A. R precisa "segurar" 30 − 9 = 21 V → R = 21/1,67 ≈ **12,6 Ω**.

- **Leis de Kirchhoff**: nós (Σi entrando = Σi saindo); malhas (ΣU = 0).
- **Amperímetro ideal**: em série, R = 0. **Voltímetro ideal**: em paralelo, R infinita.
- **Curto-circuito**: R ≈ 0 entre dois pontos → tensão nula entre eles; o que estiver em paralelo com o curto não recebe corrente.
- **Capacitor**: C = Q/U; armazena energia no campo elétrico; em CC, após carregado, não conduz.

## 3. Eletromagnetismo

- Ímãs: polos norte e sul inseparáveis; linhas saem do N e entram no S.
- **Corrente gera campo magnético** (Oersted). Fio reto: B = μ0·i/(2πd). Solenoide: B = μ0·N·i/L (eletroímã).
- **Força magnética** sobre carga: F = q·v·B·sen θ (nula se v paralela a B). Sobre fio: F = B·i·L·sen θ. Regra da mão direita/esquerda.
- **Indução eletromagnética (Faraday-Lenz)**: **só há fem induzida quando o fluxo magnético varia**: ε = −ΔΦ/Δt. A corrente induzida se opõe à variação que a criou (Lenz).

> **Já caiu (2017, Q33):** ímã atravessando uma espira com velocidade constante. Ao se aproximar, o fluxo aumenta → pulso de tensão num sentido; dentro da espira, a variação é pequena (tensão perto de zero); ao se afastar, o fluxo diminui → **pulso de sinal oposto**. Gráfico: pico positivo, depois pico negativo (ou vice-versa).

- **Transformador** (só funciona com corrente alternada): **V1/V2 = N1/N2 = i2/i1**. Ideal: potência de entrada = de saída.
- **Gerador**: converte energia mecânica em elétrica (indução). **Motor**: elétrica em mecânica (força magnética).

## 4. Corrente alternada e eletrônica básica

- Rede no Brasil: 60 Hz. Valor eficaz: V_ef = V_pico/√2.
- **Diodo**: conduz em um só sentido. **Polarização direta** (anodo mais positivo que o catodo) → conduz; reversa → bloqueia. Usado em **retificadores** (CA → CC).
- **LED**: diodo que emite luz ao conduzir; precisa de resistor em série para limitar a corrente; se estiver invertido ou sem diferença de potencial entre seus terminais, não acende.

> **Já caiu (2017, Q30):** três LEDs alimentados por fonte alternada; um deles não acendia. Analise em cada ramo se há **diferença de potencial** entre os pontos onde o LED está ligado (LED ligado entre dois pontos de mesmo potencial nunca acende) e o sentido de condução.

- **Semicondutores**: silício e germânio; dopagem tipo n (excesso de elétrons) e tipo p (lacunas). **Transistor**: amplificador ou chave.
- Portas lógicas (AND, OR, NOT) aparecem em noções de eletrônica digital.

## 5. Radiação eletromagnética

- **c = λ·f** (c = 3×10⁸ m/s no vácuo). **Energia do fóton: E = h·f = h·c/λ**.
- **Período**: T = 1/f. **Número de onda**: 1/λ.
- Ordem crescente de frequência e energia (decrescente de λ): **rádio < micro-ondas < infravermelho < visível (vermelho → laranja → amarelo → verde → azul → violeta) < ultravioleta < raios X < gama**.
- Radiações **ionizantes**: UV de alta energia, raios X, gama. Não ionizantes: rádio, micro-ondas, IV, visível.

> **Já caiu (2017, Q41):** comparar λ1 = 638 nm (vermelho) e λ2 = 510 nm (verde). O de maior λ tem **menor** frequência, menor energia, menor número de onda e **maior período**.

## Resumo de bolso
- F = kQq/d²; linhas saem do + e chegam no −.
- U = Ri; P = Ui = Ri² = U²/R.
- Série: soma; paralelo: produto/soma.
- Fluxo variando → corrente induzida.
- V1/V2 = N1/N2 (só CA).
- Maior λ → menor f, menor energia, maior período.
