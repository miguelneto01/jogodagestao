# VW AP 1.6 Turbo — Laboratório 3D

Aplicação web didática: motor AP 1.6 com preparação turbo em 3D, com 142 componentes
individuais, desmontagem em etapas, vista explodida, animação mecânica e fluxos dos sistemas.

> **Não é uma simulação mecânica real nem uma réplica CAD.** A cinemática e o sincronismo são
> calculados; formas, posições externas, pressões e temperaturas são estimativas ou simplificações
> didáticas. Não use para montar ou preparar um motor. Ver [ficha técnica](docs/FICHA_TECNICA.md).

## Executar

Precisa de um servidor HTTP (módulos ES não funcionam abrindo o arquivo direto). Sem etapa de build:

```bash
cd projetos/ap-16-turbo
npm start            # http://localhost:8016
```

Também funciona em hospedagem estática (por exemplo, GitHub Pages, no caminho `/projetos/ap-16-turbo/`).
Requer navegador com WebGL 2. WebGPU experimental: `?renderer=webgpu` (sem o modo Corte).

## Usar

| Ação | Como |
|---|---|
| Girar / aproximar / deslocar | arrastar / rolar / botão direito (toque: um e dois dedos) |
| Ficha de uma peça | clicar nela, ou pela Biblioteca |
| Desmontar e remontar | ◀ ▶ na barra inferior, seção Desmontagem, **Remontar motor** |
| Vista explodida | controle deslizante; **Afastar peça** na ficha |
| Ver por dentro | Raio-X (`X`), Corte (`C`), Isolar |
| Motor | Ligar, RPM ±, Acelerar (`A`), Pausar (espaço), Avançar 10°, controle do virabrequim |
| Quatro tempos | seção Funcionamento |

Preferências e peças já consultadas ficam no `localStorage`
(apagar em **Parâmetros → Apagar progresso salvo**).

## Desenvolver

```bash
npm install          # apenas para atualizar bibliotecas, testar e servir ferramentas
npm test             # cinemática, interferência válvula×pistão, cadastro, geometria, simulação
npm run test:e2e     # navegador (requer Playwright + Chromium instalados)
npm run docs         # regenera docs a partir de src/data
npm run vendor       # recopia three, gsap e lil-gui para vendor/
```

Documentação: [arquitetura e plano](docs/ARQUITETURA.md) · [componentes](docs/COMPONENTES.md) ·
[ficha técnica](docs/FICHA_TECNICA.md) · [modelos externos](assets/models/README.md).

Bibliotecas em `vendor/`: three.js (MIT), GSAP (licença padrão gratuita da GreenSock), lil-gui (MIT).
