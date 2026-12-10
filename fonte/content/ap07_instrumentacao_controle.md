---
titulo: Metrologia, Instrumentação e Controle de Processos
sub: Paquímetro e micrômetro · Medição de pressão, temperatura, nível e vazão · Transmissores · Malhas de controle · PID · Válvulas de controle
bloco: Blocos I e III
---

## 1. Noções de metrologia

- **Exatidão** (acurácia): proximidade do valor verdadeiro. **Precisão** (repetibilidade): proximidade entre medições repetidas.
- **Resolução**: menor variação que o instrumento indica.
- **Erro sistemático** (sempre no mesmo sentido; corrigível por calibração) × **erro aleatório** (dispersão).
- **Calibração**: comparar com um padrão rastreável e registrar os desvios.
- **Algarismos significativos**: o resultado tem a precisão do dado menos preciso.

### Paquímetro (caiu em 2017, Q40)
**Leitura = valor da escala fixa antes do zero do nônio + (nº do traço coincidente × resolução)**.
Resolução = (menor divisão da escala fixa) / (nº de divisões do nônio): 1 mm/20 = **0,05 mm**; 1 mm/50 = 0,02 mm; 1 mm/10 = 0,1 mm.
Ex.: zero entre 12 e 13 mm, 7º traço coincide, resolução 0,05 → 12 + 0,35 = **12,35 mm**.
Mede dimensões **externas, internas, de profundidade e de ressalto**.

### Micrômetro
**Leitura = bainha (mm e meio mm visíveis) + traço do tambor × 0,01 mm**.
Ex.: 7,5 mm + 28 × 0,01 = **7,78 mm**.

## 2. Medição de variáveis de processo

### Pressão
- **Absoluta = manométrica + atmosférica**. Vácuo = abaixo da atmosférica.
- Instrumentos: **tubo de Bourdon** (mais comum, manômetro de mostrador), diafragma, fole, coluna líquida (tubo em U), sensores piezoelétricos/capacitivos/strain gauge.

### Temperatura
| Sensor | Princípio | Observação |
|---|---|---|
| **Termopar** | **efeito Seebeck**: dois metais diferentes unidos; diferença de temperatura entre as junções gera fem (mV) | faixa ampla, robusto; tipos J, K, T, E, S… (caiu em 2017, Q34) |
| **Termorresistência (RTD, PT-100)** | resistência de metal puro (platina) aumenta com T | 100 Ω a 0 °C; alta exatidão |
| Termistor | resistência de semicondutor (NTC/PTC) | sensível, faixa estreita |
| Bimetálico | dilatação diferente de duas lâminas unidas | termostatos, indicadores locais |
| Termômetro de líquido/gás | dilatação | vidro, bulbo e capilar |
| Pirômetro de radiação | radiação infravermelha emitida | sem contato, altas temperaturas |

### Nível
- Visores (vidro), boia, **pressão diferencial/hidrostática: h = ΔP/(ρ·g)**, borbulhamento, radar, ultrassom, capacitivo, deslocador (empuxo).

### Vazão
- **Placa de orifício, Venturi, bocal, tubo de Pitot**: elementos deprimogênios (geram ΔP). **Q ∝ √ΔP** (por isso há extração de raiz quadrada).
- Rotâmetro (área variável), turbina, eletromagnético (só fluidos condutores), ultrassônico, **Coriolis** (mede **vazão mássica** e densidade), vórtex, deslocamento positivo.

## 3. Transmissão de sinais

O transmissor converte a medição em sinal padronizado:
| Tipo | Faixa padrão |
|---|---|
| Pneumático | **3 a 15 psi** ou **0,2 a 1,0 kgf/cm² (≈ bar)** |
| Eletrônico analógico | **4 a 20 mA** (zero vivo: 4 mA; 0 mA indica falha/rompimento) |
| Digital | HART (sobre o 4-20 mA), Fieldbus, Profibus |

**Fórmula do sinal**: S = S_mín + (fração da faixa) × (S_máx − S_mín)
Fração da faixa = (valor − início da faixa)/(fim − início).

> **Já caiu (2017, Q55):** transmissor pneumático 0,2–1,0 bar, faixa de 20 °C a 120 °C. Para **80 °C**: fração = (80 − 20)/100 = 0,6 → 0,2 + 0,6 × 0,8 = **0,68 bar**. Cuidado: a fração parte do INÍCIO da faixa (20 °C), não do zero.

Terminologia: **range** (faixa: 20 a 120 °C), **span** (largura: 100 °C), **zero**, **supressão/elevação de zero**.

## 4. Controle de processos

### Elementos de uma malha
**Processo → elemento primário/sensor → transmissor → controlador (compara com o set point) → elemento final de controle (válvula) → processo.**

| Termo | Significado |
|---|---|
| **Variável controlada (PV)** | a que se quer manter no valor desejado (ex.: temperatura do produto) |
| **Set point (SP)** | valor desejado |
| **Erro** | SP − PV |
| **Variável manipulada (MV)** | a que o controlador altera para corrigir (ex.: vazão de vapor) |
| **Perturbação (distúrbio)** | variável não controlada que afeta o processo |

> **Já caiu (2017, Q54):** num diagrama de blocos, a **variável manipulada** é o sinal que sai do **elemento final de controle** e entra no **processo**; a **variável controlada** é a saída do **processo** (que vai para o sistema de medição).

### Malha aberta × malha fechada
- **Aberta**: não mede a saída (ex.: máquina de lavar com timer).
- **Fechada (feedback)**: mede a PV, calcula o erro e corrige.
- **Feedforward (antecipatório)**: mede a perturbação e corrige **antes** que a PV seja afetada.
- **Cascata**: a saída de um controlador mestre é o set point de um escravo.
- **Razão**: mantém proporção entre duas vazões.

### Ações de controle
| Ação | Efeito |
|---|---|
| Liga-desliga (on-off) | oscila em torno do SP; simples |
| **Proporcional (P)** | saída ∝ erro; **deixa offset** (erro residual). BP(%) = 100/Kc |
| **Integral (I)** | **elimina o offset**; pode causar oscilação |
| **Derivativa (D)** | atua na **velocidade** de variação do erro; antecipa; sensível a ruído |
| **PID** | combinação; a mais usada |

- **Ação direta**: PV sobe → saída sobe. **Ação reversa**: PV sobe → saída desce.

### Válvulas de controle (elemento final)
- Componentes: **corpo + atuador** (pneumático de mola e diafragma, elétrico, hidráulico) + acessórios (**posicionador**, solenoide, chave de fim de curso, filtro regulador).
- **Falha segura**: **ar-para-abrir = falha-fecha (FC)**, usada em combustível de fornos; **ar-para-fechar = falha-abre (FA)**, usada em água de resfriamento e alívio.
- **Características de vazão**: linear, igual porcentagem, abertura rápida.

### Simbologia ISA (noções)
Primeira letra = variável: **T** temperatura, **P** pressão, **L** nível, **F** vazão. Letras seguintes = função: **I** indicador, **C** controlador, **T** transmissor, **V** válvula, **R** registrador, **A** alarme. Ex.: **FIC** = controlador indicador de vazão; **LT** = transmissor de nível; **TC** = controlador de temperatura.

> **Já caiu (2017, Q53):** coluna de destilação com TC, LC e FC; em **inundação** (excesso de líquido nos pratos, arrastado e acumulado), o nível de fundo/acúmulo é afetado e o operador observa variação das vazões manipuladas pelos controladores de nível. Treine a leitura de fluxogramas: identifique qual controlador manipula qual corrente.

### Sistemas instrumentados de segurança (SIS)
Camada independente do controle básico que leva o processo a estado seguro (intertravamentos, shutdown) quando limites são ultrapassados.

## Resumo de bolso
- Paquímetro: fixa + traço × resolução. Micrômetro: bainha + tambor × 0,01.
- Termopar = Seebeck (dois metais). PT-100 = resistência da platina.
- Sinal = mín + fração × span (fração a partir do início da faixa!).
- Placa de orifício: Q ∝ √ΔP. Coriolis: vazão mássica.
- I elimina offset; P deixa offset; D antecipa.
- Combustível de forno: falha-fecha (ar-para-abrir).
