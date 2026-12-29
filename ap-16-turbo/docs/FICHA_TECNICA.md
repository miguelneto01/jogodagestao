<!-- Gerado por `npm run docs`. Edite src/data/, não este arquivo. -->
# Ficha técnica de referência — VW AP 1.6 turbo

VW AP 1.6 (EA827) a gasolina, 4 em linha, 8 válvulas, comando único no cabeçote, montagem longitudinal (família Gol/Voyage/Parati), cabeçote com admissão e escape do mesmo lado (contrafluxo), distribuidor acionado pelo eixo intermediário. Preparação turbo com injeção eletrônica programável e intercooler ar-ar.

## Níveis de fidelidade

- **DOCUMENTADO** — Encontrado em fonte consultada (não é manual oficial VW).
- **FONTE FRACA** — Fonte comercial/blog ou fontes divergentes. Confirmar em manual.
- **NÃO VERIFICADO** — Arquitetura conhecida da família EA827/AP, sem fonte nesta pesquisa.
- **ESTIMADO** — Cota arbitrada para a modelagem. Não usar em oficina.
- **PREPARAÇÃO** — Escolha típica de preparação turbo, não é especificação de fábrica.

## Cotas e características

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

## Fontes consultadas

Obtidas por busca na web; as páginas não puderam ser abertas na íntegra no ambiente de desenvolvimento.
Nenhuma é manual oficial da Volkswagen.

- [Wikipédia — Volkswagen EA827](https://en.wikipedia.org/wiki/Volkswagen_EA827_engine)
- [AutoEntusiastas — história do AP](https://autoentusiastas.com.br/?p=144738)
- [Blog Luciano Preparação — ficha do motor AP](http://lucianopreparacao.blogspot.com/p/ficha-tecnica-motor-ap.html)
- [Coffee Motors — guia do motor AP (ordem 1-3-4-2)](https://coffeemotors.com.br/motor-ap-guia-completo/)
- [Diário de um Fusca AP — medidas dos motores AP](https://diariodeumfuscaap.blogspot.com/2012/08/medidas-dos-motores-ap.html)
- [AMC4 — anúncio de válvulas (38 / 33 mm)](https://amc4distribuidora.com.br/produtos/valvula-admissao-esc-guias-p-saveiro-1-6-8v-motor-ap-03-09/)
- [RWC Motorsport — EA827 16V (munhões, moentes, pino)](https://www.rwcmotorsport.com/motors/ea827-16v.php)
