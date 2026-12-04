/* Montezuma & Conde — interações */
(() => {
  'use strict';

  // Número que recebe os contatos qualificados (DDI + DDD + número, só dígitos).
  // Confirmar com o escritório qual linha atende no WhatsApp.
  const WHATSAPP = '556120996565';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const movel = () => innerWidth <= 820;
  const easeInOut = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  /* ---------- Entrada orquestrada ---------- */
  const imgHero = $('.hero__foto img');
  const pronto = () => requestAnimationFrame(() => document.body.classList.add('is-pronto'));
  Promise.race([
    Promise.all([document.fonts ? document.fonts.ready : 0, imgHero.decode ? imgHero.decode().catch(() => 0) : 0]),
    new Promise(r => setTimeout(r, 1400))
  ]).then(pronto);

  /* ---------- Cabeçalho ---------- */
  const topo = $('#topo');
  const menuBtn = $('.topo__menu');
  const menu = $('#menu-movel');
  const fecharMenu = () => { menu.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); document.body.classList.remove('trava'); };
  menuBtn.addEventListener('click', () => {
    const abrir = menu.hidden;
    menu.hidden = !abrir;
    menuBtn.setAttribute('aria-expanded', String(abrir));
    document.body.classList.toggle('trava', abrir);
  });
  $$('a, button', menu).forEach(el => el.addEventListener('click', fecharMenu));

  /* ---------- HERO: abertura do círculo ---------- */
  const hero = $('.hero');
  let geo = {};
  function medirHero() {
    const w = innerWidth, h = innerHeight;
    let cx, cy, R;
    if (movel()) {
      // o círculo ocupa o espaço livre acima do texto, sem invadi-lo
      const textoTopo = h - $('.hero__texto').offsetHeight - 34;
      R = Math.max(70, Math.min(w * .3, (textoTopo - 84 - 24) / 2));
      cx = w / 2; cy = 84 + R;
    } else {
      R = Math.min(h * .36, w * .22);
      cx = w * .71; cy = h * .52;
    }
    const maxD = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)) + 4;
    geo = { w, h, cx, cy, R, maxD };
    hero.style.setProperty('--cx', cx + 'px');
    hero.style.setProperty('--cy', cy + 'px');
    hero.style.setProperty('--R', R + 'px');
  }
  function heroScroll() {
    const total = hero.offsetHeight - geo.h;
    const p = reduz ? 0 : clamp((scrollY - hero.offsetTop) / (total || 1));
    const pa = easeInOut(clamp(p / .62));
    const r = geo.R + pa * (geo.maxD - geo.R);
    hero.style.setProperty('--p', p.toFixed(4));
    hero.style.setProperty('--r', r.toFixed(1) + 'px');
    // leva as torres do Congresso (~56% da foto) para o centro do círculo e solta durante a abertura
    const m = movel();
    hero.style.setProperty('--tx', m ? '0px' : ((1 - pa) * (geo.cx - geo.w * .56)).toFixed(1) + 'px');
    hero.style.setProperty('--ty', m ? ((1 - pa) * (geo.cy - geo.h * .55)).toFixed(1) + 'px' : '0px');
    $('.hero__mono').style.transform = `scale(${(r / geo.R).toFixed(4)})`;
  }

  /* ---------- COLUNATA das 27 UFs ---------- */
  const UFS = [
    ['AC', 'Acre'], ['AL', 'Alagoas'], ['AP', 'Amapá'], ['AM', 'Amazonas'], ['BA', 'Bahia'], ['CE', 'Ceará'],
    ['DF', 'Distrito Federal'], ['ES', 'Espírito Santo'], ['GO', 'Goiás'], ['MA', 'Maranhão'], ['MT', 'Mato Grosso'],
    ['MS', 'Mato Grosso do Sul'], ['MG', 'Minas Gerais'], ['PA', 'Pará'], ['PB', 'Paraíba'], ['PR', 'Paraná'],
    ['PE', 'Pernambuco'], ['PI', 'Piauí'], ['RJ', 'Rio de Janeiro'], ['RN', 'Rio Grande do Norte'],
    ['RS', 'Rio Grande do Sul'], ['RO', 'Rondônia'], ['RR', 'Roraima'], ['SC', 'Santa Catarina'],
    ['SP', 'São Paulo'], ['SE', 'Sergipe'], ['TO', 'Tocantins']
  ];
  const colunata = $('#colunata');
  const dica = $('#uf-nome');
  const iDF = UFS.findIndex(u => u[0] === 'DF');
  if (!matchMedia('(hover:hover)').matches) dica.innerHTML = 'Em bronze, a matriz no <strong>DF</strong>. Toque em uma coluna.';
  UFS.forEach(([sigla, nome], i) => {
    const li = document.createElement('li');
    li.className = 'uf' + (sigla === 'DF' ? ' uf--df' : '');
    li.tabIndex = 0;
    li.setAttribute('aria-label', sigla === 'DF' ? `${nome}: matriz` : `${nome}: escritório parceiro`);
    li.style.setProperty('--d', (.15 + Math.abs(i - iDF) * .045).toFixed(3) + 's');
    li.style.setProperty('--h', (62 + (i * 37 % 5) * 4) + '%');
    li.innerHTML = `<span class="uf__barra"></span><span class="uf__sigla">${sigla}</span>`;
    const mostra = () => {
      dica.innerHTML = sigla === 'DF'
        ? `<strong>${nome}</strong>: matriz e estrutura própria, no Lago Sul`
        : `<strong>${nome}</strong>: atendimento por escritório parceiro`;
    };
    li.addEventListener('mouseenter', mostra);
    li.addEventListener('focus', mostra);
    colunata.appendChild(li);
  });
  const blocoColunata = $('.colunata');
  new IntersectionObserver((ents, obs) => {
    ents.forEach(e => { if (e.isIntersecting) { blocoColunata.classList.add('is-visivel'); obs.disconnect(); } });
  }, { threshold: .35 }).observe(blocoColunata);

  /* ---------- MÉTODO: trilho horizontal ---------- */
  const metodo = $('#metodo');
  const trilho = $('#metodo-trilho');
  const etapas = $$('.etapa', trilho);
  let desloc = 0;
  function medirMetodo() {
    if (movel() || reduz) { metodo.style.height = ''; trilho.style.setProperty('--mx', '0px'); return; }
    const ultima = trilho.lastElementChild;
    const fim = ultima.offsetLeft + ultima.offsetWidth + parseFloat(getComputedStyle(trilho).paddingRight);
    desloc = Math.max(0, fim - innerWidth);
    metodo.style.height = (innerHeight + desloc) + 'px';
  }
  function metodoScroll() {
    if (movel() || reduz) return;
    const p = clamp((scrollY - metodo.offsetTop) / (metodo.offsetHeight - innerHeight || 1));
    trilho.style.setProperty('--mx', (-p * desloc).toFixed(1) + 'px');
    metodo.style.setProperty('--mp', p.toFixed(4));
    const atual = Math.min(etapas.length - 1, Math.floor(p * etapas.length));
    etapas.forEach((e, i) => e.classList.toggle('is-atual', i === atual));
  }

  /* ---------- ÁREAS DE ATUAÇÃO ---------- */
  const areas = $$('.area');
  const visores = $$('.visor__img');
  let visorAtual = 0;
  areas.forEach(area => {
    const desc = $('.area__desc', area);
    const p = $('p', desc);
    const dentro = document.createElement('div');
    dentro.className = 'area__in';
    dentro.innerHTML = `<figure class="area__img"><img src="${area.dataset.img.replace('w=1000', 'w=900')}" alt="" loading="lazy"></figure>`;
    dentro.appendChild(p);
    desc.appendChild(dentro);
  });
  function ativarArea(area) {
    if (area.classList.contains('is-ativa')) return;
    areas.forEach(a => {
      a.classList.toggle('is-ativa', a === area);
      $('.area__btn', a).setAttribute('aria-expanded', String(a === area));
    });
    const prox = visores[1 - visorAtual];
    const trocar = () => {
      visores[visorAtual].classList.remove('is-on');
      prox.classList.add('is-on');
      visorAtual = 1 - visorAtual;
    };
    prox.classList.remove('is-on');
    prox.src = area.dataset.img;
    if (prox.complete) requestAnimationFrame(trocar); else prox.onload = trocar;
  }
  areas.forEach(area => {
    const btn = $('.area__btn', area);
    btn.addEventListener('click', () => ativarArea(area));
    btn.addEventListener('focus', () => { if (!movel()) ativarArea(area); });
    area.addEventListener('mouseenter', () => { if (matchMedia('(hover:hover)').matches && !movel()) ativarArea(area); });
  });
  // pré-carrega as imagens das áreas depois da entrada
  addEventListener('load', () => setTimeout(() => areas.forEach(a => { const i = new Image(); i.src = a.dataset.img; }), 1500));

  /* ---------- SÓCIOS: colunas ---------- */
  const colunas = $$('.coluna');
  let tHover;
  function abrirColuna(col) {
    colunas.forEach(c => {
      c.classList.toggle('is-aberta', c === col);
      $('.coluna__btn', c).setAttribute('aria-expanded', String(c === col));
    });
  }
  colunas.forEach(col => {
    $('.coluna__btn', col).addEventListener('click', () => abrirColuna(col));
    col.addEventListener('mouseenter', () => {
      if (!matchMedia('(hover:hover)').matches || movel()) return;
      clearTimeout(tHover); tHover = setTimeout(() => abrirColuna(col), 140);
    });
    col.addEventListener('mouseleave', () => clearTimeout(tHover));
  });

  /* ---------- Link ativo no menu ---------- */
  const links = $$('.topo__nav a');
  const secoes = links.map(a => $(a.getAttribute('href')));
  const obsLink = new IntersectionObserver(ents => ents.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle('is-atual', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  secoes.forEach(s => s && obsLink.observe(s));

  /* ---------- Loop de scroll ---------- */
  let tick = false;
  function aoRolar() {
    if (tick) return;
    tick = true;
    requestAnimationFrame(() => {
      topo.classList.toggle('is-solido', scrollY > 40);
      heroScroll();
      metodoScroll();
      tick = false;
    });
  }
  function aoRedimensionar() { medirHero(); medirMetodo(); aoRolar(); }
  addEventListener('scroll', aoRolar, { passive: true });
  addEventListener('resize', aoRedimensionar);
  addEventListener('load', aoRedimensionar);
  aoRedimensionar();

  /* =========================================================
     POPUP DE QUALIFICAÇÃO → WHATSAPP
     ========================================================= */
  const modal = $('#modal');
  const caixa = $('.modal__caixa');
  const form = $('#form-qualifica');
  const passos = $$('[data-passo]', form);
  const marcas = $$('.form__passos li', form);
  const btnAvancar = $('#btn-avancar');
  const btnVoltar = $('#btn-voltar');
  const nav = $('.form__nav', form);
  const erro = $('#form-erro');
  const extra = $('#extra-carteira');
  const campoEmpresa = $('#campo-empresa');
  const linkWa = $('#link-wa');
  const flutuante = $('.wa-flutuante');
  let passo = 1;
  let origemFoco = null;

  const valor = nome => (form.elements[nome] && form.elements[nome].value || '').trim();
  const marcado = nome => { const el = form.querySelector(`input[name="${nome}"]:checked`); return el ? el.value : ''; };

  function precisaCarteira() {
    const perfil = marcado('perfil'), assunto = marcado('assunto');
    return perfil === 'Instituição financeira ou credor' ||
      (perfil === 'Empresa' && (assunto === 'Recuperação de crédito' || assunto === 'Direito Bancário'));
  }

  function irPara(n) {
    passo = n;
    passos.forEach(p => p.classList.toggle('is-ativo', +p.dataset.passo === n));
    marcas.forEach((m, i) => m.classList.toggle('is-on', i < Math.min(n, 4)));
    btnVoltar.hidden = n === 1 || n === 5;
    nav.hidden = n === 5;
    btnAvancar.textContent = n === 4 ? 'Enviar pelo WhatsApp' : 'Continuar';
    erro.textContent = '';
    if (n === 3) extra.hidden = !precisaCarteira();
    if (n === 4) campoEmpresa.hidden = marcado('perfil') === 'Pessoa física';
    const alvo = n === 4 ? form.elements.nome : n === 5 ? passos[4] : passos[n - 1].querySelector('input');
    setTimeout(() => alvo && alvo.focus({ preventScroll: true }), 60);
  }

  function validar(n) {
    if (n === 1 && !marcado('perfil')) return 'Escolha uma opção para continuar.';
    if (n === 2 && !marcado('assunto')) return 'Escolha o assunto para continuar.';
    if (n === 3) {
      if (!marcado('momento')) return 'Indique em que momento está o caso.';
      if (!extra.hidden && !marcado('carteira')) return 'Indique o volume aproximado da carteira.';
    }
    if (n === 4) {
      $$('.campo input', form).forEach(i => i.classList.remove('is-erro'));
      if (valor('nome').length < 3) { form.elements.nome.classList.add('is-erro'); return 'Informe o seu nome.'; }
      if (valor('telefone').replace(/\D/g, '').length < 10) { form.elements.telefone.classList.add('is-erro'); return 'Informe um WhatsApp com DDD.'; }
      if (!form.elements.aceite.checked) return 'Marque a autorização para que o escritório possa retornar.';
    }
    return '';
  }

  function montarMensagem() {
    const linhas = [
      'Olá! Vim pelo site do Montezuma & Conde e gostaria de atendimento.',
      '',
      `*Perfil:* ${marcado('perfil')}`,
      `*Assunto:* ${marcado('assunto')}`,
      `*Momento:* ${marcado('momento')}`
    ];
    if (!extra.hidden && marcado('carteira')) linhas.push(`*Carteira:* ${marcado('carteira')}`);
    linhas.push('', `*Nome:* ${valor('nome')}`);
    if (!campoEmpresa.hidden && valor('empresa')) linhas.push(`*Empresa:* ${valor('empresa')}`);
    linhas.push(`*WhatsApp:* ${valor('telefone')}`);
    if (valor('cidade')) linhas.push(`*Cidade/UF:* ${valor('cidade')}`);
    if (valor('resumo')) linhas.push('', `*Resumo:* ${valor('resumo')}`);
    return linhas.join('\n');
  }

  function avancar() {
    const msg = validar(passo);
    if (msg) { if (passo === 4) erro.textContent = msg; else mostrarErroPasso(msg); return; }
    if (passo < 4) return irPara(passo + 1);
    const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(montarMensagem())}`;
    linkWa.href = url;
    window.open(url, '_blank', 'noopener');
    irPara(5);
  }
  // mensagem de erro visível em qualquer passo
  function mostrarErroPasso(msg) {
    let alvo = passos[passo - 1].querySelector('.form__erro');
    if (!alvo) {
      alvo = document.createElement('p');
      alvo.className = 'form__erro';
      alvo.setAttribute('role', 'alert');
      passos[passo - 1].appendChild(alvo);
    }
    alvo.textContent = msg;
  }

  btnAvancar.addEventListener('click', avancar);
  btnVoltar.addEventListener('click', () => irPara(Math.max(1, passo - 1)));
  form.addEventListener('submit', e => { e.preventDefault(); avancar(); });
  form.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox') { e.preventDefault(); avancar(); }
  });

  // escolher uma opção avança sozinho
  form.addEventListener('change', e => {
    const t = e.target;
    if (t.type !== 'radio') return;
    $$('.form__erro', passos[passo - 1]).forEach(el => (el.textContent = ''));
    if (t.name === 'perfil' || t.name === 'assunto') setTimeout(() => irPara(passo + 1), 260);
    if (t.name === 'momento' && extra.hidden) setTimeout(() => irPara(4), 260);
    if (t.name === 'carteira' && marcado('momento')) setTimeout(() => irPara(4), 260);
  });

  // máscara de telefone
  form.elements.telefone.addEventListener('input', e => {
    let d = e.target.value.replace(/\D/g, '').slice(0, 11);
    if (d.length > 6) d = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    else if (d.length > 2) d = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    else if (d.length) d = `(${d}`;
    e.target.value = d;
  });

  function abrirModal(ev) {
    origemFoco = document.activeElement;
    const x = ev && ev.clientX ? ev.clientX : innerWidth - 50;
    const y = ev && ev.clientY ? ev.clientY : innerHeight - 50;
    modal.hidden = false;
    const r = caixa.getBoundingClientRect();
    caixa.style.setProperty('--ox', clamp(x - r.left, 0, r.width) + 'px');
    caixa.style.setProperty('--oy', clamp(y - r.top, 0, r.height) + 'px');
    document.body.classList.add('trava');
    requestAnimationFrame(() => requestAnimationFrame(() => modal.classList.add('is-aberto')));
    if (passo === 5) refazer(); else irPara(passo);
    flutuante.style.opacity = '0';
  }
  // recomeça o formulário do zero, sem fechar o popup
  function refazer() {
    form.reset();
    extra.hidden = true;
    campoEmpresa.hidden = false;
    $$('.form__erro', form).forEach(el => (el.textContent = ''));
    $$('.is-erro', form).forEach(el => el.classList.remove('is-erro'));
    irPara(1);
  }
  $('#btn-refazer').addEventListener('click', refazer);
  function fecharModal() {
    modal.classList.remove('is-aberto');
    document.body.classList.remove('trava');
    flutuante.style.opacity = '';
    setTimeout(() => { modal.hidden = true; }, reduz ? 0 : 450);
    if (origemFoco) origemFoco.focus({ preventScroll: true });
  }
  $$('[data-abrir-form]').forEach(b => b.addEventListener('click', abrirModal));
  $$('[data-fechar]', modal).forEach(b => b.addEventListener('click', fecharModal));
  document.addEventListener('keydown', e => {
    if (modal.hidden) return;
    if (e.key === 'Escape') fecharModal();
    if (e.key === 'Tab') { // mantém o foco dentro do popup
      const foc = $$('button, a[href], input, textarea, [tabindex="-1"].is-ativo', caixa)
        .filter(el => el.offsetParent !== null && !el.disabled);
      const ini = foc[0], fim = foc[foc.length - 1];
      if (e.shiftKey && document.activeElement === ini) { e.preventDefault(); fim.focus(); }
      else if (!e.shiftKey && document.activeElement === fim) { e.preventDefault(); ini.focus(); }
    }
  });

  // botão flutuante mostra o rótulo depois da abertura
  setTimeout(() => { flutuante.classList.add('is-aberto'); setTimeout(() => flutuante.classList.remove('is-aberto'), 4200); }, 3800);
})();
