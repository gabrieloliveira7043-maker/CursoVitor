---
titulo: Física – Mecânica e Hidrostática
sub: SI e unidades · Cinemática · Leis de Newton · Estática · Energia mecânica · Hidrostática
bloco: Blocos I e II
---

## 1. Sistema Internacional e conversões (base de tudo)

| Grandeza | Unidade SI | Conversões que caem |
|---|---|---|
| Comprimento | m | 1 km = 10³ m; 1 mm = 10⁻³ m; 1 nm = 10⁻⁹ m |
| Massa | kg | 1 t = 10³ kg |
| Tempo | s | 1 h = 3.600 s |
| Velocidade | m/s | **km/h ÷ 3,6 = m/s** |
| Força | N = kg·m/s² | |
| Pressão | Pa = N/m² | 1 atm ≈ 1,013×10⁵ Pa ≈ 1 bar ≈ 760 mmHg ≈ 10,3 m de água |
| Energia | J | 1 cal ≈ 4,18 J; 1 kWh = 3,6×10⁶ J |
| Potência | W = J/s | 1 cv ≈ 735 W; 1 HP ≈ 746 W |
| Volume | m³ | 1 m³ = 1.000 L; 1 L = 1.000 mL = 1 dm³ |

## 2. Cinemática

- **MU** (velocidade constante): s = s0 + v·t.
- **MUV** (aceleração constante):
  - v = v0 + a·t
  - s = s0 + v0·t + a·t²/2
  - **Torricelli**: v² = v0² + 2·a·Δs (sem tempo!)
- **Queda livre** (a = g ≈ 10 m/s²): h = g·t²/2; v = √(2gh).
- Velocidade média = Δs/Δt (distância total ÷ tempo total, nunca média das velocidades).

## 3. Leis de Newton

1. **Inércia**: sem força resultante, o corpo permanece em repouso ou MRU.
2. **Princípio fundamental**: **F_R = m·a**.
3. **Ação e reação**: forças iguais e opostas, em **corpos diferentes** (por isso não se anulam).

Forças que aparecem sempre:
- **Peso**: P = m·g (vertical, para baixo).
- **Normal**: perpendicular à superfície. Em plano horizontal sem outras forças verticais, N = P.
- **Atrito**: f = μ·N.
  - **Estático**: varia de 0 até μe·N. Se a força aplicada é menor que μe·N, o atrito é **igual** à força aplicada e o corpo não se move.
  - **Cinético**: fc = μc·N (corpo em movimento).
- **Tração**: em fios ideais, igual em todo o fio.
- **Plano inclinado sem atrito**: a = g·sen θ; N = P·cos θ.

### Sistemas de blocos (caiu em 2017, Q29 — elevador com contrapeso)
Trate o sistema inteiro: **a = (força que puxa − força que segura) / (massa total)**. Depois isole um corpo para achar a tração.
Cabine + saco (55 kg) contra contrapeso (25 kg): a = (550 − 250)/80 = 3,75 m/s². Tração (no contrapeso, que sobe): T − 250 = 25 × 3,75 → T ≈ **344 N**.

## 4. Estática

Corpo em equilíbrio:
1. **ΣF = 0** (em x e em y) — equilíbrio de translação.
2. **ΣM = 0** (momentos/torques) — equilíbrio de rotação. **Momento = F × d** (d = braço, distância perpendicular ao ponto de apoio).

Alavanca: F1·d1 = F2·d2.

> **Já caiu (2017, Q49):** homem sustenta 50 kg por corda e roldana ideal, corda a 53° com a horizontal. Tração = peso da carga = 500 N. O atrito no pé do homem equilibra a componente horizontal da tração: f = 500 × cos 53° = 500 × 0,6 = **300 N**.

## 5. Trabalho, energia e potência

- **Trabalho**: W = F·d·cos θ. Trabalho do peso = m·g·h.
- **Energia cinética**: Ec = m·v²/2. **Teorema**: W_resultante = ΔEc.
- **Energia potencial gravitacional**: Ep = m·g·h.
- **Energia potencial elástica**: Ee = k·x²/2.
- **Conservação da energia mecânica** (sem atrito): Ec + Ep = constante.
- **Potência**: P = W/t = F·v. **Rendimento**: η = P_útil / P_total.

> **Já caiu (2017, Q45):** transporte de sólidos por um líquido em duto; analisar se Ec + Ep do sólido se conserva entre pontos. Lembre: se há um agente externo (o líquido empurrando), a energia mecânica do sólido **não** se conserva necessariamente.

## 6. Hidrostática

- **Densidade**: ρ = m/V (água: 1.000 kg/m³ = 1 g/cm³). **Pressão**: p = F/A.
- **Teorema de Stevin**: **p = p_atm + ρ·g·h** (absoluta); Δp = ρ·g·Δh.
  - Pontos no mesmo nível de um mesmo líquido em repouso têm a mesma pressão (vasos comunicantes, tubo em U: ρ1·h1 = ρ2·h2).
  - A cada 10 m de água, ≈ +1 atm.
- **Pascal**: a pressão aplicada se transmite integralmente. Prensa hidráulica: **F1/A1 = F2/A2**.
- **Arquimedes (empuxo)**: **E = ρ_líquido · V_submerso · g**.
  - Flutuação: E = P → fração submersa = ρ_corpo/ρ_líquido.
  - Subida/descida com **velocidade constante** = equilíbrio de forças (E = P).
- Pressão manométrica = absoluta − atmosférica.

> **Já caiu (2017, Q48):** caixa de 200 kg e 0,08 m³ no fundo do mar, presa a um balão; o conjunto sobe com velocidade constante → E = P → 1.000 × (0,08 + V) × 10 = 2.000 → V = **0,12 m³**.

## Resumo de bolso
- km/h ÷ 3,6. Torricelli quando não há tempo.
- Atrito estático pode ser MENOR que o máximo.
- Sistema de blocos: a = F_resultante / massa total.
- Velocidade constante = forças equilibradas.
- p = p0 + ρgh; E = ρ·V_sub·g; F1/A1 = F2/A2.
