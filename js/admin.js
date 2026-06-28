/**
 * ════════════════════════════════════════════════════════════
 * admin.js — PAINEL DE ADMINISTRAÇÃO (sem código, sem servidor)
 * ════════════════════════════════════════════════════════════
 *
 * Permite editar TODO o conteúdo do site (textos, ícones, cores,
 * IMAGENS) através de formulários, sem tocar em HTML/CSS/JS.
 *
 * FLUXO DE GUARDAR:
 *   1. O utilizador edita campos nos formulários (inputs/textareas)
 *   2. Clica "Aplicar" → a função apply___() lê os valores dos
 *      inputs com a função v(id) e escreve-os de volta no objecto
 *      global SITE (ex: SITE.geral.siteName = v('adm-site-name'))
 *   3. Chama saveAll() → grava SITE inteiro no localStorage via
 *      saveData(SITE), definida em data.js
 *
 * ⚠ CORRECÇÃO IMPORTANTE (bug corrigido nesta versão):
 *   A versão anterior do saveAll() chamava funções como initSite(),
 *   renderAbout(), renderNewsPage() — que pertencem à VERSÃO ANTIGA
 *   de página única e NÃO EXISTEM nesta versão de páginas separadas.
 *   Isso causava um erro JavaScript que podia interromper a gravação.
 *   Agora saveAll() apenas grava os dados — cada página HTML lê o
 *   localStorage sozinha sempre que é aberta, por isso não é preciso
 *   "avisar" nenhuma outra página.
 *
 * IMAGENS (upload sem servidor):
 *   imageUpload(id, currentImg, hint) gera uma zona de arrastar/
 *   escolher ficheiro. handleImageUpload() lê o ficheiro escolhido
 *   com FileReader e converte-o para base64 (uma string de texto
 *   que representa a imagem). Essa string fica guardada dentro do
 *   próprio localStorage, tal como os textos — não precisa de pasta
 *   no servidor nem de upload real. Limite recomendado: 1–2MB por
 *   imagem, porque o localStorage tem um limite total (~5-10MB).
 * ════════════════════════════════════════════════════════════
 */

var isAdminLoggedIn = false;

/* ── Login ── */
function openAdminLogin() {
  document.getElementById('admin-login-overlay').style.display = 'flex';
  setTimeout(function() { document.getElementById('adm-user').focus(); }, 100);
}
function closeAdminLogin() {
  document.getElementById('admin-login-overlay').style.display = 'none';
}
function doAdminLogin() {
  var u = document.getElementById('adm-user').value.trim();
  var p = document.getElementById('adm-pass').value;
  var err = document.getElementById('adm-err');
  if (u === SITE.geral.adminUser && p === SITE.geral.adminPass) {
    err.style.display = 'none';
    isAdminLoggedIn = true;
    closeAdminLogin();
    document.getElementById('admin-fab').style.display = 'flex';
    showToast('Bem-vindo ao painel de administração!');
  } else {
    err.style.display = 'block';
  }
}
document.getElementById('adm-pass').addEventListener('keydown', function(e) {
  if (e.key === 'Enter') doAdminLogin();
});

function openAdmin() {
  if (!isAdminLoggedIn) { openAdminLogin(); return; }
  document.getElementById('admin-panel').style.display = 'flex';
  admSection('geral');
}
function adminLogout() {
  isAdminLoggedIn = false;
  document.getElementById('admin-panel').style.display = 'none';
  document.getElementById('admin-fab').style.display = 'none';
  showToast('Sessão terminada.');
}

/* ── Sections ── */
function admSection(name) {
  document.querySelectorAll('.adm-nav-item').forEach(function(b) { b.classList.remove('active'); });
  var btn = document.querySelector('[data-s="' + name + '"]');
  if (btn) btn.classList.add('active');
  var titles = {
    geral:'Configurações Gerais', hero:'Banners / Slider', services:'Serviços',
    why:'Por Que Escolher-nos', about:'Sobre Nós', team:'Equipa',
    news:'Notícias', partners:'Parceiros', contact:'Contacto'
  };
  setText('adm-page-title', titles[name] || name);
  var renders = {
    geral: renderAdmGeral, hero: renderAdmHero, services: renderAdmServices,
    why: renderAdmWhy, about: renderAdmAbout, team: renderAdmTeam,
    news: renderAdmNews, partners: renderAdmPartners, contact: renderAdmContact
  };
  if (renders[name]) renders[name]();
}

function saveAll() {
  saveData(SITE);
  // NOTA: cada página HTML lê o localStorage sempre que carrega,
  // por isso não é preciso "re-renderizar" nada aqui.
  // As alterações aparecem automaticamente da próxima vez que
  // a página for aberta ou recarregada (F5).
  showToast('✓ Alterações guardadas com sucesso! Recarregue o site para ver.');
}

/* ── UI helpers ── */
function fg(label, inputHtml) {
  return '<div class="adm-fg"><label>' + label + '</label>' + inputHtml + '</div>';
}
function inp(id, val, placeholder) {
  val = (val || '').replace(/"/g, '&quot;');
  return '<input type="text" id="' + id + '" value="' + val + '" placeholder="' + (placeholder||'') + '">';
}
function txa(id, val, rows) {
  return '<textarea id="' + id + '" rows="' + (rows||3) + '">' + (val||'') + '</textarea>';
}
function card(content) {
  return '<div class="adm-card">' + content + '</div>';
}
function cardTitle(title, extra) {
  return '<div class="adm-card-title">' + title + (extra ? '<div class="adm-card-actions">' + extra + '</div>' : '') + '</div>';
}
function iconPicker(id, current) {
  var icons = ['ti-cpu','ti-network','ti-code','ti-device-desktop','ti-tool','ti-camera',
    'ti-database','ti-school','ti-shield-check','ti-headset','ti-bulb','ti-certificate',
    'ti-adjustments','ti-building','ti-users','ti-phone','ti-mail','ti-map-pin',
    'ti-brand-windows','ti-server','ti-device-laptop','ti-brand-linkedin',
    'ti-brand-facebook','ti-brand-instagram','ti-clock','ti-star','ti-target','ti-eye','ti-handshake'];
  return '<div class="adm-fg"><label>Ícone</label><div class="icon-picker" id="' + id + '-picker">' +
    icons.map(function(ic) {
      return '<button type="button" class="icon-opt' + (ic === current ? ' selected' : '') +
        '" onclick="selectIcon(\'' + id + '\',\'' + ic + '\')" title="' + ic + '"><i class="ti ' + ic + '"></i></button>';
    }).join('') + '</div>' +
    '<input type="hidden" id="' + id + '" value="' + (current||'') + '"></div>';
}
window.selectIcon = function(id, ic) {
  document.getElementById(id).value = ic;
  document.querySelectorAll('#' + id + '-picker .icon-opt').forEach(function(b) { b.classList.remove('selected'); });
  document.querySelector('#' + id + '-picker [title="' + ic + '"]').classList.add('selected');
};

/* ── GERAL ── */
function renderAdmGeral() {
  var g = SITE.geral;
  document.getElementById('adm-content').innerHTML =
    card(cardTitle('Logótipo do Site') +
      imageUpload('adm-logo', g.logoImg, 'Recomendado: PNG com fundo transparente, máx. 200KB')
    ) +
    /* Aparência do Menu: grava em SITE.geral.menuBgColor/menuBgImage/menuBgVideo
       (ver data.js). Aplicado ao cabeçalho em renderHeader(), js/layout.js. */
    card(cardTitle('Aparência do Menu') +
      '<div class="adm-alert">A imagem ou o vídeo de fundo têm prioridade sobre a cor. Para usar só a cor, remove a imagem/vídeo.</div>' +
      fg('Cor de Fundo do Menu', '<input type="color" id="adm-menu-color" value="' + (g.menuBgColor || '#0A1628') + '">') +
      imageUpload('adm-menu-image', g.menuBgImage, 'Imagem de fundo do menu — máx. 1MB') +
      videoUpload('adm-menu-video', g.menuBgVideo, 'Vídeo de fundo do menu — máx. 3MB, recomenda-se vídeo curto e sem som')
    ) +
    card(cardTitle('Identidade do Site') +
      fg('Nome do Site', inp('adm-site-name', g.siteName)) +
      fg('Tagline / Slogan', inp('adm-tagline', g.tagline)) +
      fg('Descrição Rodapé', txa('adm-footer-desc', g.footerDesc)) +
      fg('Texto CTA (Chamada para Ação)', inp('adm-cta-text', g.ctaText)) +
      fg('Copyright', inp('adm-copyright', g.copyright))
    ) +
    card(cardTitle('Credenciais de Administração') +
      '<div class="adm-alert">As credenciais permitem acesso a este painel. Guarde-as em segurança.</div>' +
      fg('Utilizador Admin', inp('adm-admin-user', g.adminUser)) +
      fg('Senha Admin', '<input type="password" id="adm-admin-pass" value="' + g.adminPass + '">')
    ) +
    '<button class="btn btn-primary" onclick="applyGeral()"><i class="ti ti-check"></i> Aplicar</button>';
}
window.applyGeral = function() {
  SITE.geral.siteName   = v('adm-site-name');
  SITE.geral.tagline    = v('adm-tagline');
  SITE.geral.footerDesc = v('adm-footer-desc');
  SITE.geral.ctaText    = v('adm-cta-text');
  SITE.geral.copyright  = v('adm-copyright');
  SITE.geral.adminUser  = v('adm-admin-user');
  SITE.geral.adminPass  = v('adm-admin-pass') || SITE.geral.adminPass;
  SITE.geral.logoImg    = v('adm-logo');
  SITE.geral.menuBgColor = v('adm-menu-color');
  SITE.geral.menuBgImage = v('adm-menu-image');
  SITE.geral.menuBgVideo = v('adm-menu-video');
  saveAll();
};

/* ── UPLOAD DE IMAGEM (genérico, reutilizável em qualquer secção) ── */
function imageUpload(id, currentImg, hint) {
  var preview = currentImg
    ? '<div class="img-preview-wrap" id="' + id + '-wrap">' +
        '<img src="' + currentImg + '" class="img-preview" id="' + id + '-preview">' +
        '<button type="button" class="img-remove-btn" onclick="removeImage(\'' + id + '\')" title="Remover"><i class="ti ti-x"></i></button>' +
      '</div>'
    : '<div class="img-preview-wrap" id="' + id + '-wrap" style="display:none">' +
        '<img src="" class="img-preview" id="' + id + '-preview">' +
        '<button type="button" class="img-remove-btn" onclick="removeImage(\'' + id + '\')" title="Remover"><i class="ti ti-x"></i></button>' +
      '</div>';
  return '<div class="adm-fg">' +
    '<label class="img-upload-wrap" for="' + id + '-file" id="' + id + '-zone" style="' + (currentImg ? 'display:none' : '') + '">' +
    '<i class="ti ti-cloud-upload"></i>' +
    '<p>Clique para escolher uma imagem</p>' +
    '<small>' + (hint || 'JPG, PNG ou WEBP — máx. 1MB') + '</small>' +
    '</label>' +
    '<input type="file" id="' + id + '-file" accept="image/*" style="display:none" onchange="handleImageUpload(this,\'' + id + '\')">' +
    '<input type="hidden" id="' + id + '" value="' + (currentImg || '') + '">' +
    preview +
    '</div>';
}
window.handleImageUpload = function(input, id) {
  var file = input.files && input.files[0];
  if (!file) return;
  if (file.size > 1024 * 1024 * 2) {
    showToast('⚠ Imagem demasiado grande. Máximo 2MB.');
    return;
  }
  var reader = new FileReader();
  reader.onload = function(e) {
    var dataUrl = e.target.result;
    document.getElementById(id).value = dataUrl;
    var preview = document.getElementById(id + '-preview');
    var wrap = document.getElementById(id + '-wrap');
    var zone = document.getElementById(id + '-zone');
    if (preview) preview.src = dataUrl;
    if (wrap) wrap.style.display = 'inline-block';
    if (zone) zone.style.display = 'none';
  };
  reader.readAsDataURL(file);
};
window.removeImage = function(id) {
  document.getElementById(id).value = '';
  var wrap = document.getElementById(id + '-wrap');
  var zone = document.getElementById(id + '-zone');
  if (wrap) wrap.style.display = 'none';
  if (zone) zone.style.display = 'block';
};

/* ── UPLOAD DE VÍDEO (genérico, mesmo princípio do imageUpload) ──
   Mesma técnica de base64 + localStorage, mas o limite de tamanho é
   mais apertado (3MB) porque vídeo ocupa muito mais espaço do que
   imagem dentro do limite total do browser (~5-10MB). */
function videoUpload(id, currentVideo, hint) {
  var preview = currentVideo
    ? '<div class="img-preview-wrap" id="' + id + '-wrap">' +
        '<video src="' + currentVideo + '" class="img-preview" id="' + id + '-preview" muted></video>' +
        '<button type="button" class="img-remove-btn" onclick="removeImage(\'' + id + '\')" title="Remover"><i class="ti ti-x"></i></button>' +
      '</div>'
    : '<div class="img-preview-wrap" id="' + id + '-wrap" style="display:none">' +
        '<video src="" class="img-preview" id="' + id + '-preview" muted></video>' +
        '<button type="button" class="img-remove-btn" onclick="removeImage(\'' + id + '\')" title="Remover"><i class="ti ti-x"></i></button>' +
      '</div>';
  return '<div class="adm-fg">' +
    '<label class="img-upload-wrap" for="' + id + '-file" id="' + id + '-zone" style="' + (currentVideo ? 'display:none' : '') + '">' +
    '<i class="ti ti-cloud-upload"></i>' +
    '<p>Clique para escolher um vídeo</p>' +
    '<small>' + (hint || 'MP4 ou WEBM — máx. 3MB') + '</small>' +
    '</label>' +
    '<input type="file" id="' + id + '-file" accept="video/*" style="display:none" onchange="handleVideoUpload(this,\'' + id + '\')">' +
    '<input type="hidden" id="' + id + '" value="' + (currentVideo || '') + '">' +
    preview +
    '</div>';
}
window.handleVideoUpload = function(input, id) {
  var file = input.files && input.files[0];
  if (!file) return;
  if (file.size > 1024 * 1024 * 3) {
    showToast('⚠ Vídeo demasiado grande. Máximo 3MB.');
    return;
  }
  var reader = new FileReader();
  reader.onload = function(e) {
    var dataUrl = e.target.result;
    document.getElementById(id).value = dataUrl;
    var preview = document.getElementById(id + '-preview');
    var wrap = document.getElementById(id + '-wrap');
    var zone = document.getElementById(id + '-zone');
    if (preview) preview.src = dataUrl;
    if (wrap) wrap.style.display = 'inline-block';
    if (zone) zone.style.display = 'none';
  };
  reader.readAsDataURL(file);
};

/* ── GALERIA DE IMAGENS (upload de várias imagens de uma vez, sem zip) ──
   Usada no slideshow de fundo do banner principal (SITE.heroBgImages).
   galleryData guarda em memória o array de imagens (base64) de cada
   galeria enquanto o Admin está aberto; applyHero() lê daqui na hora
   de gravar. O <input type="file" multiple> permite seleccionar
   várias imagens de uma só vez no explorador de ficheiros do sistema. */
var galleryData = {};
function imageGalleryUpload(id, currentArr, hint) {
  galleryData[id] = (currentArr || []).slice();
  return '<div class="adm-fg">' +
    '<label class="img-upload-wrap" for="' + id + '-file">' +
    '<i class="ti ti-cloud-upload"></i>' +
    '<p>Clique e escolhe uma ou várias imagens de uma vez</p>' +
    '<small>' + (hint || 'JPG, PNG ou WEBP — máx. 1MB cada') + '</small>' +
    '</label>' +
    '<input type="file" id="' + id + '-file" accept="image/*" multiple style="display:none" onchange="handleGalleryUpload(this,\'' + id + '\')">' +
    '<div class="gallery-grid" id="' + id + '-grid">' + renderGalleryThumbs(id) + '</div>' +
    '</div>';
}
function renderGalleryThumbs(id) {
  return (galleryData[id] || []).map(function(src, i) {
    return '<div class="gallery-thumb-wrap">' +
      '<img src="' + src + '" class="gallery-thumb">' +
      '<button type="button" class="img-remove-btn" onclick="removeGalleryImg(\'' + id + '\',' + i + ')" title="Remover"><i class="ti ti-x"></i></button>' +
      '</div>';
  }).join('');
}
window.handleGalleryUpload = function(input, id) {
  var files = input.files ? Array.prototype.slice.call(input.files) : [];
  if (!files.length) return;
  files.forEach(function(file) {
    if (file.size > 1024 * 1024) {
      showToast('⚠ "' + file.name + '" ignorada — máximo 1MB por imagem.');
      return;
    }
    var reader = new FileReader();
    reader.onload = function(e) {
      galleryData[id].push(e.target.result);
      var grid = document.getElementById(id + '-grid');
      if (grid) grid.innerHTML = renderGalleryThumbs(id);
    };
    reader.readAsDataURL(file);
  });
  input.value = '';
};
window.removeGalleryImg = function(id, i) {
  galleryData[id].splice(i, 1);
  var grid = document.getElementById(id + '-grid');
  if (grid) grid.innerHTML = renderGalleryThumbs(id);
};

/* ── HERO ── */
function renderAdmHero() {
  var logoNote = SITE.geral.logoImg
    ? '<div class="adm-alert">✅ O logótipo definido em "Configurações Gerais" já aparece automaticamente em todos os banners abaixo, no canto superior. Não é preciso configurar nada aqui.</div>'
    : '<div class="adm-alert">⚠ Ainda não definiste um logótipo. Vai a "Configurações Gerais" → "Logótipo do Site" para o adicionar — ele aparecerá automaticamente em todos os banners abaixo.</div>';
  var html = logoNote +
    card(cardTitle('Imagens de Fundo do Banner (Slideshow)') +
      '<div class="adm-alert">Estas imagens rodam automaticamente por trás do banner. Se não adicionares nenhuma aqui, o slideshow usa as imagens dos Serviços que tiverem foto.</div>' +
      imageGalleryUpload('hero-bg-gallery', SITE.heroBgImages, 'Seleciona várias imagens de uma vez — máx. 1MB cada')
    ) +
    SITE.hero.map(function(s, i) {
    return card(
      cardTitle('Banner ' + (i+1),
        '<button class="adm-btn-danger" onclick="deleteHero(' + i + ')"><i class="ti ti-trash"></i></button>') +
      fg('Título Principal', inp('hero-title-' + i, s.title)) +
      fg('Subtítulo', txa('hero-sub-' + i, s.subtitle, 2)) +
      fg('Botão 1', inp('hero-btn1-' + i, s.btn)) +
      fg('Botão 2', inp('hero-btn2-' + i, s.btn2)) +
      fg('Cor de Fundo', '<input type="color" id="hero-color-' + i + '" value="' + s.color + '">')
    );
  }).join('');
  html += '<button class="btn btn-outline" onclick="addHero()"><i class="ti ti-plus"></i> Adicionar Banner</button>';
  html += '<br><br><button class="btn btn-primary" onclick="applyHero()"><i class="ti ti-check"></i> Aplicar</button>';
  document.getElementById('adm-content').innerHTML = html;
}
window.applyHero = function() {
  SITE.hero.forEach(function(s, i) {
    s.title = v('hero-title-' + i);
    s.subtitle = v('hero-sub-' + i);
    s.btn = v('hero-btn1-' + i);
    s.btn2 = v('hero-btn2-' + i);
    s.color = v('hero-color-' + i);
  });
  SITE.heroBgImages = (galleryData['hero-bg-gallery'] || []).slice();
  saveAll(); renderAdmHero();
};
window.addHero = function() {
  SITE.hero.push({ title: 'Novo Banner', subtitle: 'Subtítulo do banner.', btn: 'Saber Mais', btn2: 'Contactar', color: '#0A1628' });
  renderAdmHero();
};
window.deleteHero = function(i) {
  if (SITE.hero.length <= 1) { showToast('Deve ter pelo menos 1 banner.'); return; }
  if (confirm('Eliminar este banner?')) { SITE.hero.splice(i, 1); renderAdmHero(); }
};

/* ── SERVICES ── */
function renderAdmServices() {
  var html = SITE.services.map(function(s, i) {
    return card(
      cardTitle('Serviço ' + (i+1),
        '<button class="adm-btn-danger" onclick="deleteSvc(' + i + ')"><i class="ti ti-trash"></i></button>') +
      imageUpload('svc-img-' + i, s.img, 'Imagem do serviço — aparece na página de detalhe') +
      iconPicker('svc-icon-' + i, s.icon) +
      fg('Título', inp('svc-title-' + i, s.title)) +
      fg('Resumo (card da home)', txa('svc-short-' + i, s.short, 2)) +
      fg('Descrição Completa (página do serviço)', txa('svc-body-' + i, s.body, 4))
    );
  }).join('');
  html += '<button class="btn btn-outline" onclick="addSvc()"><i class="ti ti-plus"></i> Adicionar Serviço</button>';
  html += '<br><br><button class="btn btn-primary" onclick="applySvc()"><i class="ti ti-check"></i> Aplicar</button>';
  document.getElementById('adm-content').innerHTML = html;
}
window.applySvc = function() {
  SITE.services.forEach(function(s, i) {
    s.icon  = v('svc-icon-' + i);
    s.title = v('svc-title-' + i);
    s.short = v('svc-short-' + i);
    s.body  = v('svc-body-' + i);
    s.img   = v('svc-img-' + i);
  });
  saveAll(); renderAdmServices();
};
window.addSvc = function() {
  SITE.services.push({ id: 'svc-' + Date.now(), icon: 'ti-tool', title: 'Novo Serviço', short: 'Breve descrição.', body: 'Descrição completa do serviço.', img: '' });
  renderAdmServices();
};
window.deleteSvc = function(i) {
  if (confirm('Eliminar este serviço?')) { SITE.services.splice(i, 1); renderAdmServices(); }
};

/* ── WHY ── */
function renderAdmWhy() {
  var html = SITE.why.map(function(w, i) {
    return card(
      cardTitle('Diferencial ' + (i+1),
        '<button class="adm-btn-danger" onclick="deleteWhy(' + i + ')"><i class="ti ti-trash"></i></button>') +
      iconPicker('why-icon-' + i, w.icon) +
      fg('Título', inp('why-title-' + i, w.title)) +
      fg('Descrição', txa('why-desc-' + i, w.desc, 2))
    );
  }).join('');
  html += '<button class="btn btn-outline" onclick="addWhy()"><i class="ti ti-plus"></i> Adicionar</button>';
  html += '<br><br><button class="btn btn-primary" onclick="applyWhy()"><i class="ti ti-check"></i> Aplicar</button>';
  document.getElementById('adm-content').innerHTML = html;
}
window.applyWhy = function() {
  SITE.why.forEach(function(w, i) {
    w.icon  = v('why-icon-' + i);
    w.title = v('why-title-' + i);
    w.desc  = v('why-desc-' + i);
  });
  saveAll(); renderAdmWhy();
};
window.addWhy = function() {
  SITE.why.push({ icon: 'ti-star', title: 'Novo Diferencial', desc: 'Descrição.' });
  renderAdmWhy();
};
window.deleteWhy = function(i) {
  if (confirm('Eliminar?')) { SITE.why.splice(i, 1); renderAdmWhy(); }
};

/* ── ABOUT ── */
function renderAdmAbout() {
  var a = SITE.about;
  var valuesHtml = a.values.map(function(v, i) {
    return '<div class="adm-list-item">' +
      '<input type="text" id="val-' + i + '" value="' + (v||'').replace(/"/g,'&quot;') + '">' +
      '<button class="adm-btn-danger sm" onclick="deleteValue(' + i + ')"><i class="ti ti-x"></i></button></div>';
  }).join('');
  document.getElementById('adm-content').innerHTML =
    card(cardTitle('Página Sobre Nós') +
      fg('Título da Página', inp('about-title-adm', a.title)) +
      fg('Quem Somos', txa('about-who-adm', a.who, 4)) +
      fg('Missão', txa('about-mission-adm', a.mission, 3)) +
      fg('Visão', txa('about-vision-adm', a.vision, 3))
    ) +
    card(cardTitle('Valores') +
      '<div id="values-list">' + valuesHtml + '</div>' +
      '<button class="btn btn-outline" style="margin-top:8px" onclick="addValue()"><i class="ti ti-plus"></i> Adicionar Valor</button>'
    ) +
    '<button class="btn btn-primary" onclick="applyAbout()"><i class="ti ti-check"></i> Aplicar</button>';
}
window.applyAbout = function() {
  SITE.about.title   = v('about-title-adm');
  SITE.about.who     = v('about-who-adm');
  SITE.about.mission = v('about-mission-adm');
  SITE.about.vision  = v('about-vision-adm');
  SITE.about.values  = Array.from(document.querySelectorAll('[id^="val-"]')).map(function(el) { return el.value; }).filter(Boolean);
  saveAll(); renderAdmAbout();
};
window.addValue = function() {
  SITE.about.values.push('Novo Valor');
  renderAdmAbout();
};
window.deleteValue = function(i) {
  SITE.about.values.splice(i, 1); renderAdmAbout();
};

/* ── TEAM ── */
function renderAdmTeam() {
  var html = SITE.team.map(function(m, i) {
    return card(
      cardTitle('Membro ' + (i+1),
        '<button class="adm-btn-danger" onclick="deleteTeam(' + i + ')"><i class="ti ti-trash"></i></button>') +
      imageUpload('team-img-' + i, m.img, 'Foto do membro — se vazio, mostra as iniciais') +
      fg('Nome', inp('team-name-' + i, m.name)) +
      fg('Cargo / Função', inp('team-role-' + i, m.role)) +
      fg('Iniciais (avatar)', inp('team-init-' + i, m.initials, 'ex: JS')) +
      fg('Cor do Avatar', '<input type="color" id="team-color-' + i + '" value="' + m.color + '">')
    );
  }).join('');
  html += '<button class="btn btn-outline" onclick="addTeam()"><i class="ti ti-plus"></i> Adicionar Membro</button>';
  html += '<br><br><button class="btn btn-primary" onclick="applyTeam()"><i class="ti ti-check"></i> Aplicar</button>';
  document.getElementById('adm-content').innerHTML = html;
}
window.applyTeam = function() {
  SITE.team.forEach(function(m, i) {
    m.name     = v('team-name-' + i);
    m.role     = v('team-role-' + i);
    m.initials = v('team-init-' + i);
    m.color    = v('team-color-' + i);
    m.img      = v('team-img-' + i);
  });
  saveAll(); renderAdmTeam();
};
window.addTeam = function() {
  SITE.team.push({ name: 'Novo Membro', role: 'Cargo', initials: 'NM', color: '#2563EB', img: '' });
  renderAdmTeam();
};
window.deleteTeam = function(i) {
  if (confirm('Remover membro?')) { SITE.team.splice(i, 1); renderAdmTeam(); }
};

/* ── NEWS ── */
function renderAdmNews() {
  var html = SITE.news.map(function(n, i) {
    return card(
      cardTitle('Notícia ' + (i+1),
        '<button class="adm-btn-danger" onclick="deleteNews(' + i + ')"><i class="ti ti-trash"></i></button>') +
      imageUpload('news-img-' + i, n.img, 'Imagem de capa da notícia') +
      fg('Título', inp('news-title-' + i, n.title)) +
      '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">' +
      fg('Categoria', inp('news-cat-' + i, n.category, 'ex: Segurança')) +
      fg('Data', inp('news-date-' + i, n.date, 'dd/mm/aaaa')) +
      '</div>' +
      fg('Resumo (listagem)', txa('news-sum-' + i, n.summary, 2)) +
      fg('Texto Completo (artigo)', txa('news-body-' + i, n.body, 5))
    );
  }).join('');
  html += '<button class="btn btn-outline" onclick="addNews()"><i class="ti ti-plus"></i> Adicionar Notícia</button>';
  html += '<br><br><button class="btn btn-primary" onclick="applyNews()"><i class="ti ti-check"></i> Aplicar</button>';
  document.getElementById('adm-content').innerHTML = html;
}
window.applyNews = function() {
  SITE.news.forEach(function(n, i) {
    n.title    = v('news-title-' + i);
    n.category = v('news-cat-' + i);
    n.date     = v('news-date-' + i);
    n.summary  = v('news-sum-' + i);
    n.body     = v('news-body-' + i);
    n.img      = v('news-img-' + i);
  });
  saveAll(); renderAdmNews();
};
window.addNews = function() {
  var newId = Math.max.apply(null, SITE.news.map(function(n){return n.id;})) + 1;
  SITE.news.unshift({ id: newId, title: 'Nova Notícia', category: 'Geral', date: new Date().toLocaleDateString('pt-PT'), summary: 'Resumo da notícia.', body: 'Conteúdo completo da notícia.', img: '' });
  renderAdmNews();
};
window.deleteNews = function(i) {
  if (confirm('Eliminar esta notícia?')) { SITE.news.splice(i, 1); renderAdmNews(); }
};

/* ── PARTNERS ── */
function renderAdmPartners() {
  var p = SITE.partners;
  var listHtml = p.list.map(function(pt, i) {
    return card(
      cardTitle('Parceiro ' + (i+1),
        '<button class="adm-btn-danger" onclick="deletePartner(' + i + ')"><i class="ti ti-trash"></i></button>') +
      imageUpload('pt-img-' + i, pt.img, 'Logótipo do parceiro — se vazio, mostra o ícone') +
      iconPicker('pt-icon-' + i, pt.icon) +
      fg('Nome', inp('pt-name-' + i, pt.name)) +
      fg('Descrição', inp('pt-desc-' + i, pt.desc)) +
      fg('URL (link)', inp('pt-url-' + i, pt.url, 'https://'))
    );
  }).join('');
  document.getElementById('adm-content').innerHTML =
    card(cardTitle('Configurações da Página') +
      fg('Título', inp('part-title', p.title)) +
      fg('Subtítulo', inp('part-sub', p.subtitle)) +
      fg('Introdução', txa('part-intro', p.intro, 3))
    ) +
    listHtml +
    '<button class="btn btn-outline" onclick="addPartner()"><i class="ti ti-plus"></i> Adicionar Parceiro</button>' +
    '<br><br><button class="btn btn-primary" onclick="applyPartners()"><i class="ti ti-check"></i> Aplicar</button>';
}
window.applyPartners = function() {
  SITE.partners.title    = v('part-title');
  SITE.partners.subtitle = v('part-sub');
  SITE.partners.intro    = v('part-intro');
  SITE.partners.list.forEach(function(pt, i) {
    pt.icon = v('pt-icon-' + i);
    pt.name = v('pt-name-' + i);
    pt.desc = v('pt-desc-' + i);
    pt.url  = v('pt-url-' + i);
    pt.img  = v('pt-img-' + i);
  });
  saveAll(); renderAdmPartners();
};
window.addPartner = function() {
  SITE.partners.list.push({ name: 'Novo Parceiro', icon: 'ti-building', desc: 'Descrição da parceria.', url: '#', img: '' });
  renderAdmPartners();
};
window.deletePartner = function(i) {
  if (confirm('Remover parceiro?')) { SITE.partners.list.splice(i, 1); renderAdmPartners(); }
};

/* ── CONTACT ── */
function renderAdmContact() {
  var c = SITE.contact;
  var itemsHtml = c.items.map(function(it, i) {
    return card(
      cardTitle('Contacto ' + (i+1),
        '<button class="adm-btn-danger" onclick="deleteContact(' + i + ')"><i class="ti ti-trash"></i></button>') +
      iconPicker('ct-icon-' + i, it.icon) +
      fg('Label', inp('ct-lbl-' + i, it.label, 'ex: Telefone')) +
      fg('Valor', inp('ct-val-' + i, it.value, 'ex: +238 000 00 00'))
    );
  }).join('');
  var socialHtml = c.social.map(function(s, i) {
    return card(
      cardTitle('Rede Social ' + (i+1),
        '<button class="adm-btn-danger" onclick="deleteSocial(' + i + ')"><i class="ti ti-trash"></i></button>') +
      iconPicker('sc-icon-' + i, s.icon) +
      fg('Label', inp('sc-lbl-' + i, s.label)) +
      fg('URL', inp('sc-url-' + i, s.url, 'https://'))
    );
  }).join('');
  document.getElementById('adm-content').innerHTML =
    card(cardTitle('Textos da Página') +
      fg('Título', inp('ct-page-title', c.title)) +
      fg('Subtítulo', inp('ct-page-sub', c.subtitle))
    ) +
    card(cardTitle('📧 Para Onde Vai o Formulário de Contacto') +
      '<div class="adm-alert">' +
        'O formulário "Fale Connosco" envia as mensagens para o email abaixo. ' +
        'Para envio automático real, é preciso configurar um endpoint gratuito em ' +
        '<a href="https://formspree.io" target="_blank" style="color:#0096C7;font-weight:600">formspree.io</a> ' +
        '(2 min, sem cartão de crédito) — ver instruções no README.md. ' +
        'Sem endpoint, o formulário abre o programa de email do visitante como alternativa.' +
      '</div>' +
      fg('Email de Destino', inp('ct-form-email', c.formEmail, 'ex: contacto@alltech.cv')) +
      fg('Endpoint Formspree (opcional)', inp('ct-form-endpoint', c.formEndpoint, 'https://formspree.io/f/xxxxxxx'))
    ) +
    '<h3 style="margin:16px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.8px;color:#64748b">Informações de Contacto</h3>' +
    itemsHtml +
    '<button class="btn btn-outline" onclick="addContactItem()"><i class="ti ti-plus"></i> Adicionar</button>' +
    '<h3 style="margin:24px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.8px;color:#64748b">Redes Sociais</h3>' +
    socialHtml +
    '<button class="btn btn-outline" onclick="addSocial()"><i class="ti ti-plus"></i> Adicionar Rede Social</button>' +
    '<br><br><button class="btn btn-primary" onclick="applyContact()"><i class="ti ti-check"></i> Aplicar</button>';
}
window.applyContact = function() {
  SITE.contact.title        = v('ct-page-title');
  SITE.contact.subtitle     = v('ct-page-sub');
  SITE.contact.formEmail    = v('ct-form-email');
  SITE.contact.formEndpoint = v('ct-form-endpoint');
  SITE.contact.items.forEach(function(it, i) {
    it.icon  = v('ct-icon-' + i);
    it.label = v('ct-lbl-' + i);
    it.value = v('ct-val-' + i);
  });
  SITE.contact.social.forEach(function(s, i) {
    s.icon  = v('sc-icon-' + i);
    s.label = v('sc-lbl-' + i);
    s.url   = v('sc-url-' + i);
  });
  saveAll(); renderAdmContact();
};
window.addContactItem = function() {
  SITE.contact.items.push({ icon: 'ti-phone', label: 'Novo', value: '' });
  renderAdmContact();
};
window.deleteContact = function(i) {
  SITE.contact.items.splice(i, 1); renderAdmContact();
};
window.addSocial = function() {
  SITE.contact.social.push({ icon: 'ti-brand-linkedin', label: 'Nova Rede', url: '#' });
  renderAdmContact();
};
window.deleteSocial = function(i) {
  SITE.contact.social.splice(i, 1); renderAdmContact();
};

/* ── Utils ── */
function v(id) { var el = document.getElementById(id); return el ? el.value : ''; }
function showToast(msg) {
  var t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  setTimeout(function() { t.classList.remove('show'); }, 3000);
}
