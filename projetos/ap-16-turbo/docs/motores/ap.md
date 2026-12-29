<!-- Gerado por `npm run docs`. Edite src/engines/, não este arquivo. -->
# VW AP 1.6 Turbo

VW AP 1.6 (EA827) a gasolina, 4 em linha, 8 válvulas, comando único no cabeçote, montagem longitudinal (família Gol/Voyage/Parati), cabeçote com admissão e escape do mesmo lado (contrafluxo), distribuidor acionado pelo eixo intermediário. Preparação turbo com injeção eletrônica programável e intercooler ar-ar.

## Ficha de referência

| Item | Valor | Fidelidade |
|---|---|---|
| Arquitetura | 4 cilindros em linha, 4 tempos | DOCUMENTADO |
| Diâmetro × curso | 81,0 × 77,4 mm | DOCUMENTADO |
| Cilindrada calculada | 1595 cm³ | DOCUMENTADO |
| Distância entre cilindros | 88 mm | DOCUMENTADO |
| Ordem de ignição | 1-3-4-2 | DOCUMENTADO |
| Comprimento da biela | 144 mm (há versões antigas com 136 mm) | FONTE FRACA |
| Relação r/l | 0.269 | FONTE FRACA |
| Válvulas admissão / escape | 38 mm / 33 mm | FONTE FRACA |
| Munhões / moentes | 54,0 / 47,8 mm (dado de EA827 16V) | FONTE FRACA |
| Pino do pistão | 20 mm (dado de EA827 16V) | FONTE FRACA |
| Taxa de compressão original | 8,5:1 carburado · 10,0:1 injetado (gasolina) | FONTE FRACA |
| Altura do bloco (deck) | 220 mm | ESTIMADO |
| Mancais principais | 5 | NÃO VERIFICADO |
| Comando de válvulas | Único, no cabeçote, tuchos tipo copo (sem balancins) | NÃO VERIFICADO |
| Eixo intermediário | Aciona distribuidor e bomba de óleo | NÃO VERIFICADO |
| Correia dentada | Virabrequim → eixo intermediário → comando, com tensor | NÃO VERIFICADO |
| Correia em V | Alternador e bomba d’água | NÃO VERIFICADO |
| Diagrama de comando | AA 10° · FA 50° · AE 50° · FE 10° | ESTIMADO |
| Levante de válvula | 10 mm | ESTIMADO |
| Taxa de compressão turbo | 8,0 a 8,5:1 | PREPARAÇÃO |
| Pressão de turbo de referência | 0,3 a 1,0 bar | PREPARAÇÃO |

## Original × preparação

- **Original do AP 1.6:** Bloco, virabrequim, comando, distribuição, lubrificação e arrefecimento base.
- **Substituído/modificado na preparação turbo:** Pistões com cabeça rebaixada (menor taxa), bielas reforçadas, junta de cabeçote. Coletor de escape tubular/fundido para turbina, coletor de admissão com plenum. Carburador (se houver) trocado por injeção programável e flauta de maior vazão.
- **Adicionado pela preparação turbo:** Turbocompressor, intercooler, válvula de prioridade (blow-off), wastegate/atuador, tubulação de pressurização, linhas de óleo do turbo, downpipe, sonda lambda.
- **Opcional / varia com ano e versão:** Tucho mecânico ou hidráulico conforme ano; distribuidor x ignição estática; carburador x injeção de fábrica. Esta aplicação mostra UMA configuração.

## O que é calculado, estimado e didático

- **Calculado:** Posição de pistões e bielas, ordem de ignição, fase de comando 2:1.
- **Estimado:** Formas externas, posições de periféricos, galerias e diagrama de comando.
- **Didático:** Fluxos, gases, temperaturas, pressões e rotação do turbo.

## Simplificações

- A rotação mostrada é desacelerada (câmera lenta) e imposta: os gases não movem o pistão no cálculo.
- Não há cálculo de pressão no cilindro, frente de chama, turbulência ou detonação.
- A cor do gás é um código didático do tempo do motor.
- Levante de válvulas senoidal e diagrama de comando genérico (estimado).
- Faísca com avanço fixo de 15° apenas ilustrativo.
- Pressões e temperaturas seguem curvas com atraso, não um modelo termodinâmico validado.

## Componentes (142)

### Estrutura (3)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `block` | Bloco do motor | Original do AP 1.6 | Bloco vazio |
| `head-gasket` | Junta do cabeçote | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `head-bolts` | Parafusos do cabeçote | Substituído/modificado na preparação turbo | Retirada do cabeçote |

### Conjunto móvel (33)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `crankshaft` | Virabrequim | Original do AP 1.6 | Retirada do virabrequim |
| `piston-1` | Pistão 1 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rings-1` | Anéis de segmento 1 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `pin-1` | Pino do pistão 1 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `rod-1` | Biela 1 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rodcap-1` | Capa e bronzina de biela 1 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `piston-2` | Pistão 2 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rings-2` | Anéis de segmento 2 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `pin-2` | Pino do pistão 2 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `rod-2` | Biela 2 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rodcap-2` | Capa e bronzina de biela 2 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `piston-3` | Pistão 3 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rings-3` | Anéis de segmento 3 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `pin-3` | Pino do pistão 3 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `rod-3` | Biela 3 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rodcap-3` | Capa e bronzina de biela 3 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `piston-4` | Pistão 4 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rings-4` | Anéis de segmento 4 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `pin-4` | Pino do pistão 4 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `rod-4` | Biela 4 | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `rodcap-4` | Capa e bronzina de biela 4 | Original do AP 1.6 | Retirada dos pistões e bielas |
| `maincap-1` | Capa de mancal 1 | Original do AP 1.6 | Retirada do virabrequim |
| `mainbearing-1` | Bronzinas de mancal 1 | Original do AP 1.6 | Retirada do virabrequim |
| `maincap-2` | Capa de mancal 2 | Original do AP 1.6 | Retirada do virabrequim |
| `mainbearing-2` | Bronzinas de mancal 2 | Original do AP 1.6 | Retirada do virabrequim |
| `maincap-3` | Capa de mancal 3 | Original do AP 1.6 | Retirada do virabrequim |
| `mainbearing-3` | Bronzinas de mancal 3 | Original do AP 1.6 | Retirada do virabrequim |
| `maincap-4` | Capa de mancal 4 | Original do AP 1.6 | Retirada do virabrequim |
| `mainbearing-4` | Bronzinas de mancal 4 | Original do AP 1.6 | Retirada do virabrequim |
| `maincap-5` | Capa de mancal 5 | Original do AP 1.6 | Retirada do virabrequim |
| `mainbearing-5` | Bronzinas de mancal 5 | Original do AP 1.6 | Retirada do virabrequim |
| `flywheel` | Volante do motor | Original do AP 1.6 | Retirada do virabrequim |
| `crank-pulley` | Polia do virabrequim | Original do AP 1.6 | Retirada dos acessórios |

### Cabeçote e válvulas (44)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `head` | Cabeçote | Original do AP 1.6 | Retirada do cabeçote |
| `valve-cover` | Tampa de válvulas | Original do AP 1.6 | Retirada do cabeçote |
| `camshaft` | Comando de válvulas | Opcional / varia com ano e versão | Retirada do cabeçote |
| `cam-caps` | Capas do comando | Original do AP 1.6 | Retirada do cabeçote |
| `lifter-in-1` | Tucho de admissão 1 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-in-1` | Mola e prato da válvula de admissão 1 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-in-1` | Retentor da válvula de admissão 1 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-in-1` | Guia da válvula de admissão 1 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-in-1` | Válvula de admissão 1 | Original do AP 1.6 | Retirada do cabeçote |
| `lifter-ex-1` | Tucho de escape 1 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-ex-1` | Mola e prato da válvula de escape 1 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-ex-1` | Retentor da válvula de escape 1 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-ex-1` | Guia da válvula de escape 1 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-ex-1` | Válvula de escape 1 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `lifter-in-2` | Tucho de admissão 2 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-in-2` | Mola e prato da válvula de admissão 2 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-in-2` | Retentor da válvula de admissão 2 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-in-2` | Guia da válvula de admissão 2 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-in-2` | Válvula de admissão 2 | Original do AP 1.6 | Retirada do cabeçote |
| `lifter-ex-2` | Tucho de escape 2 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-ex-2` | Mola e prato da válvula de escape 2 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-ex-2` | Retentor da válvula de escape 2 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-ex-2` | Guia da válvula de escape 2 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-ex-2` | Válvula de escape 2 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `lifter-in-3` | Tucho de admissão 3 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-in-3` | Mola e prato da válvula de admissão 3 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-in-3` | Retentor da válvula de admissão 3 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-in-3` | Guia da válvula de admissão 3 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-in-3` | Válvula de admissão 3 | Original do AP 1.6 | Retirada do cabeçote |
| `lifter-ex-3` | Tucho de escape 3 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-ex-3` | Mola e prato da válvula de escape 3 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-ex-3` | Retentor da válvula de escape 3 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-ex-3` | Guia da válvula de escape 3 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-ex-3` | Válvula de escape 3 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `lifter-in-4` | Tucho de admissão 4 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-in-4` | Mola e prato da válvula de admissão 4 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-in-4` | Retentor da válvula de admissão 4 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-in-4` | Guia da válvula de admissão 4 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-in-4` | Válvula de admissão 4 | Original do AP 1.6 | Retirada do cabeçote |
| `lifter-ex-4` | Tucho de escape 4 | Opcional / varia com ano e versão | Retirada do cabeçote |
| `spring-ex-4` | Mola e prato da válvula de escape 4 | Substituído/modificado na preparação turbo | Retirada do cabeçote |
| `seal-ex-4` | Retentor da válvula de escape 4 | Original do AP 1.6 | Retirada do cabeçote |
| `guide-ex-4` | Guia da válvula de escape 4 | Original do AP 1.6 | Retirada do cabeçote |
| `valve-ex-4` | Válvula de escape 4 | Substituído/modificado na preparação turbo | Retirada do cabeçote |

### Distribuição (7)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `timing-cover` | Capas da correia dentada | Original do AP 1.6 | Retirada da distribuição |
| `timing-belt` | Correia dentada | Original do AP 1.6 | Retirada da distribuição |
| `tensioner` | Tensor da correia | Original do AP 1.6 | Retirada da distribuição |
| `sprocket-crank` | Engrenagem do virabrequim | Original do AP 1.6 | Retirada da distribuição |
| `sprocket-cam` | Engrenagem do comando | Original do AP 1.6 | Retirada da distribuição |
| `sprocket-int` | Engrenagem do eixo intermediário | Original do AP 1.6 | Retirada da distribuição |
| `intermediate-shaft` | Eixo intermediário | Original do AP 1.6 | Retirada do virabrequim |

### Sistema turbo (17)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `air-filter` | Filtro de ar | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `intake-duct` | Duto do filtro ao compressor | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `charge-pipe-hot` | Tubulação compressor → intercooler | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `intercooler` | Intercooler ar-ar | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `charge-pipe-cold` | Tubulação intercooler → admissão | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `blow-off` | Válvula de alívio (blow-off) | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `compressor-housing` | Carcaça fria (compressor) | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `compressor-wheel` | Rotor compressor | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `center-housing` | Carcaça central | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `turbo-bearings` | Mancais do turbo | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `turbo-shaft` | Eixo central do turbo | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `turbine-wheel` | Rotor da turbina | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `turbine-housing` | Carcaça quente (turbina) | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `wastegate` | Wastegate (válvula) | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `wastegate-actuator` | Atuador da wastegate | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `turbo-oil-feed` | Linha de alimentação de óleo do turbo | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `turbo-oil-drain` | Linha de retorno de óleo do turbo | Adicionado pela preparação turbo | Retirada do sistema turbo |

### Lubrificação (5)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `oil-galleries` | Galerias de lubrificação | Original do AP 1.6 | Bloco vazio |
| `oil-pan` | Cárter | Substituído/modificado na preparação turbo | Retirada dos pistões e bielas |
| `oil-pickup` | Pescador de óleo | Original do AP 1.6 | Retirada dos pistões e bielas |
| `oil-pump` | Bomba de óleo | Original do AP 1.6 | Retirada dos pistões e bielas |
| `oil-filter` | Filtro de óleo | Original do AP 1.6 | Retirada dos acessórios |

### Arrefecimento (8)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `water-jacket` | Galerias de arrefecimento | Original do AP 1.6 | Bloco vazio |
| `water-pump` | Bomba d’água | Original do AP 1.6 | Retirada dos acessórios |
| `thermostat` | Válvula termostática | Original do AP 1.6 | Retirada dos acessórios |
| `radiator` | Radiador e ventoinha | Original do AP 1.6 | Retirada dos acessórios |
| `hose-upper` | Mangueira superior | Original do AP 1.6 | Retirada dos acessórios |
| `hose-lower` | Mangueira inferior | Original do AP 1.6 | Retirada dos acessórios |
| `expansion-tank` | Reservatório de expansão | Original do AP 1.6 | Retirada dos acessórios |
| `v-belt` | Correia em V (acessórios) | Original do AP 1.6 | Retirada dos acessórios |

### Alimentação (12)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `intake-manifold` | Coletor de admissão | Substituído/modificado na preparação turbo | Retirada dos coletores |
| `throttle-body` | Corpo de borboleta | Substituído/modificado na preparação turbo | Retirada dos coletores |
| `fuel-rail` | Flauta de combustível | Adicionado pela preparação turbo | Retirada dos coletores |
| `fuel-regulator` | Regulador de pressão | Adicionado pela preparação turbo | Retirada dos coletores |
| `injector-1` | Bico injetor 1 | Adicionado pela preparação turbo | Retirada dos coletores |
| `injector-2` | Bico injetor 2 | Adicionado pela preparação turbo | Retirada dos coletores |
| `injector-3` | Bico injetor 3 | Adicionado pela preparação turbo | Retirada dos coletores |
| `injector-4` | Bico injetor 4 | Adicionado pela preparação turbo | Retirada dos coletores |
| `fuel-tank` | Tanque de combustível (ilustrativo) | Original do AP 1.6 | Retirada dos acessórios |
| `fuel-pump` | Bomba de combustível elétrica | Adicionado pela preparação turbo | Retirada dos acessórios |
| `fuel-filter` | Filtro de combustível | Original do AP 1.6 | Retirada dos acessórios |
| `fuel-lines` | Linhas de alimentação e retorno | Original do AP 1.6 | Retirada dos acessórios |

### Ignição (9)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `spark-plug-1` | Vela de ignição 1 | Substituído/modificado na preparação turbo | Retirada dos acessórios |
| `spark-plug-2` | Vela de ignição 2 | Substituído/modificado na preparação turbo | Retirada dos acessórios |
| `spark-plug-3` | Vela de ignição 3 | Substituído/modificado na preparação turbo | Retirada dos acessórios |
| `spark-plug-4` | Vela de ignição 4 | Substituído/modificado na preparação turbo | Retirada dos acessórios |
| `ignition-cables` | Cabos de vela e de bobina | Opcional / varia com ano e versão | Retirada dos acessórios |
| `distributor` | Distribuidor | Opcional / varia com ano e versão | Retirada dos acessórios |
| `ignition-coil` | Bobina de ignição | Opcional / varia com ano e versão | Retirada dos acessórios |
| `ecu` | Central eletrônica programável | Adicionado pela preparação turbo | Retirada dos acessórios |
| `alternator` | Alternador | Original do AP 1.6 | Retirada dos acessórios |

### Escape (4)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `exhaust-manifold` | Coletor de escape | Substituído/modificado na preparação turbo | Retirada dos coletores |
| `downpipe` | Downpipe | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `lambda` | Sonda lambda | Adicionado pela preparação turbo | Retirada do sistema turbo |
| `exhaust-pipe` | Tubulação e silencioso | Original do AP 1.6 | Retirada do sistema turbo |

## Fontes

Consultadas por busca na web, sem leitura integral das páginas. Nenhuma é manual oficial.

- [Wikipédia — Volkswagen EA827](https://en.wikipedia.org/wiki/Volkswagen_EA827_engine)
- [AutoEntusiastas — história do AP](https://autoentusiastas.com.br/?p=144738)
- [Blog Luciano Preparação — ficha do motor AP](http://lucianopreparacao.blogspot.com/p/ficha-tecnica-motor-ap.html)
- [Coffee Motors — guia do motor AP (ordem 1-3-4-2)](https://coffeemotors.com.br/motor-ap-guia-completo/)
- [Diário de um Fusca AP — medidas dos motores AP](https://diariodeumfuscaap.blogspot.com/2012/08/medidas-dos-motores-ap.html)
- [AMC4 — anúncio de válvulas (38 / 33 mm)](https://amc4distribuidora.com.br/produtos/valvula-admissao-esc-guias-p-saveiro-1-6-8v-motor-ap-03-09/)
- [RWC Motorsport — EA827 16V (munhões, moentes, pino)](https://www.rwcmotorsport.com/motors/ea827-16v.php)
