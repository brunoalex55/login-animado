# Login Animado 🎭

Uma tela de login com personagens animados que **seguem o mouse**, se inclinam, piscam e reagem a cada interação do formulário — reprodução do reel *"Developer VS Designer"*.

🔗 **Demo:** https://brunoalex55.github.io/login-animado/

---

## ✨ Funcionalidades

- **Olhos que seguem o cursor** — as pupilas acompanham o mouse (e, no laranja, o olho inteiro se desloca pelo rosto).
- **Inclinação com física suave** — cada personagem se inclina na direção do alvo com pivô na base, sem sair do chão e sem balanço de gangorra.
- **Rosto que vira** — olhos e boca se movem juntos na direção em que estão olhando.
- **Personalidade própria para cada um:**
  - 🟣 **Roxo** — dramático: inclina mais, arregala os olhos e faz um "não" forte e lento.
  - ⚫ **Preto** — nervosinho: olhar rápido, aperta os olhos e dá um "não" curtinho e acelerado.
  - 🟠 **Laranja** — preguiçoso: movimentos lentos, boca vira um "O" quando olha de lado.
  - 🟡 **Amarelo** — curioso: gira mais a cara, tem dois olhinhos e uma boca comprida.
- **Senha revelada** — os personagens desviam o olhar, ficam preocupados e fecham/aperta os olhos.
- **Botão "Log in"** — ao passar o mouse eles fazem cara de "não vá embora"; ao clicar, cada um diz "não" do seu jeito, mexendo **só a cabeça** (o corpo fica parado).
- **Formulário vivo** — linhas que crescem no foco, label que muda de cor, brilho no botão e campos que reagem à digitação.

## 🗂 Estrutura

```
LOGIN-ANIMADO/
├── index.html            # estrutura da página
└── assets/
    ├── css/style.css     # todo o visual e as animações
    └── js/login.js       # leitura de mouse/foco/clique e física da inclinação
```

Todo o visual e as animações ficam no CSS. O JavaScript é mínimo e serve apenas para ler a posição do mouse, o campo em foco e os cliques — o CSS não consegue acessar o cursor.

## 🚀 Como rodar

Basta abrir o `index.html` no navegador. Não precisa de build nem de servidor.

Se preferir servir localmente:

```bash
npx serve .
# ou
python -m http.server
```

## 🧰 Tecnologias

- HTML5
- CSS3 (grid, `aspect-ratio`, `:has`, keyframes, custom properties)
- JavaScript (vanilla, sem dependências)

## ♿ Acessibilidade

O CSS respeita `prefers-reduced-motion: reduce`, reduzindo as animações para quem prefere menos movimento no sistema.

## 🙏 Créditos

Inspirado no reel **"Developer VS Designer"** de [@brunoalex55](https://github.com/brunoalex55). Recriado em HTML, CSS e um pouco de JavaScript.
