---
titulo: Mecânica dos Fluidos, Equipamentos e Operações Unitárias
sub: Escoamento e Bernoulli · Perda de carga · Bombas · Permutadores · Tubulações e válvulas · Operações unitárias · Refino
bloco: Bloco III
---

## 1. Mecânica dos fluidos

### Propriedades
- **Massa específica** ρ (kg/m³); **peso específico** γ = ρ·g; **densidade relativa** = ρ/ρ_água.
- **Viscosidade (μ)**: resistência ao escoamento. Em líquidos, **diminui** com a temperatura; em gases, **aumenta**.
- **Fluido newtoniano**: tensão de cisalhamento ∝ gradiente de velocidade (água, óleo leve). Não newtoniano: tintas, lamas, polímeros.
- **Fluido ideal**: sem viscosidade e incompressível (modelo teórico).

### Regimes de escoamento
- **Número de Reynolds: Re = ρ·v·D/μ** (adimensional).
- **Laminar** (Re < ~2.000): camadas paralelas, sem mistura transversal.
- **Turbulento** (Re > ~4.000): movimento aleatório macroscópico, componentes de velocidade **transversais** ao escoamento (caiu em 2017, Q59).
- **Condição de não escorregamento**: velocidade nula junto à parede — característica de todo **escoamento viscoso** (caiu em 2017, Q60).
- Permanente (não varia no tempo) × transiente. Compressível (gases a alta velocidade) × incompressível (líquidos).

### Equação da continuidade (conservação da massa)
**Q = A·v = constante** (incompressível). **A1·v1 = A2·v2**. Diâmetro pela metade → velocidade ×4.
Vazão mássica: ṁ = ρ·A·v.

### Equação de Bernoulli (conservação da energia, fluido ideal)
**p/ρg + v²/2g + z = constante** (carga de pressão + carga cinética + carga de posição).
- Onde a velocidade aumenta, a pressão diminui (**Venturi**, Pitot, asa de avião).
- Com bomba e perdas: H1 + H_bomba = H2 + h_perdas.

### Perda de carga
- **Distribuída** (atrito nos trechos retos): Darcy-Weisbach **hf = f·(L/D)·(v²/2g)** — aumenta com L, v e rugosidade; diminui com D.
- **Localizada** (acessórios: curvas, válvulas, reduções, tês): hL = K·v²/2g, ou comprimento equivalente.

## 2. Bombas

### Centrífugas (dinâmicas)
- O impelidor (rotor) transfere energia cinética ao líquido; a voluta/difusor a converte em pressão.
- Tipos de rotor quanto ao fluxo: **radial**, **axial**, **misto (diagonal/helicoidal)**.
- Curva característica: a **altura manométrica diminui com o aumento da vazão**. Ponto de operação = interseção com a curva do sistema.
- Controle de vazão: válvula na **descarga** (nunca estrangular a sucção), variação de rotação (inversor).
- **Escorva**: encher a carcaça e a sucção com líquido antes de partir (centrífuga não bombeia ar).
- **Cavitação**: pressão na sucção abaixo da pressão de vapor → bolhas que implodem (ruído, vibração, erosão). Evitar: **NPSH disponível > NPSH requerido**.
- **Vedação do eixo**: gaxetas ou **selo mecânico**.
- **Leis de afinidade**: Q ∝ n; H ∝ n²; P ∝ n³ (n = rotação).
- **Associação**: **série → somam-se as alturas** (mesma vazão); **paralelo → somam-se as vazões** (mesma altura).

### Alternativas (deslocamento positivo)
- Êmbolo/pistão/diafragma com **válvulas de sucção e de descarga** que separam fisicamente entrada e saída (caiu em 2017, Q58).
- Vazão praticamente **independente da pressão**; pulsante (usa-se amortecedor de pulsação).
- **Nunca operar com descarga bloqueada**: exige **válvula de alívio (PSV)**.
- Indicadas para **altas pressões e baixas vazões**, dosagem, fluidos viscosos.
- Outras de deslocamento positivo: engrenagens, parafusos, lóbulos (rotativas).

## 3. Permutadores (trocadores) de calor casco e tubo

- **Componentes**: casco, feixe de tubos, **espelhos** (placas onde os tubos são fixados), **chicanas** (defletores: direcionam o fluido no casco, aumentam turbulência e sustentam os tubos), cabeçotes/carretéis, bocais.
- **Contracorrente** é mais eficiente que o paralelo (concorrente): maior MLDT.
- Alocação de fluidos — vão **pelos tubos**: fluido mais sujo/incrustante (limpeza mais fácil), corrosivo, de maior pressão, água de resfriamento. Pelo casco: fluido mais viscoso, vapor condensando.

| Tipo (TEMA) | Características |
|---|---|
| **Espelho fixo** (L, M, N) | simples e barato; **sem juntas internas de vedação** (menos vazamentos); feixe **não removível** → casco só se limpa quimicamente; problema de dilatação diferencial (usa junta de expansão no casco) (caiu em 2017, Q56) |
| **Tubos em U** | feixe removível; absorve dilatação; tubos difíceis de limpar internamente na curva |
| **Cabeçote flutuante** (S, T) | feixe removível, absorve dilatação, permite limpeza mecânica do casco; mais caro |

Outros: duplo tubo (bitubular), placas, resfriador a ar (air cooler), refervedores (kettle, termossifão), condensadores.

## 4. Tubulações, válvulas e acessórios

### Válvulas — função e tipo
| Função | Tipos |
|---|---|
| **Bloqueio** (todo aberto/todo fechado) | **gaveta** (baixa perda de carga quando aberta; não usar para regular), **esfera**, macho, borboleta |
| **Regulagem** (estrangulamento) | **globo** (fluxo muda de direção; alta perda de carga, boa vedação), **agulha** (pequenas vazões, ajuste fino), borboleta, diafragma |
| **Fluxo em um só sentido** | **retenção** (portinhola, pistão, esfera) — descarga de bombas; **válvula de pé** (retenção com crivo, na sucção de bombas não afogadas) |
| **Segurança/alívio** | **PSV** (segurança: abertura rápida, gases/vapores), válvula de alívio (líquidos, abertura proporcional) |
| **Controle** | válvula com atuador comandada pelo controlador |

- **Borboleta**: disco que gira em torno de um eixo, ¼ de volta; compacta e leve; usada em grandes diâmetros, com baixa perda de carga.
- **Esfera**: esfera perfurada, ¼ de volta, ótima vedação.

### Acessórios
- **Purgadores**: retiram condensado de linhas de vapor (sem deixar o vapor escapar).
- **Filtros (Y, cesto)**: protegem bombas e instrumentos.
- **Juntas de expansão / liras**: absorvem dilatação térmica.
- Flanges (com juntas de vedação), raquetes e flanges cegos (bloqueio positivo para manutenção), conexões (curvas, tês, reduções), suportes.
- Ligações: rosqueadas (pequenos diâmetros), soldadas (topo, encaixe), flangeadas (desmontáveis).

## 5. Operações unitárias

| Operação | Princípio | Exemplo na indústria |
|---|---|---|
| **Destilação** | diferença de **volatilidade** | fracionamento do petróleo, colunas com pratos ou recheio, refluxo no topo e refervedor no fundo |
| **Absorção** | gás se dissolve num **líquido** | remoção de H2S/CO2 com aminas |
| **Adsorção** | molécula retida na **superfície de um sólido** | carvão ativado, peneira molecular, secagem de gás |
| **Extração líquido-líquido** | diferença de solubilidade em dois solventes imiscíveis | desaromatização |
| **Evaporação** | concentrar solução removendo solvente | |
| **Secagem** | remover umidade de sólidos | |
| **Cristalização** | formar sólido a partir de solução saturada | |
| **Filtração, decantação, centrifugação** | separação sólido-líquido (tamanho / densidade) | tratamento de água |
| **Trocas térmicas** | aquecimento, resfriamento, condensação, vaporização | permutadores, fornos |

### Destilação — termos que caem
- **Prato (bandeja)**: contato líquido-vapor. **Refluxo**: parte do condensado de topo que retorna à coluna (aumenta a pureza). **Refervedor**: vaporiza o líquido de fundo.
- Topo: produto mais **leve** (mais volátil, menor temperatura); fundo: mais **pesado** (maior temperatura).
- **Inundação (flooding)**: vazão de vapor tão alta que impede a descida do líquido; o líquido se acumula, a perda de carga na coluna sobe muito e há arraste. **Pulsação/arraste (entrainment)**: gotas levadas pelo vapor. **Choro (weeping)**: vapor baixo demais, o líquido escoa pelos furos.

## 6. Noções de refino de petróleo

1. **Dessalgação**: remove sais e água da carga (evita corrosão e incrustação).
2. **Destilação atmosférica**: GLP/gases (topo) → nafta → querosene → diesel → gasóleo atmosférico → **resíduo atmosférico** (fundo).
3. **Destilação a vácuo**: o resíduo atmosférico é destilado sob pressão reduzida (ferve a temperatura menor, evitando craqueamento térmico) → gasóleos de vácuo + resíduo de vácuo.
4. **Craqueamento catalítico fluido (FCC)**: quebra gasóleos em **GLP e gasolina**.
5. **Hidrotratamento (HDT)**: remove enxofre e nitrogênio com H2 (diesel S10).
6. **Reforma catalítica**: aumenta a octanagem da nafta (gera aromáticos e H2).
7. **Coqueamento retardado**: converte resíduo em frações leves + coque.
8. **Alquilação, isomerização**: componentes de gasolina de alta octanagem.

## Resumo de bolso
- Re < 2.000 laminar; turbulento: movimento transversal aleatório.
- A1v1 = A2v2; Bernoulli: v sobe, p desce.
- Cavitação: NPSHd < NPSHr. Série soma altura; paralelo soma vazão.
- Alternativa: precisa de PSV; vazão independe da pressão.
- Espelho fixo: barato, sem junta interna, feixe fixo.
- Gaveta bloqueia; globo regula; retenção impede refluxo.
- ABsorção: líquido. ADsorção: superfície de sólido.
