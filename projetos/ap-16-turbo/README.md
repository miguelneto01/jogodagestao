# Laboratório de Motores 3D

Aplicação web didática com três motores para girar, desmontar, ligar e explorar por dentro. O seletor fica no topo.

| Motor | Endereço | Peças |
|---|---|---|
| VW AP 1.6 Turbo | `?motor=ap` (padrão) | 142 |
| Moto 160 cc, monocilíndrica, câmbio de 5 marchas | `?motor=moto` | 54 |
| Turboélice de turbina livre e fluxo reverso (classe PT6A) | `?motor=turboelice` | 49 |

A pasta se chama `ap-16-turbo` por ter começado com o AP; o nome foi mantido para não quebrar o link publicado.

> **Não são réplicas CAD nem simulações reais.** Cinemática, sincronismo e relações de engrenagens são calculados;
> formas, medidas externas, pressões e temperaturas são estimativas ou simplificações didáticas.
> Não use para montar, reparar ou operar um motor. Fichas em [docs/motores](docs/motores/).

## Executar

```bash
cd projetos/ap-16-turbo
npm start            # http://localhost:8016
```

Sem etapa de build; funciona em hospedagem estática. Requer WebGL 2. WebGPU experimental: `&renderer=webgpu` (sem o modo Corte).

## Usar

| Ação | Como |
|---|---|
| Trocar de motor | botões no topo |
| Girar / aproximar / deslocar | arrastar / rolar / botão direito (toque: um e dois dedos) |
| Ficha de uma peça | clicar nela, ou pela Biblioteca |
| Desmontar e remontar | ◀ ▶ na barra inferior, seção Desmontagem, **Remontar motor** |
| Ver por dentro | Vista explodida, Raio-X (`X`), Corte (`C`), Isolar |
| Motor | Ligar, RPM ou Potência ±, Acelerar (`A`), Pausar (espaço), Avançar 10° |
| Moto | **Marcha** no painel inferior (veja em Embreagem e câmbio) |
| Turboélice | **Potência ±** muda o ângulo das pás; **Rotação da hélice** ajusta o governador |

Cada motor guarda as próprias preferências no `localStorage`.

## Desenvolver

```bash
npm install          # só para testar e atualizar bibliotecas
npm test             # mecânica, cadastro, geometria, painéis e simulação dos três motores
npm run test:e2e     # navegador (requer Playwright + Chromium)
npm run docs         # regenera docs/motores a partir dos dados
npm run vendor       # recopia three, gsap e lil-gui para vendor/
```

Para incluir outro motor, veja [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Para usar modelos CAD, [assets/models](assets/models/README.md).

Bibliotecas em `vendor/`: three.js (MIT), GSAP (licença padrão gratuita da GreenSock), lil-gui (MIT).
