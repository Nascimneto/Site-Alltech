# ALLTECH — Site Institucional + Painel de Administração

## ✅ Correção aplicada nesta versão

**Bug corrigido:** as alterações feitas no painel de administração
desapareciam ao reiniciar/recarregar o site.

**Causa:** o ficheiro `js/admin.js`, na função `saveAll()`, chamava
funções (`initSite()`, `renderAbout()`, `renderNewsPage()`, etc.) que
pertenciam a uma versão antiga do site (página única) e **não existem**
nesta versão de páginas separadas. Isso causava um erro de JavaScript.

**Correção:** `saveAll()` agora apenas grava os dados no `localStorage`.
Cada página HTML já lê o `localStorage` sozinha sempre que é aberta —
não é preciso "avisar" mais nenhuma página.

---

## ✅ Logótipo já incluído por defeito

O ficheiro `assets/logo/logo-alltech.png` já vem incluído nesta versão
e está configurado como logótipo padrão em `js/data.js`
(`SITE.geral.logoImg = 'assets/logo/logo-alltech.png'`). Não é preciso
fazer upload nenhum — ele já aparece automaticamente no cabeçalho e
rodapé de todas as páginas assim que abrires o site.

Se quiseres trocar por outro logótipo mais tarde, tens duas opções:
1. **Pelo Admin** (mais fácil): `admin.html` → Configurações Gerais →
   "Logótipo do Site" → escolher novo ficheiro → Aplicar. Isto grava a
   nova imagem em base64 no `localStorage`, substituindo a imagem
   ficheiro por uma "embutida".
2. **Substituir o ficheiro** (mais limpo): simplesmente substitui
   `assets/logo/logo-alltech.png` por outra imagem com o mesmo nome.

---

## 🖼️ Imagens — pasta `assets/` + upload no Admin

Foi criada a pasta `assets/` com subpastas organizativas:

```
assets/
├── logo/        ← logótipo do site
├── servicos/     ← imagens dos 7 serviços
├── equipa/       ← fotos dos membros da equipa
├── parceiros/    ← logótipos dos parceiros
└── noticias/     ← imagens de capa das notícias
```

> **Nota importante:** estas pastas existem como referência/organização,
> mas como o site **não tem servidor** (é só ficheiros estáticos), as
> imagens carregadas pelo Admin **não são guardadas como ficheiros**
> nestas pastas. Em vez disso, ao escolher uma imagem no painel, ela é
> convertida para **base64** (texto) e guardada dentro do mesmo
> `localStorage` onde já estão os textos. Isto evita precisar de um
> servidor para upload, mas tem um limite total de armazenamento
> (~5–10MB no browser) — por isso usa imagens leves (idealmente
> abaixo de 200KB cada, máximo 2MB).
>
> Se mais tarde quiseres imagens "de verdade" nas pastas (e não em
> base64), basta colocar o ficheiro dentro da subpasta correspondente
> e editar o campo de imagem no Admin colando o caminho relativo, ex:
> `assets/servicos/redes.jpg`

### Onde já existe upload de imagem no Admin
| Secção        | Campo de imagem adicionado |
|---------------|------------------------------|
| Configurações Gerais | Logótipo do site (aparece no menu e rodapé) |
| Serviços      | Imagem de cada serviço (aparece na página de detalhe) |
| Equipa        | Foto de cada membro (substitui as iniciais) |
| Notícias      | Imagem de capa de cada notícia |
| Parceiros     | Logótipo de cada parceiro (substitui o ícone) |

---

## 🎨 Aparência do Menu (cor, imagem ou vídeo de fundo)

O cabeçalho (menu de navegação) deixou de ter cor fixa no código e
passou a ser configurável no Admin.

### Onde configurar
`admin.html` → **Configurações Gerais** → secção **"Aparência do Menu"**:
- **Cor de Fundo do Menu** — seletor de cor simples.
- **Imagem de fundo** — upload (máx. 1MB), igual ao logótipo.
- **Vídeo de fundo** — upload (máx. 3MB), em loop, sem som.

**Prioridade:** vídeo > imagem > cor — só um é mostrado. Para voltar a
usar a cor, remove a imagem/vídeo carregados (botão "✕" no preview).

### Onde isto fica guardado no código
| Campo | Ficheiro | O que faz |
|-------|----------|-----------|
| `SITE.geral.menuBgColor` | `js/data.js` | Cor de fundo do menu |
| `SITE.geral.menuBgImage` | `js/data.js` | Imagem de fundo (base64) |
| `SITE.geral.menuBgVideo` | `js/data.js` | Vídeo de fundo (base64) |
| Construção do `<header>` | `js/layout.js` (`renderHeader`) | Decide qual dos três usar e insere `.site-header-bg` + `.site-header-overlay` |
| Estilos do fundo | `css/style.css` | `.site-header-bg`, `.site-header-overlay` |
| Formulário no Admin | `admin.html` (`renderGeral`, `videoUpload`) | Onde se edita os três campos acima |

> **Nota:** tal como as outras imagens do site, vídeo/imagem ficam
> guardados em base64 no mesmo `localStorage` — não há upload real
> para uma pasta do servidor. Como vídeo ocupa muito espaço, usa
> ficheiros curtos e leves para não esgotar o limite do browser
> (~5–10MB no total, ver secção "Imagens" abaixo).

---

## 🖼️ Banner Principal (hero) com imagens dos serviços a rodar

A secção logo abaixo do menu (banner grande com título/subtítulo/
botões) deixou de ter apenas uma cor lisa igual ao menu. Agora tem
duas camadas de fundo:

1. **Imagens dos serviços** (`SITE.services[].img`) a rodar
   automaticamente por trás (a cada 4,5s) — configuradas no Admin →
   **Serviços** → imagem de cada serviço (já existia, só passou a
   ser também usada aqui).
2. **Cor do banner** (Admin → Banners/Slider → "Cor de Fundo"),
   aplicada como camada semitransparente por cima das imagens, para
   o texto continuar legível.

Sem nenhuma imagem de serviço configurada, a secção mostra apenas a
cor do banner sobre um fundo azul-escuro fixo (`var(--navy2)` em
`css/style.css`), que é intencionalmente diferente da cor do menu.

### Carregar várias imagens de uma só vez (sem precisar de zip)

Em `admin.html` → **Banners / Slider** → cartão **"Imagens de Fundo
do Banner (Slideshow)"**: clica na zona de upload e, na janela do
explorador de ficheiros, selecciona várias imagens ao mesmo tempo
(`Ctrl`+clique ou `Shift`+clique para escolher várias) — não é preciso
zipar nada, o campo de upload já aceita selecionar múltiplos
ficheiros de uma vez (`<input type="file" multiple>`).
Cada imagem aparece numa grelha com um botão "✕" para remover.
Se esta galeria ficar vazia, o slideshow volta a usar automaticamente
as imagens definidas em cada Serviço.

| Camada | Ficheiro | O que faz |
|--------|----------|-----------|
| Slideshow de imagens | `index.html` (`renderHeroBg`, `#hero-bg`) | Usa `SITE.heroBgImages`; se vazio, usa `SITE.services[].img` |
| Galeria de upload múltiplo | `admin.html` (`imageGalleryUpload`, `renderHero`) | Onde se carregam as imagens de `SITE.heroBgImages` |
| Cor semitransparente do banner | `index.html` (`renderHero`, `hexToRgba`) | Converte `SITE.hero[].color` em `rgba(...)` para sobrepor às imagens |
| Estilos | `css/style.css` | `.hero`, `.hero-bg`, `.hero-bg-img`, `.hero-slide` |

---

## 🔗 Estrutura e Ligação Entre Páginas

```
alltech/
├── index.html              → Página inicial            (URL: /)
├── admin.html               → Painel de administração   (URL: /admin.html)
├── assets/                  → Pasta de imagens (ver acima)
├── css/
│   └── style.css            → Estilo de TODAS as páginas
├── js/
│   ├── data.js               → Fonte única de todo o conteúdo + persistência
│   ├── layout.js             → Constrói cabeçalho/rodapé partilhados (usado por index.html e pages/*.html)
│   └── admin.js              → ⚠ NÃO USADO (ver nota abaixo)
└── pages/
    ├── sobre.html            → /pages/sobre.html
    ├── servico.html?s=ID     → /pages/servico.html?s=redes
    ├── noticias.html         → /pages/noticias.html
    ├── parceiros.html        → /pages/parceiros.html
    └── contacto.html         → /pages/contacto.html
```

> ⚠ **Nota sobre `js/admin.js`:** este ficheiro existe mas **`admin.html`
> não o carrega** — o painel tem o seu próprio `<script>` interno
> (dentro do próprio `admin.html`, no final do ficheiro) com toda a
> lógica de administração (login, render de cada secção, upload de
> imagens/vídeo, galeria, export/import). Todas as funcionalidades do
> Admin devem ser editadas **dentro de `admin.html`**, não em
> `js/admin.js`.

### Como cada página carrega o conteúdo (ordem obrigatória)

```html
<script src="js/data.js"></script>    <!-- 1º: cria a variável SITE -->
<script src="js/layout.js"></script>  <!-- 2º: desenha header/footer -->
<script> ... </script>                <!-- 3º: desenha o resto da página -->
```

Não há comunicação directa entre páginas (não é uma "single page app").
Cada ficheiro `.html` é independente — ao ser aberto, lê de novo o
`localStorage` do browser através de `data.js`. É assim que o mesmo
conteúdo aparece em todas as páginas sem precisar de um servidor.

### Persistência das alterações

```
Admin edita campo → clica "Aplicar" → apply___() escreve no objecto SITE
                                              ↓
                                    saveAll() → saveData(SITE)
                                              ↓
                              localStorage.setItem('alltech_data', ...)
                                              ↓
        (próxima vez que qualquer página abrir) loadData() lê de volta
```

⚠️ **Limitações do localStorage:**
- É por **browser** e por **domínio** — outro computador, outro browser,
  ou janela anónima não vê as alterações feitas.
- Limpar os dados de navegação do browser apaga o conteúdo editado
  (volta ao `ALLTECH_DEFAULT` em `data.js`).
- Para conteúdo persistente entre vários computadores/utilizadores
  seria necessário um backend real com base de dados (posso preparar
  isso também, se for útil).

### 📦 Exportar / Importar (levar o conteúdo de um sítio para o outro)

Resolve a limitação acima: o que é editado em `localhost` durante os
testes não aparece sozinho no site depois do deploy (domínio
diferente), nem noutro browser/computador.

No topo do Admin (`admin.html`), ao lado de "Guardar Alterações":
- **Exportar** — descarrega um ficheiro `alltech-backup.json` com
  todo o `SITE` (textos + imagens/vídeos em base64).
- **Importar** — lê esse ficheiro e grava-o no `localStorage` do
  browser/domínio onde se está a usar o Admin nesse momento.

**Fluxo típico depois do deploy:**
1. No `localhost`, com o conteúdo já configurado → `admin.html` →
   **Exportar**.
2. No site publicado → abre `admin.html` lá → **Importar** → escolhe
   o ficheiro `alltech-backup.json` → a página recarrega sozinha com
   tudo igual (incluindo imagens).

| Função | Ficheiro | O que faz |
|--------|----------|-----------|
| `exportData()` | `admin.html` | Gera e descarrega o `.json` com `JSON.stringify(SITE)` |
| `importData(input)` | `admin.html` | Lê o `.json`, mescla com `ALLTECH_DEFAULT` via `deepMerge` e grava com `saveData()` |

---

## 📧 Formulário "Fale Connosco" — Para Onde Vai o Email

### Estado actual
O formulário de contacto **não enviava nenhum email** antes desta
correcção — só mostrava "Mensagem enviada!" visualmente, sem ligação
real a nenhum email. Isto foi corrigido.

### Como funciona agora

```
Visitante preenche formulário → clica "Enviar"
                 ↓
   SITE.contact.formEndpoint está preenchido?
       ↓ SIM                          ↓ NÃO
  Envia via Formspree          Abre o programa de email
  (email chega de verdade)     do visitante já preenchido
                                (menos fiável — depende do
                                 visitante ter email configurado)
```

### ✅ Configurar o envio real (recomendado) — 5 minutos

1. Acede a **[formspree.io](https://formspree.io)** e cria uma conta gratuita
   (até 50 submissões/mês grátis, suficiente para a maioria dos sites).
2. Cria um novo formulário (**"New Form"**) e indica o email para onde
   queres receber as mensagens — ex: `alltechcv7@gmail.com`.
3. O Formspree dá-te um **endpoint**, algo como:
   ```
   https://formspree.io/f/xanybcde
   ```
4. No site, abre **`admin.html`** → secção **Contacto** → cola esse
   endpoint no campo **"Endpoint Formspree"** → clica **Aplicar**.
5. Pronto. A partir daí, todas as submissões do formulário chegam
   directamente ao email configurado no Formspree.

### 🔄 Como alterar o email de destino mais tarde

Tens **duas formas**, conforme o método em uso:

**Se já usas Formspree:**
- Entra em [formspree.io](https://formspree.io) → abre o formulário →
  em "Settings" troca o email associado. Não precisas mexer no site.

**Se ainda usas o modo simples (mailto, sem Formspree):**
- Abre `admin.html` → **Contacto** → muda o campo **"Email de Destino"**
  → clica **Aplicar**. O próximo envio já vai usar o novo email.

### Onde isto fica guardado no código
| Campo | Ficheiro | O que faz |
|-------|----------|-----------|
| `SITE.contact.formEmail` | `js/data.js` | Email usado no modo simples (mailto) |
| `SITE.contact.formEndpoint` | `js/data.js` | Endpoint do Formspree (modo real) |
| Lógica de envio | `pages/contacto.html` (função `submitForm`) | Decide qual dos dois métodos usar |
| Formulário no Admin | `admin.html` (`renderContact`) | Onde se edita os dois campos acima |

---



```
URL:       admin.html
Utilizador: admin
Senha:      alltech2026
```

(Estas credenciais podem ser alteradas dentro do próprio painel,
em "Configurações Gerais".)
