# Bichometria · página de recrutamento

Site estático (HTML, CSS e JS puros, sem build) para divulgar o projeto e captar participantes.

## Antes de publicar

Abra o `index.html` e edite o bloco `window.BICHOMETRIA` perto do topo do `<body>`:

```js
window.BICHOMETRIA = {
  formulario:   "https://forms.gle/...",     // link do formulário de inscrição
  atualizacoes: "https://instagram.com/...", // onde saem as novidades
  siteProjeto:  "https://bichometria.vercel.app",
  github:       "https://github.com/Guilherme-Lopesz/computer-vision_python-bichometria"
};
```

Todos os botões "Quero participar", "Preencher o formulário" e "Acompanhar as atualizações" usam esses links.

## Publicar no GitHub Pages

1. Envie todos os arquivos desta pasta para a raiz de um repositório.
2. Em **Settings → Pages**, escolha **Deploy from a branch**, branch `main`, pasta `/ (root)`.
3. Em alguns minutos o site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

## Estrutura

```text
index.html   conteúdo e estrutura
style.css    identidade visual (paleta e fontes do projeto) e responsividade
script.js    tema claro/escuro, menu, abas das frentes, comparador, CTA fixo
img/         imagens em WebP otimizado (focinho digital, foto macro e foto de campo)
```

## Onde editar os textos

- Frentes e o que cada uma faz: seção `#frentes` do `index.html` (um `<article class="panel">` por frente).
- "Já existe" e "Ainda em aberto": seção `#base`.
- Perguntas frequentes: seção `#duvidas`.
