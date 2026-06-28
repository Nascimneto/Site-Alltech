/**
 * ════════════════════════════════════════════════════════════
 * layout.js — CABEÇALHO E RODAPÉ PARTILHADOS
 * ════════════════════════════════════════════════════════════
 *
 * Este script corre em TODAS as páginas e:
 *   1. Detecta em que página estamos (CURRENT_PAGE) para destacar
 *      o link activo no menu.
 *   2. Calcula ROOT — o caminho relativo até à raiz do site.
 *      Necessário porque index.html está na raiz mas as outras
 *      páginas estão dentro de /pages/, logo os links têm de
 *      apontar "../" ou "./" consoante o caso.
 *   3. Constrói o <header> e o <footer> a partir dos dados em
 *      SITE (definidos em data.js) e insere-os no local marcado
 *      por <div id="header-placeholder"></div> e
 *      <div id="footer-placeholder"></div> em cada página HTML.
 *
 * DEPENDÊNCIA: precisa que data.js já tenha corrido antes
 * (a variável global SITE tem de já existir).
 * ════════════════════════════════════════════════════════════
 */

/* ── Forçar entrada pela página inicial ──
 * Se a página actual não for a index e a sessão não tiver passado
 * por ela antes (ex.: acesso directo via URL/favorito), redirecciona
 * para index.html. Navegação normal pelo site (menus, links) define
 * a flag na sessão e deixa de redireccionar.
 */
(function() {
  var path = window.location.pathname;
  var isIndex = /(^|\/)index\.html$/.test(path) || /\/$/.test(path);
  if (isIndex) {
    sessionStorage.setItem('tac_entered', '1');
    return;
  }
  if (!sessionStorage.getItem('tac_entered')) {
    var root = path.indexOf('/pages/') !== -1 ? '../' : './';
    window.location.replace(root + 'index.html');
  }
})();

/* ── Detectar página activa ── */
var CURRENT_PAGE = (function() {
  var p = window.location.pathname.split('/').pop().replace('.html','') || 'index';
  var map = { 'index':'home','sobre':'about','noticias':'news','parceiros':'partners','contacto':'contact' };
  /* serviço? */
  var params = new URLSearchParams(window.location.search);
  if (params.get('s')) return 'service';
  return map[p] || p;
})();

/* ── Caminhos relativos ── */
var ROOT = (function() {
  var p = window.location.pathname;
  /* se estamos em /pages/ precisamos de ../ */
  return p.indexOf('/pages/') !== -1 ? '../' : './';
})();

/**
 * resolveImgPath — resolve o caminho de uma imagem consoante a página actual.
 *   - Imagens carregadas via Admin (base64, começam por "data:") → usadas tal e qual.
 *   - URLs completos (começam por "http") → usados tal e qual.
 *   - Caminhos locais (ex: "assets/logo/logo.png") → prefixados com ROOT,
 *     para funcionarem tanto em index.html (raiz) como em pages/*.html.
 */
function resolveImgPath(path) {
  if (!path) return '';
  if (path.indexOf('data:') === 0 || path.indexOf('http') === 0) return path;
  return ROOT + path;
}

/* ── Injetar header ── */
function renderHeader() {
  var g = SITE.geral;
  var activePage = CURRENT_PAGE;

  var serviceLinks = SITE.services.map(function(s) {
    return '<a href="' + ROOT + 'pages/servico.html?s=' + s.id + '" ' +
      'class="dropdown-link' + (activePage==='service' && new URLSearchParams(window.location.search).get('s')===s.id ? ' active' : '') + '">' +
      '<i class="ti ' + s.icon + '"></i> ' + s.title + '</a>';
  }).join('');

  /* AQUI ESTA AS CINFIGURAÇÕES DOS MENUS DO SITE MENO BOTÃO DE CONTATO */
  var nav = [
    { href: ROOT + 'index.html',              label: 'Início',     page: 'home'     },
    { href: ROOT + 'pages/sobre.html',         label: 'AllTech',    page: 'about'    },
    { href: ROOT + 'pages/noticias.html',      label: 'Notícias',   page: 'news'     },
    { href: ROOT + 'pages/parceiros.html',     label: 'Parceiros',  page: 'partners' },
    { href: ROOT + 'pages/contacto.html',      label: 'Contacto',   page: 'contact'  }
  ];

  var navHtml = nav.map(function(n) {
    if (n.label === 'AllTech') {
      return '<li class="nav-item has-drop">' +
        '<a href="' + ROOT + 'pages/sobre.html" class="nav-link' + (activePage==='about'?' active':'') + '">' +
        'AllTech <i class="ti ti-chevron-down drop-arrow"></i></a>' +
        '<div class="dropdown"><a href="' + ROOT + 'pages/sobre.html" class="dropdown-link">Sobre Nós</a>' +
        '<a href="' + ROOT + 'pages/sobre.html#equipa" class="dropdown-link">A Nossa Equipa</a></div>' +
        '</li>';
    }
    var svcDrop = (n.label === 'Notícias') ? '' : '';
    /* Serviços dropdown injected before Notícias */
    if (n.label === 'Notícias') {
      var svcItem = '<li class="nav-item has-drop">' +
        '<a href="#" class="nav-link' + (activePage==='service'?' active':'') + '">' +
        'Serviços <i class="ti ti-chevron-down drop-arrow"></i></a>' +
        '<div class="dropdown services-drop">' + serviceLinks + '</div></li>';
      return svcItem + '<li class="nav-item"><a href="' + n.href + '" class="nav-link' + (activePage===n.page?' active':'') + '">' + n.label + '</a></li>';
    }
    return '<li class="nav-item">' +
      '<a href="' + n.href + '" class="nav-link' + (activePage===n.page?' active':'') + '">' + n.label + '</a></li>';
  }).join('');

  var logoBlock = g.logoImg
    ? '<div class="logo-icon logo-icon-img"><img src="' + resolveImgPath(g.logoImg) + '" alt="' + g.siteName + '"></div>'
    : '<div class="logo-icon"><i class="ti ti-cpu"></i></div>';

  /* ── Fundo do menu (cabeçalho) ──
     Configurável no Admin → Configurações Gerais → "Aparência do Menu".
     Prioridade: vídeo > imagem > cor (só um é usado de cada vez).
     Vídeo/imagem ficam por trás do conteúdo do header (.site-header-bg)
     com uma camada escura semitransparente (.site-header-overlay) para
     manter o texto e os links legíveis. Ver estilos em css/style.css. */
  var headerBg = '';
  var headerStyle = '';
  if (g.menuBgVideo) {
    headerBg = '<video class="site-header-bg" autoplay muted loop playsinline src="' + resolveImgPath(g.menuBgVideo) + '"></video>' +
      '<div class="site-header-overlay"></div>';
  } else if (g.menuBgImage) {
    headerBg = '<img class="site-header-bg" src="' + resolveImgPath(g.menuBgImage) + '" alt="">' +
      '<div class="site-header-overlay"></div>';
  } else if (g.menuBgColor) {
    headerStyle = ' style="background:' + g.menuBgColor + '"';
  }

  var html = '<header id="site-header"' + headerStyle + '>' +
    headerBg +
    '<div class="container header-inner">' +
    '<a href="' + ROOT + 'index.html" class="logo">' +
    logoBlock +
    '<div><span class="logo-name">' + g.siteName + '</span><span class="logo-tag">' + g.tagline + '</span></div>' +
    '</a>' +
    '<button class="hamburger" id="hamburger" aria-label="Menu"><i class="ti ti-menu-2"></i></button>' +
    '<nav class="main-nav" id="main-nav"><ul>' + navHtml + '</ul>' +
    '</nav>' +
    '</div></header>';

  var target = document.getElementById('header-placeholder');
  if (target) target.outerHTML = html;
  else document.body.insertAdjacentHTML('afterbegin', html);

  /* Hamburger */
  document.getElementById('hamburger').addEventListener('click', function() {
    document.getElementById('main-nav').classList.toggle('open');
  });
  /* Dropdowns */
  document.querySelectorAll('.has-drop > .nav-link').forEach(function(el) {
    el.addEventListener('click', function(e) {
      if (window.innerWidth < 900) { e.preventDefault(); el.parentElement.classList.toggle('drop-open'); }
    });
  });
  document.addEventListener('click', function(e) {
    if (!e.target.closest('.has-drop')) document.querySelectorAll('.has-drop').forEach(function(d) { d.classList.remove('drop-open'); });
  });
}

/* ── Injetar footer ── */
function renderFooter() {
  var g = SITE.geral;
  var serviceLinks = SITE.services.map(function(s) {
    return '<a href="' + ROOT + 'pages/servico.html?s=' + s.id + '">' + s.title + '</a>';
  }).join('');
  var contactItems = SITE.contact.items.slice(0, 3).map(function(c) {
    return '<div class="footer-ci"><i class="ti ' + c.icon + '"></i>' + c.value + '</div>';
  }).join('');
  var socialIcons = SITE.contact.social.map(function(s) {
    return '<a href="' + s.url + '" target="_blank" rel="noopener noreferrer" class="footer-soc" title="' + s.label + '"><i class="ti ' + s.icon + '"></i></a>';
  }).join('');

  var footerLogoBlock = g.logoImg
    ? '<div class="logo-icon small logo-icon-img"><img src="' + resolveImgPath(g.logoImg) + '" alt="' + g.siteName + '"></div>'
    : '<div class="logo-icon small"><i class="ti ti-cpu"></i></div>';

  var html = '<footer id="site-footer">' +
    '<div class="container footer-grid">' +
    '<div class="footer-col">' +
    '<div class="footer-logo">' + footerLogoBlock + g.siteName + '</div>' +
    '<p class="footer-desc">' + g.footerDesc + '</p>' +
    '</div>' +
    '<div class="footer-col"><h4>Serviços</h4>' + serviceLinks + '</div>' +
    '<div class="footer-col"><h4>Navegação</h4>' +
    '<a href="' + ROOT + 'index.html">Início</a>' +
    '<a href="' + ROOT + 'pages/sobre.html">Sobre Nós</a>' +
    '<a href="' + ROOT + 'pages/noticias.html">Notícias</a>' +
    '<a href="' + ROOT + 'pages/parceiros.html">Parceiros</a>' +
    '<a href="' + ROOT + 'pages/contacto.html">Contacto</a>' +
    /*Link para pagina de administração comenatdo */
  '<a href="' + ROOT + 'admin.html" style="color:rgba(255,255,255,.3);margin-top:12px;font-size:12px"><i class="ti ti-settings" style="font-size:11px"></i> Administração</a>' + 
   '</div>' +

    '<div class="footer-col"><h4>Contacto</h4>' + contactItems + '</div>' +
    '</div>' +
    '<div class="footer-bottom container">' +
    '<span>' + g.copyright + '</span>' +
    '<div class="footer-socials">' + socialIcons + '</div>' +
    '</div>' +
    '</footer>';

  var target = document.getElementById('footer-placeholder');
  if (target) target.outerHTML = html;
  else document.body.insertAdjacentHTML('beforeend', html);
}

/* ── Toast ── */
function showToast(msg) {
  var t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 3000);
}

/* ── Init layout ── */
document.addEventListener('DOMContentLoaded', function() {
  renderHeader();
  renderFooter();
});
