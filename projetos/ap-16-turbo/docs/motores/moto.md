<!-- Gerado por `npm run docs`. Edite src/engines/, não este arquivo. -->
# Motor de moto 160 cc

Monocilíndrico 4 tempos de rua, ~160 cm³, comando no cabeçote (OHC), 2 válvulas, arrefecido a ar, injeção eletrônica e câmbio de 5 marchas. Usa como referência as cotas divulgadas da Honda CG 160; é um motor genérico dessa classe, não um modelo da Honda.

## Ficha de referência

| Item | Valor | Fidelidade |
|---|---|---|
| Arquitetura | 1 cilindro, 4 tempos, OHC, arrefecido a ar | DOCUMENTADO |
| Diâmetro × curso | 57,3 × 63,0 mm | DOCUMENTADO |
| Cilindrada | 162,7 cm³ | DOCUMENTADO |
| Taxa de compressão | 9,5:1 | DOCUMENTADO |
| Potência / torque (gasolina, 2025) | 14,4 cv a 8.000 rpm · 1,41 kgf·m a 6.750 rpm | DOCUMENTADO |
| Lubrificação | Forçada, bomba trocoidal, óleo comum a motor, embreagem e câmbio | DOCUMENTADO |
| Câmbio | 5 marchas | DOCUMENTADO |
| Embreagem | Multidisco em banho de óleo | NÃO VERIFICADO |
| Balancins | Um por válvula, entre came e haste | NÃO VERIFICADO |
| Comprimento da biela | 100 mm | ESTIMADO |
| Válvulas admissão / escape | 27 / 23 mm | ESTIMADO |
| Primária | 67/20 = 3,35:1 | ESTIMADO |
| Marchas (1ª a 5ª) | 2,82 · 1,80 · 1,33 · 1,10 · 0,91 | ESTIMADO |
| Final (corrente) | 43/15 = 2,87:1 | ESTIMADO |

## Diferenças em relação ao AP

- **Um cilindro só:** há uma combustão a cada duas voltas; o volante magnético mantém o giro.
- **Arrefecido a ar:** as aletas trocam calor com o vento; não há radiador nem bomba d’água.
- **Câmbio no mesmo bloco:** virabrequim, embreagem e marchas dividem a carcaça e o óleo.
- **Corrente de comando:** no lugar da correia dentada; balancins no lugar dos tuchos.

## O que é calculado, estimado e didático

- **Calculado:** Pistão, biela, comando, balancins, rotação de cada marcha e velocidade final.
- **Estimado:** Formas, dentes das engrenagens, válvulas e posições.
- **Didático:** Fluxos, temperaturas, pressões. A embreagem está sempre acoplada e a troca é instantânea. O cilindro está na vertical.

## Simplificações

- A rotação é desacelerada (câmera lenta) e imposta: os gases não movem o pistão no cálculo.
- Não há cálculo de combustão, pressão no cilindro ou detonação.
- Levante senoidal e diagrama de comando genérico (estimado).
- O contato came-rolete-haste é aproximado.
- O câmbio usa um anel verde para indicar a marcha; os engates laterais não são detalhados.
- Temperaturas e pressão de óleo seguem curvas com atraso, sem valor de medição.

## Componentes (54)

### Estrutura (7)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `case-left` | Carcaça esquerda | Motor | Carcaça vazia |
| `case-right` | Carcaça direita | Motor | Abertura das carcaças |
| `cover-right` | Tampa da embreagem | Motor | Retirada das tampas laterais |
| `cover-left` | Tampa do magneto | Motor | Retirada das tampas laterais |
| `cylinder` | Cilindro aletado | Motor | Retirada do cilindro e pistão |
| `head-gasket` | Junta do cabeçote | Motor | Retirada do cabeçote |
| `studs` | Prisioneiros do cabeçote | Motor | Retirada do cabeçote |

### Conjunto móvel (6)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `crankshaft` | Virabrequim | Motor | Retirada do virabrequim |
| `crank-bearings` | Rolamentos do virabrequim | Motor | Retirada do virabrequim |
| `rod` | Biela | Motor | Retirada do virabrequim |
| `piston` | Pistão | Motor | Retirada do cilindro e pistão |
| `rings` | Anéis de segmento | Motor | Retirada do cilindro e pistão |
| `pin` | Pino do pistão | Motor | Retirada do cilindro e pistão |

### Cabeçote e válvulas (12)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `head` | Cabeçote aletado | Motor | Retirada do cabeçote |
| `head-cover` | Tampa do cabeçote | Motor | Retirada do cabeçote |
| `camshaft` | Comando de válvulas | Motor | Retirada do cabeçote |
| `cam-sprocket` | Engrenagem do comando | Motor | Retirada do cabeçote |
| `cam-chain` | Corrente de comando | Motor | Retirada das tampas laterais |
| `chain-guides` | Guias e tensor da corrente | Motor | Retirada das tampas laterais |
| `rocker-in` | Balancim de admissão | Motor | Retirada do cabeçote |
| `spring-in` | Mola, prato e guia da válvula de admissão | Motor | Retirada do cabeçote |
| `valve-in` | Válvula de admissão | Motor | Retirada do cabeçote |
| `rocker-ex` | Balancim de escape | Motor | Retirada do cabeçote |
| `spring-ex` | Mola, prato e guia da válvula de escape | Motor | Retirada do cabeçote |
| `valve-ex` | Válvula de escape | Motor | Retirada do cabeçote |

### Embreagem e câmbio (15)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `primary-gear` | Engrenagem primária | Transmissão (integrada ao motor) | Retirada das tampas laterais |
| `clutch-basket` | Campana da embreagem | Transmissão (integrada ao motor) | Retirada das tampas laterais |
| `clutch-discs` | Discos de embreagem | Transmissão (integrada ao motor) | Retirada das tampas laterais |
| `clutch-plate` | Platô, cubo e molas da embreagem | Transmissão (integrada ao motor) | Retirada das tampas laterais |
| `main-shaft` | Eixo primário do câmbio | Transmissão (integrada ao motor) | Retirada do câmbio |
| `counter-shaft` | Eixo secundário do câmbio | Transmissão (integrada ao motor) | Retirada do câmbio |
| `gear-1` | Par de engrenagens da 1ª marcha | Transmissão (integrada ao motor) | Retirada do câmbio |
| `gear-2` | Par de engrenagens da 2ª marcha | Transmissão (integrada ao motor) | Retirada do câmbio |
| `gear-3` | Par de engrenagens da 3ª marcha | Transmissão (integrada ao motor) | Retirada do câmbio |
| `gear-4` | Par de engrenagens da 4ª marcha | Transmissão (integrada ao motor) | Retirada do câmbio |
| `gear-5` | Par de engrenagens da 5ª marcha | Transmissão (integrada ao motor) | Retirada do câmbio |
| `shift-drum` | Tambor seletor e garfos | Transmissão (integrada ao motor) | Retirada do câmbio |
| `gear-bearings` | Rolamentos do câmbio | Transmissão (integrada ao motor) | Retirada do câmbio |
| `front-sprocket` | Pinhão | Transmissão (integrada ao motor) | Retirada dos periféricos |
| `final-drive` | Corrente e coroa | Periférico da moto (ilustrativo) | Retirada dos periféricos |

### Admissão e injeção (4)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `air-filter` | Caixa e filtro de ar | Periférico da moto (ilustrativo) | Retirada dos periféricos |
| `throttle-body` | Corpo de borboleta | Motor | Retirada dos periféricos |
| `intake-manifold` | Coletor de admissão | Motor | Retirada dos periféricos |
| `injector` | Bico injetor | Motor | Retirada dos periféricos |

### Elétrica e ignição (5)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `magneto` | Rotor do magneto (volante) | Motor | Retirada das tampas laterais |
| `stator` | Estator | Motor | Retirada das tampas laterais |
| `spark-plug` | Vela de ignição | Motor | Retirada dos periféricos |
| `ignition-coil` | Bobina e cachimbo | Periférico da moto (ilustrativo) | Retirada dos periféricos |
| `starter` | Motor de partida | Motor | Retirada dos periféricos |

### Lubrificação (2)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `oil-pump` | Bomba de óleo trocoidal | Motor | Retirada das tampas laterais |
| `oil-screen` | Tela, bujão e reservatório de óleo | Motor | Abertura das carcaças |

### Escape (3)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `exhaust-pipe` | Curva de escape | Motor | Retirada dos periféricos |
| `lambda` | Sonda lambda | Motor | Retirada dos periféricos |
| `muffler` | Silencioso com catalisador | Periférico da moto (ilustrativo) | Retirada dos periféricos |

## Fontes

Consultadas por busca na web, sem leitura integral das páginas. Nenhuma é manual oficial.

- [Luna — ficha CG 160 Fan 2016 (57,3 × 63 mm, 9,5:1)](https://luna.ac/ficha-tecnica/honda/cg_160_fan_2016)
- [MotorAgora — CG 160 Start](https://www.motoragora.com.br/?p=21828)
- [iCarros — motor da CG](https://www.icarros.com.br/noticias/motos/o-que-voce-precisa-saber-do-motor-da-cg-2016/19307.html)
- [Garagem360 — CG 160 Start 2025](https://garagem360.com.br/honda-cg-160-start-2025)
