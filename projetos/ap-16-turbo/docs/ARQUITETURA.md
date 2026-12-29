# Arquitetura e plano de modelagem

## Camadas

```
src/engines/index.js   catálogo de motores (seletor)
src/engines/<id>/      um motor: index.js (definição), specs, components, builders, content, flows, model.js
src/engine             comum: montagem, geometria, materiais, correias, cinemática 4 tempos, fidelidade
src/animations         linha do tempo de desmontagem (GSAP)
src/systems            partículas de fluxo e gás dos cilindros
src/simulation         controlador e Web Worker (carrega o model.js do motor escolhido)
src/camera, src/core   câmera, renderizador e persistência
src/interface          painéis e miniatura 3D
main.js                composição: estado, eventos e laço de animação
```

## Incluir outro motor

1. Crie `src/engines/<id>/` com `model.js` (`DEFAULT_CONFIG`, `initialState`, `step`) e `index.js` exportando a
   definição; o turboélice é o exemplo mais simples de motor sem pistões. O estado deve ter `rpm` e `running`.
2. Registre em `src/engines/index.js`.
3. Rode `npm test`: os testes de cadastro, geometria, fluxos e painéis valem para todos os motores do catálogo.

Motores 4 tempos usam `createFourStroke()` e o campo `operation`; os demais usam `operation: null` e uma seção com `steps`.
Trocar de motor recarrega a página de propósito: libera toda a memória 3D do anterior.

Fluxo por quadro: simulação → ângulo do virabrequim → `update()` de cada peça →
`applyView()` (desmontagem, vista explodida, translucidez, destaque) → fluxos → render.

## Componente

```
{ id, type, params, name, systems, material, dimensions[{label,value,fid}],
  function, location, connections, how, importance, failure, origin,
  stage, order, remove[x,y,z], explode[x,y,z], casing, external }
```

Cada instância é um objeto 3D próprio: `holder` (desmontagem/explosão) → grupo interno (animação).
Assim uma peça pode estar na bancada e continuar animada, sem um efeito atrapalhar o outro.

## Sistema de coordenadas (AP)

Milímetros. Cada motor documenta seus eixos no topo do arquivo de geometria. Eixo do virabrequim = Z na origem; +Z = frente (correia dentada); +Y = cilindros;
+X = lado dos coletores. A raiz é escalada por 0,01.

## Sincronismo (AP)

- `theta` = 0 no PMS de combustão do cilindro 1; ordem 1-3-4-2.
- Pino: `y = r·cos φ + √(l² − r²·sen² φ)`, com r = 38,7 e l = 144.
- Comando, eixo intermediário e distribuidor giram a `theta/2`.
- O perfil de cada came é gerado a partir da própria curva de levante da válvula
  (o contato com o tucho plano é aproximado).

## Plano de modelagem (AP)

| Grupo | Técnica atual (procedural) | Próximo passo para fidelidade CAD |
|---|---|---|
| Bloco, cabeçote | extrusões com furos, sólidos de revolução | GLB a partir de escaneamento ou CAD com metrologia |
| Virabrequim, bielas, pistões | perfis extrudados e torneados com cotas de referência | conferir com peças reais |
| Comando, válvulas, molas | perfil de came calculado, torneados, hélices | diagrama de comando medido |
| Turbo | volutas paramétricas, pás geradas | modelo do turbo efetivamente escolhido |
| Periféricos | volumes simplificados | medidas do cofre do veículo |

A substituição por GLB é feita peça a peça (ver `assets/models/README.md`).

## Estado das fases (AP)

| Fase | Situação | O que ainda é provisório |
|---|---|---|
| 1 Pesquisa | feita | sem manual oficial; várias cotas com fonte fraca ou estimadas |
| 2 Estrutura 3D | feita | — |
| 3 Bloco, cabeçote, móvel | feita | câmaras, dutos e galerias simplificados; sem juntas menores e retentores do virabrequim |
| 4 Distribuição e auxiliares | feita | posições de tensor, polias e acessórios estimadas |
| 5 Turbo | feita | turbo genérico classe T2; geometria não corresponde a um part number |
| 6 Desmontagem | feita | não simula travas, torques, ferramentas nem parafusos um a um |
| 7 Animações | feita | levante senoidal; rotação do turbo reduzida visualmente |
| 8 Simulação | feita | curvas didáticas, sem termodinâmica nem CFD |
| 9 Interface | feita | — |
| 10 Testes e documentação | feita | sem teste em GPU física, Safari, Firefox ou aparelho móvel real |

## Fora do escopo atual (AP)

Embreagem e câmbio, motor de partida, bateria e chicote completo, respiro do cárter (PCV),
coxins, sensores além da sonda lambda.
