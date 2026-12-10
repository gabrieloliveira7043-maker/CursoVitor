---
titulo: Termologia, Gases e Termodinâmica
sub: Escalas · Calorimetria · Dilatação · Transmissão de calor · Gases · 1ª e 2ª Leis · Máquinas térmicas
bloco: Blocos I e II (o Bloco II é quase todo isto!)
---

## 1. Escalas de temperatura

**C/5 = (F − 32)/9 = (K − 273)/5**
- Variações: ΔC = ΔK; ΔC/5 = ΔF/9.
- Água: fusão 0 °C = 32 °F = 273 K; ebulição 100 °C = 212 °F = 373 K.

### Escala linear qualquer (caiu em 2017, Q47)
Monte a proporção entre os pontos de referência: **(X − X1)/(X2 − X1) = (T − T1)/(T2 − T1)**.
0 °X = 20,000 °C e 100 °X = 20,500 °C. Para 20,150 °C: (20,150 − 20)/(0,5) = 0,30 → **30 °X**.
O mesmo raciocínio serve para transmissores (4–20 mA, 3–15 psi, 0,2–1,0 bar).

## 2. Calorimetria

- **Calor sensível** (muda a temperatura): **Q = m·c·ΔT** (c da água = 1 cal/g·°C).
- **Capacidade térmica**: C = m·c.
- **Calor latente** (muda o estado, T constante): **Q = m·L** (fusão do gelo: 80 cal/g; vaporização da água: 540 cal/g).
- **Equilíbrio térmico** (sistema isolado): ΣQ = 0 (calor cedido + calor recebido = 0).
- Mudanças de estado: fusão, vaporização (evaporação, ebulição, calefação), condensação/liquefação, solidificação, sublimação.
- A temperatura de ebulição depende da pressão: **menor pressão → ferve a temperatura menor**.

> **Já caiu (2017, Q43) — flash em válvula:** um líquido passa por uma válvula que reduz a pressão em 30%. Se a pressão de vapor do líquido for **maior** que a pressão após a válvula (Pv > 0,7·P0), parte do líquido vaporiza (*flash*). A energia para vaporizar vem do próprio líquido → **queda acentuada de temperatura**. Se Pv < 0,7·P0, continua líquido e a temperatura praticamente não muda.

## 3. Dilatação térmica

- Linear: **ΔL = L0·α·ΔT**. Superficial: β = 2α. Volumétrica: γ = 3α.
- Líquidos: dilatação aparente = real − dilatação do recipiente.
- Anomalia da água: entre 0 °C e 4 °C ela se contrai ao ser aquecida (densidade máxima a 4 °C).

## 4. Transmissão de calor

| Processo | Meio | Exemplo |
|---|---|---|
| **Condução** | sólidos (contato, agitação molecular) | cabo de panela; parede de um forno |
| **Convecção** | fluidos (correntes por diferença de densidade) | ar-condicionado no alto; água fervendo |
| **Radiação** | ondas eletromagnéticas (**funciona no vácuo**) | Sol aquecendo a Terra; infravermelho de um forno |

Lei de Fourier (condução): fluxo = k·A·ΔT/L. Bons condutores: metais. Isolantes: lã de rocha, ar parado, isopor.

## 5. Estudo dos gases

**Equação de Clapeyron: P·V = n·R·T** (T em kelvin!; R = 0,082 atm·L/mol·K = 8,31 J/mol·K).

**Equação geral (n constante): P1V1/T1 = P2V2/T2**

| Transformação | Constante | Lei |
|---|---|---|
| Isotérmica | T | **Boyle**: P1V1 = P2V2 |
| Isobárica | P | **Charles/Gay-Lussac**: V1/T1 = V2/T2 |
| Isocórica (isovolumétrica) | V | P1/T1 = P2/T2 |
| Adiabática | Q = 0 | sem troca de calor |

Com n variando (gás entra ou sai): **n ∝ P·V/T**.

> **Já caiu (2017, Q50):** câmara hiperbárica de volume constante: n2/n1 = (P2/P1)·(T1/T2) = 6 × 300/330 ≈ **5,45**.

**Lei de Dalton**: pressão parcial = fração molar × pressão total.

## 6. Termodinâmica

### 1ª Lei (conservação da energia)
**ΔU = Q − W**
- Q > 0: gás recebe calor. W > 0: gás realiza trabalho (expansão).
- W = P·ΔV (isobárica) = área sob o gráfico P × V.
- Gás ideal: **U depende só de T** → isotérmica: ΔU = 0 → Q = W.
- Isocórica: W = 0 → ΔU = Q. Adiabática: Q = 0 → ΔU = −W.

### Entalpia (caiu em 2017, Q21)
**H = U + P·V → ΔH = ΔU + Δ(PV)**. Em vaso rígido (V constante) sem trabalho: ΔU = Q, e ΔH = ΔU + V·ΔP.
Vaso de 3 m³, Q = −895 kJ, P cai de 3,0×10⁵ para 2,8×10⁵ Pa → V·ΔP = 3 × (−0,2×10⁵) = −60 kJ → ΔH = −895 − 60 = **−955 kJ**.

### 2ª Lei
- **Kelvin-Planck**: impossível uma máquina cíclica converter integralmente calor em trabalho.
- **Clausius**: calor não flui espontaneamente do frio para o quente (refrigerador precisa de trabalho).
- **Entropia** do universo aumenta em processos espontâneos (irreversíveis).

## 7. Máquinas térmicas

- **Motor térmico**: recebe Qq da fonte quente, realiza W, rejeita Qf. **η = W/Qq = 1 − Qf/Qq**.
- **Carnot** (máximo teórico): **η = 1 − Tf/Tq** (kelvin!).
- **Refrigerador / bomba de calor**: usa trabalho para levar calor do frio para o quente. COP_refrig = Qf/W; COP_bomba = Qq/W.
- **Ciclo de refrigeração por compressão**: compressor → condensador (rejeita calor) → válvula de expansão → **evaporador (absorve calor)**.
- **Ciclo Rankine** (vapor, termelétricas): bomba → caldeira → turbina → condensador. Pode ter reaquecimento entre turbinas.
- **Ciclo Brayton** (turbina a gás): compressor → câmara de combustão → turbina. Com **resfriamento intermediário (intercooler)** entre estágios de compressão, reduz-se o trabalho de compressão.
- **Ciclo Otto** (gasolina) e **Diesel**.

> **Já caiu (2017, Q44 e Q46):** identificar em figura um ciclo de refrigeração com resfriador entre dois estágios de compressão; e analisar uma bomba de calor que leva o calor do vapor de **topo** (mais frio) de uma coluna de destilação para o **refervedor** (fundo, mais quente) — configuração adequada, pois o compressor eleva a temperatura do vapor de topo.

## Resumo de bolso
- Temperatura em kelvin em gases e em Carnot.
- Q = mcΔT (sensível); Q = mL (latente).
- PV = nRT; P1V1/T1 = P2V2/T2.
- ΔU = Q − W; isotérmica: ΔU = 0.
- η = 1 − Tf/Tq; evaporador absorve calor.
- Escala linear: regra de proporção entre os extremos.
