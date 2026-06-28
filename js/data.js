/**
 * ════════════════════════════════════════════════════════════
 * data.js — FONTE ÚNICA DE TODO O CONTEÚDO DO SITE ALLTECH
 * ════════════════════════════════════════════════════════════
 *
 * COMO FUNCIONA:
 *   1. Este ficheiro define ALLTECH_DEFAULT — os textos/imagens
 *      de fábrica, usados na primeira vez que o site é aberto.
 *   2. loadData() verifica se já existe conteúdo editado guardado
 *      no localStorage do browser (chave 'alltech_data').
 *      - Se existir, usa-o (mesclado com o default, para o caso
 *        de teres adicionado novos campos entretanto).
 *      - Se não existir, usa o ALLTECH_DEFAULT tal e qual.
 *   3. O resultado fica disponível na variável global SITE,
 *      que TODAS as páginas (index.html, pages/*.html, admin.html)
 *      usam para desenhar o conteúdo.
 *
 * COMUNICAÇÃO ENTRE PÁGINAS:
 *   Não há comunicação directa entre páginas (não é uma app de
 *   página única). Cada ficheiro .html é uma página independente
 *   que, ao carregar, executa este script PRIMEIRO (antes de
 *   layout.js e do script da própria página) e lê o localStorage
 *   do zero. É assim que o conteúdo fica igual em todas as páginas
 *   sem precisar de um servidor/base de dados.
 *
 * ORDEM DE CARREGAMENTO OBRIGATÓRIA em cada página:
 *   <script src="js/data.js"></script>     ← 1º: cria SITE
 *   <script src="js/layout.js"></script>   ← 2º: usa SITE p/ header/footer
 *   <script> ... código da própria página</script>  ← 3º: usa SITE
 *
 * PERSISTÊNCIA (porque as alterações do admin não desaparecem):
 *   saveData(SITE) grava o objecto SITE inteiro no localStorage.
 *   Da próxima vez que QUALQUER página for aberta (incluindo após
 *   fechar o browser), loadData() vai encontrar esses dados e usá-los.
 *   ⚠ localStorage é por BROWSER e por DOMÍNIO — outro browser,
 *      outro computador, ou "janela anónima" não vê as alterações.
 * ════════════════════════════════════════════════════════════
 */
var ALLTECH_DEFAULT = {
  geral: {
    siteName:   'ALLTECH',
    tagline:    'Soluções Tecnológicas',
    logoImg:    'assets/logo/logo-alltech.png',
    footerDesc: 'Parceiro estratégico em TI, oferecendo serviços e suporte que impulsionam a eficiência e a segurança da sua empresa.',
    ctaText:    'Fale Connosco e Transforme a Sua Infraestrutura de TI!',
    copyright:  '© 2026 ALLTECH. Desenvolvido por ALLTECH-Já.',
    adminUser:  'admin',
    adminPass:  'alltech2026',
    /* ── Aparência do menu (cabeçalho) ──
       Configurável no Admin → Configurações Gerais → "Aparência do Menu".
       menuBgImage/menuBgVideo têm prioridade sobre menuBgColor quando
       definidos (ver renderHeader em layout.js). */
    menuBgColor: '',
    menuBgImage: '',
    menuBgVideo: ''
  },
  hero: [
    { title:'Redes de Comunicação Robustas',   subtitle:'Conectividade sem Interrupções para o Seu Negócio.',                  btn:'Ver Serviços',  btn2:'Pedir Orçamento', color:'#0A1628' },
    { title:'Segurança Digital Avançada',       subtitle:'Proteja os Seus Dados com as Nossas Soluções de Backup e CCTV.',     btn:'Saber Mais',    btn2:'Contactar',      color:'#0D1F3C' },
    { title:'Otimize a Sua Infraestrutura',     subtitle:'Consultoria e Manutenção Informática Especializada.',                btn:'Consultoria',   btn2:'Falar Connosco', color:'#08213A' }
  ],
  /* ── Imagens de fundo do slideshow do banner (Admin → Banners/Slider → "Imagens de Fundo") ──
     Upload múltiplo (várias imagens de uma vez, sem precisar de zip).
     Se vazio, index.html usa as imagens dos Serviços como alternativa
     (ver renderHeroBg em index.html). */
  heroBgImages: [],
  services: [
    { id:'redes', img:'',        icon:'ti-network',        title:'Instalação e Configuração de Rede',        short:'Redes cabeadas e sem fio, estáveis e seguras.',               body:'Projetamos, implementamos e configuramos redes de comunicação cabeadas e sem fio, garantindo estabilidade, segurança e velocidade para o fluxo de informações da sua empresa. Soluções personalizadas para pequenas, médias e grandes empresas.' },
    { id:'consultoria', img:'',  icon:'ti-code',            title:'Programação, Manutenção e Consultoria',    short:'Desenvolvimento, auditoria e estratégia em TI.',             body:'Oferecemos serviços de programação sob medida, manutenção de sistemas, auditorias de segurança e consultoria estratégica para otimizar os seus processos, identificar vulnerabilidades e planear o futuro tecnológico da sua empresa.' },
    { id:'equipamentos', img:'', icon:'ti-device-desktop',  title:'Venda de Equipamentos Informáticos',       short:'As melhores marcas, ao melhor preço.',                       body:'Uma seleção cuidadosa dos melhores equipamentos informáticos do mercado, incluindo computadores, notebooks, servidores, periféricos e componentes. Trabalhamos com as marcas mais confiáveis para garantir durabilidade e performance.' },
    { id:'manutencao', img:'',   icon:'ti-tool',            title:'Manutenção Preventiva e Corretiva',        short:'Minimize o tempo de inatividade dos seus equipamentos.',     body:'Planos de manutenção que previnem falhas e corrigem problemas rapidamente, minimizando o tempo de inatividade e prolongando a vida útil dos seus equipamentos. Atendimento ágil e especializado para manter a sua operação sempre ativa.' },
    { id:'cctv', img:'',         icon:'ti-camera',          title:'Instalação de CCTV',                       short:'Sistemas de vigilância profissionais com acesso remoto.',    body:'Proteja o seu patrimônio e monitorize as suas instalações com os nossos sistemas de Circuito Fechado de Televisão (CCTV). Projetamos e instalamos soluções de vigilância personalizadas, com tecnologia de ponta e acesso remoto.' },
    { id:'backup', img:'',       icon:'ti-database',        title:'Backup e Recuperação de Dados',            short:'Proteja as suas informações críticas.',                      body:'Não perca informações críticas! Implementamos estratégias robustas de backup local e em nuvem, e oferecemos serviços de recuperação de dados em caso de falhas ou desastres. A sua segurança da informação é a nossa prioridade.' },
    { id:'formacao', img:'',     icon:'ti-school',          title:'Formação e Sensibilização',                short:'Capacite a sua equipa nas melhores práticas de TI.',         body:'Programas de formação e sensibilização para a sua equipa sobre as melhores práticas de segurança da informação, uso eficiente de softwares e novas tecnologias.' }
  ],
  why: [
    { icon:'ti-certificate', title:'Experiência Comprovada',  desc:'Anos de experiência em TI com centenas de clientes satisfeitos.' },
    { icon:'ti-headset',     title:'Suporte Técnico 24/7',    desc:'Equipa disponível para resolver os seus problemas a qualquer hora.' },
    { icon:'ti-bulb',        title:'Inovação Constante',      desc:'Acompanhamos as últimas tendências tecnológicas para o seu benefício.' },
    { icon:'ti-adjustments', title:'Soluções Personalizadas', desc:'Cada empresa é única. As nossas soluções adaptam-se ao seu negócio.' }
  ],
  about: {
    title:   'ALLTECH: Inovação e Compromisso com a Excelência em TI',
    who:     'A ALLTECH é uma empresa de tecnologia da informação fundada com o propósito de transformar a infraestrutura digital das organizações. Ao longo dos anos, consolidámos a nossa presença no mercado, oferecendo soluções inovadoras e um atendimento de excelência que nos diferencia da concorrência.',
    mission: 'Prover soluções tecnológicas inovadoras e eficientes, garantindo a máxima performance e segurança para os negócios dos nossos clientes.',
    vision:  'Ser reconhecida como a principal parceira em tecnologia, impulsionando o sucesso e a transformação digital de empresas em diversos setores.',
    values:  ['Integridade','Inovação','Excelência','Compromisso com o Cliente','Trabalho em Equipa','Responsabilidade Social']
  },
  team: [
    { img:'', name:'Osvanildo Nascimento',   role:'CEO & Fundador',            initials:'ON', color:'#2563EB' },
    { img:'', name:'Quiara Nascimento', role:'Directora Técnica',          initials:'QN', color:'#0891B2' },
    { img:'', name:'Ailton Lopes',  role:'Engenheiro de Redes',        initials:'AL', color:'#059669' },
    { img:'', name:'Enzo Nascimento',    role:'Especialista em Segurança',  initials:'EN', color:'#7C3AED' }
  ],
  news: [
    { id:1, img:'', title:'ALLTECH lança novo serviço de cibersegurança para PMEs',          category:'Segurança', date:'12/06/2026', summary:'A ALLTECH apresenta um pacote completo de cibersegurança especialmente desenvolvido para pequenas e médias empresas.',           body:'A ALLTECH apresenta um pacote completo de cibersegurança especialmente desenvolvido para pequenas e médias empresas. O serviço inclui monitorização contínua, resposta a incidentes, formação de colaboradores e relatórios mensais de segurança.' },
    { id:2, img:'', title:'Novo parceiro tecnológico fortalece o portfólio da ALLTECH',       category:'Parcerias', date:'05/06/2026', summary:'A ALLTECH firma parceria estratégica com líder global em soluções de armazenamento em nuvem.',                                 body:'A ALLTECH anunciou uma nova parceria estratégica com um líder global em soluções de armazenamento em nuvem. Esta colaboração permitirá oferecer soluções de backup e recuperação de dados mais robustas e escaláveis, com preços competitivos.' },
    { id:3, img:'', title:'Workshop gratuito: Segurança Digital para Empresas',               category:'Eventos',   date:'28/05/2026', summary:'Inscreva-se no workshop gratuito da ALLTECH sobre segurança digital para empresas.',                                          body:'A ALLTECH organiza um workshop gratuito sobre segurança digital destinado a empresários e gestores. O evento abordará as principais ameaças cibernéticas, boas práticas de segurança, e como implementar uma política de segurança eficaz.' }
  ],
  partners: {
    title:    'Os Nossos Parceiros',
    subtitle: 'Juntos construindo o futuro da tecnologia',
    intro:    'Os nossos parceiros são empresas líderes mundiais em tecnologia. Através destas parcerias, conseguimos oferecer as melhores soluções do mercado com suporte técnico especializado.',
    list: [
      { img:'', name:'Microsoft', icon:'ti-brand-windows', desc:'Soluções Microsoft para empresas', url:'https://microsoft.com' },
      { img:'', name:'Cisco',     icon:'ti-network',        desc:'Redes e segurança Cisco',           url:'https://cisco.com' },
      { img:'', name:'HP',        icon:'ti-device-laptop',  desc:'Equipamentos HP certificados',     url:'https://hp.com' },
      { img:'', name:'Dell',      icon:'ti-server',         desc:'Servidores e workstations Dell',   url:'https://dell.com' },
      { img:'', name:'Fortinet',  icon:'ti-shield-check',   desc:'Segurança de rede Fortinet',       url:'https://fortinet.com' },
      { img:'', name:'Hikvision', icon:'ti-camera',         desc:'Sistemas CCTV Hikvision',          url:'https://hikvision.com' }
    ]
  },
  contact: {
    title:'Fale Connosco', subtitle:'A sua conexão com a ALLTECH',
    /* ── Email de destino do formulário de contacto ──
       Configurável no Admin → Contacto → "Email do Formulário"
       Usa o serviço gratuito Formspree (formspree.io) para
       enviar as submissões do formulário para este email,
       sem precisar de servidor próprio. Ver README.md. */
    formEmail: 'alltechcv7@gmail.com',
    formEndpoint: '',  /* preenchido automaticamente após configurar no Formspree */
    items: [
      { icon:'ti-phone',   label:'Telefone', value:'+238 911 62 02' },
      { icon:'ti-mail',    label:'Email',    value:'alltechcv7@gmail.com' },
      { icon:'ti-map-pin', label:'Endereço', value:'Praia, Santiago, Cabo Verde' },
      { icon:'ti-clock',   label:'Horário',  value:'Seg–Sex: 08h00 – 18h00' }
    ],
    social: [
      { icon:'ti-brand-linkedin',  label:'LinkedIn',  url:'#' },
      { icon:'ti-brand-facebook',  label:'Facebook',  url:'#' },
      { icon:'ti-brand-instagram', label:'Instagram', url:'#' }
    ]
  }
};

function loadData(){
  try{ var s=localStorage.getItem('alltech_data'); if(s) return deepMerge(ALLTECH_DEFAULT,JSON.parse(s)); }catch(e){}
  return JSON.parse(JSON.stringify(ALLTECH_DEFAULT));
}
function saveData(d){ try{ localStorage.setItem('alltech_data',JSON.stringify(d)); }catch(e){} }
function deepMerge(t,s){
  var o=JSON.parse(JSON.stringify(t));
  Object.keys(s||{}).forEach(function(k){
    if(Array.isArray(s[k])) o[k]=s[k];
    else if(s[k]&&typeof s[k]==='object') o[k]=deepMerge(t[k]||{},s[k]);
    else if(s[k]!==undefined) o[k]=s[k];
  });
  return o;
}
var SITE = loadData();
