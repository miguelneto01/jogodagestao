<!-- Gerado por `npm run docs`. Edite src/engines/, não este arquivo. -->
# Turboélice de avião

Turboélice de turbina livre e fluxo reverso, da classe do Pratt & Whitney Canada PT6A (usado em aviões como Cessna Caravan e Embraer Tucano). É uma representação genérica dessa arquitetura, não um modelo específico.

## Ficha de referência

| Item | Valor | Fidelidade |
|---|---|---|
| Arquitetura | Dois eixos independentes, turbina livre, fluxo reverso | DOCUMENTADO |
| Compressor | 3 estágios axiais + 1 centrífugo | DOCUMENTADO |
| Razão de pressão | 7,0:1 (varia com a versão) | DOCUMENTADO |
| Câmara de combustão | Anular, de fluxo reverso | DOCUMENTADO |
| Turbina do compressor | 1 estágio | DOCUMENTADO |
| Turbina de potência | 2 estágios (há versões com 1) | DOCUMENTADO |
| Redução da hélice | Planetária (epicíclica), 2 estágios | DOCUMENTADO |
| Relação de redução | 15:1 | NÃO VERIFICADO |
| Gerador de gases a 100 % | 37.500 rpm (varia: uma fonte cita cerca de 45.000) | FONTE FRACA |
| Rotação máxima da hélice | 1.900 rpm | NÃO VERIFICADO |
| Bicos de combustível / ignitores | 14 / 2 | NÃO VERIFICADO |
| Diâmetro e comprimento do núcleo | ≈ 0,42 m × 1,5 m | ESTIMADO |
| Pás da hélice | 4, encurtadas na cena (≈ 1,6 m de diâmetro) | ESTIMADO |

## Diferenças em relação a um motor a pistão

- **Combustão contínua:** admitir, comprimir, queimar e expandir acontecem ao mesmo tempo, em lugares diferentes.
- **Fluxo reverso:** o ar entra por trás, avança e sai pelos escapes perto da hélice.
- **Turbina livre:** nenhum eixo liga a hélice ao compressor: só os gases os conectam.
- **Hélice governada:** a rotação fica constante; o que muda é o ângulo das pás.

## O que é calculado, estimado e didático

- **Calculado:** Relações dos planetários e rotação relativa de todos os eixos (na mesma câmera lenta).
- **Estimado:** Formas, quantidade de palhetas, dentes e posições dos acessórios.
- **Didático:** Fluxos, chama, temperaturas, torque e sequência de partida.

## Simplificações

- Todas as rotações usam a mesma câmera lenta, com as relações entre eixos preservadas.
- Pressões e temperaturas vêm de curvas simples, não de um ciclo termodinâmico validado nem CFD.
- Chama e partículas são ilustrativas: não representam velocidade ou turbulência.
- Partida resumida: na vida real há limites de tempo e temperatura e uma lista de verificação.
- Não há altitude, velocidade do avião, passo reverso nem limites de operação.

## Componentes (49)

### Hélice (8)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `spinner` | Cone da hélice (spinner) | Hélice e comando de passo | Retirada da hélice |
| `blade-1` | Pá 1 | Hélice e comando de passo | Retirada da hélice |
| `blade-2` | Pá 2 | Hélice e comando de passo | Retirada da hélice |
| `blade-3` | Pá 3 | Hélice e comando de passo | Retirada da hélice |
| `blade-4` | Pá 4 | Hélice e comando de passo | Retirada da hélice |
| `pitch-piston` | Pistão de mudança de passo | Hélice e comando de passo | Retirada da hélice |
| `prop-hub` | Cubo da hélice | Hélice e comando de passo | Retirada da hélice |
| `governor` | Governador da hélice | Acessório do motor | Retirada dos acessórios |

### Caixa de redução (8)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `gearbox-case` | Carcaça da caixa de redução | Motor | Retirada da caixa de redução |
| `prop-shaft` | Eixo da hélice | Motor | Retirada da caixa de redução |
| `ring-gear-2` | Coroa do 2º estágio | Motor | Retirada da caixa de redução |
| `planets-2` | Planetas do 2º estágio | Motor | Retirada da caixa de redução |
| `sun-2` | Solar do 2º estágio | Motor | Retirada da caixa de redução |
| `ring-gear-1` | Coroa do 1º estágio | Motor | Retirada da caixa de redução |
| `planets-1` | Planetas do 1º estágio | Motor | Retirada da caixa de redução |
| `sun-1` | Solar do 1º estágio | Motor | Retirada da caixa de redução |

### Entrada e compressor (11)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `inlet-screen` | Tela da entrada de ar | Motor | Retirada da entrada de ar |
| `inlet-case` | Carcaça de entrada | Motor | Retirada da entrada de ar |
| `compressor-case` | Carcaça do compressor | Motor | Retirada do compressor |
| `axial-1` | Compressor axial, 1º estágio | Motor | Retirada do compressor |
| `axial-2` | Compressor axial, 2º estágio | Motor | Retirada do compressor |
| `axial-3` | Compressor axial, 3º estágio | Motor | Retirada do compressor |
| `stators` | Estatores do compressor | Motor | Retirada do compressor |
| `centrifugal` | Rotor centrífugo | Motor | Retirada do compressor |
| `diffuser` | Difusor | Motor | Retirada do compressor |
| `bleed-valve` | Válvula de sangria do compressor | Motor | Retirada dos acessórios |
| `gas-shaft` | Eixo do gerador de gases | Motor | Retirada do compressor |

### Combustão (3)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `liner` | Câmara de combustão anular | Motor | Abertura da seção quente |
| `exit-duct` | Duto de saída da câmara | Motor | Abertura da seção quente |
| `gas-case` | Carcaça do gerador de gases | Motor | Carcaça do gerador de gases |

### Turbinas e escape (9)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `exhaust-r` | Escape direito | Motor | Retirada do escape e da turbina livre |
| `exhaust-l` | Escape esquerdo | Motor | Retirada do escape e da turbina livre |
| `exhaust-case` | Duto de escape | Motor | Retirada do escape e da turbina livre |
| `power-shaft` | Eixo da turbina livre | Motor | Retirada do escape e da turbina livre |
| `power-disk-2` | Turbina de potência, 2º estágio | Motor | Retirada do escape e da turbina livre |
| `power-disk-1` | Turbina de potência, 1º estágio | Motor | Retirada do escape e da turbina livre |
| `power-vanes` | Estatores da turbina de potência | Motor | Retirada do escape e da turbina livre |
| `ct-disk` | Turbina do compressor | Motor | Abertura da seção quente |
| `ct-vane` | Estator da turbina do compressor | Motor | Abertura da seção quente |

### Combustível e ignição (3)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `fuel-nozzles` | Bicos e coletor de combustível | Motor | Abertura da seção quente |
| `igniters` | Ignitores | Motor | Abertura da seção quente |
| `fuel-control` | Bomba e comando de combustível | Acessório do motor | Retirada dos acessórios |

### Lubrificação (3)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `bearings` | Rolamentos principais | Motor | Retirada do compressor |
| `oil-pump` | Bomba, filtro e linhas de óleo | Acessório do motor | Retirada dos acessórios |
| `oil-tank` | Tanque de óleo integrado | Motor | Retirada da entrada de ar |

### Acessórios (4)

| id | Nome | Origem | Sai na etapa |
|---|---|---|---|
| `engine-mount` | Berço do motor | Acessório do motor | Retirada dos acessórios |
| `starter-gen` | Arranque-gerador | Acessório do motor | Retirada dos acessórios |
| `accessory-case` | Caixa de acessórios | Acessório do motor | Retirada da entrada de ar |
| `accessory-gears` | Engrenagens dos acessórios | Acessório do motor | Retirada da entrada de ar |

## Fontes

Consultadas por busca na web, sem leitura integral das páginas. Nenhuma é manual oficial.

- [Wikipédia — PT6](https://en.wikipedia.org/wiki/Pratt_%26_Whitney_Canada_PT6)
- [Pratt & Whitney — PT6A](https://www.rtx.com/en/prattwhitney/products/general-aviation-engines/pt6a)
- [Purdue University — PT6A](https://engineering.purdue.edu/~propulsi/propulsion/jets/tprops/pt6a.html)
- [Engine History — PT6 (7,0:1)](https://enginehistory.org/members/PT6_1.php)
- [PlaneFYI — PT6A (estágios de turbina)](https://planefyi.com/id/engines/pwc-pt6a/)
- [All-Aero — PT6 / T74](https://all-aero.com/2025/03/21/pratt-whitney-canada-pt6-t74-t101)
