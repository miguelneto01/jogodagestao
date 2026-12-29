# Meu Laboratório

Lugar onde ficam meus experimentos. A página inicial (`index.html`) lista todos.

## Experimentos

| Projeto | O que é | Pasta |
|---|---|---|
| Laboratório de Motores 3D | AP 1.6 turbo, moto 160 e turboélice de avião, com seletor | [`projetos/ap-16-turbo`](projetos/ap-16-turbo/) |
| Jogo da Gestão | Jogo de decisões de administração (UNIMB) | [`projetos/jogo-da-gestao`](projetos/jogo-da-gestao/) |

## Estrutura

```
index.html      página inicial do laboratório
assets/         capas e ícone da página inicial
projetos/       um projeto por pasta
```

## Rodar no computador

```bash
node projetos/ap-16-turbo/tools/serve.js      # só os motores: http://localhost:8016
python3 -m http.server 8000                   # o laboratório inteiro: http://localhost:8000
```

## Adicionar um experimento

1. Crie `projetos/nome-do-projeto/index.html`.
2. Copie um bloco `<a class="card">` no `index.html` da raiz e troque título, texto, capa e link.
3. Acrescente a linha na tabela acima.
