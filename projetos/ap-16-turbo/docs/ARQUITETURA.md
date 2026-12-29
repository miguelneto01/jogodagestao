# Arquitetura técnica e plano de modelagem

## Camadas

```
src/data        dados puros (ficha técnica, cadastro de componentes) — sem Three.js
src/engine      cinemática, materiais, primitivas de geometria, montagem e aparência
src/components  um construtor de geometria por `type` de componente
src/animations  linha do tempo de desmontagem (GSAP)
src/systems     fluxos de partículas, gás e centelha nos cilindros
src/simulation  modelo de parâmetros + Web Worker
src/camera      OrbitControls, vistas e enquadramento
src/core        renderizador (WebGL / WebGPU) e persistência
src/interface   seções, textos didáticos, ficha da peça e miniatura 3D
main.js         composição: estado, eventos e laço de animação
```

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

## Sistema de coordenadas

Milímetros. Eixo do virabrequim = Z na origem; +Z = frente (correia dentada); +Y = cilindros;
+X = lado dos coletores. A raiz é escalada por 0,01.

## Sincronismo

- `theta` = 0 no PMS de combustão do cilindro 1; ordem 1-3-4-2.
- Pino: `y = r·cos φ + √(l² − r²·sen² φ)`, com r = 38,7 e l = 144.
- Comando, eixo intermediário e distribuidor giram a `theta/2`.
- O perfil de cada came é gerado a partir da própria curva de levante da válvula
  (o contato com o tucho plano é aproximado).

## Plano de modelagem

| Grupo | Técnica atual (procedural) | Próximo passo para fidelidade CAD |
|---|---|---|
| Bloco, cabeçote | extrusões com furos, sólidos de revolução | GLB a partir de escaneamento ou CAD com metrologia |
| Virabrequim, bielas, pistões | perfis extrudados e torneados com cotas de referência | conferir com peças reais |
| Comando, válvulas, molas | perfil de came calculado, torneados, hélices | diagrama de comando medido |
| Turbo | volutas paramétricas, pás geradas | modelo do turbo efetivamente escolhido |
| Periféricos | volumes simplificados | medidas do cofre do veículo |

A substituição por GLB é feita peça a peça (ver `assets/models/README.md`).

## Estado das fases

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

## Fora do escopo atual

Embreagem e câmbio, motor de partida, bateria e chicote completo, respiro do cárter (PCV),
coxins, sensores além da sonda lambda.
