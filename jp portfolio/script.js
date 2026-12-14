(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- sankey (ERP -> Snowflake -> outputs) ---------- */
  const sankey = compact => {
    const H = compact ? 170 : 300, nh = compact ? 36 : 48, rib = compact ? 16 : 22;
    const ys = compact ? [8, 67, 126] : [24, 126, 228];
    const cy = ys.map(y => y + nh / 2);
    const coreY = compact ? 25 : 75, coreH = compact ? 120 : 150;
    const ey = compact ? [55, 85, 115] : [105, 150, 195];
    const L = ['D365', 'Oracle', 'Epicor'], Ls = ['Microsoft ERP', 'ERP', 'ERP'];
    const R = ['Bawal', 'Qingdao', 'Global SCM'], Rs = ['plant reports', 'plant reports', 'Power BI KPIs'];
    let p = '', f = '', n = '';
    cy.forEach((y, i) => {
      const a = `M96 ${y} C164 ${y} 164 ${ey[i]} 232 ${ey[i]}`;
      const b = `M336 ${ey[i]} C400 ${ey[i]} 400 ${y} 464 ${y}`;
      p += `<path class="rib" d="${a}" stroke-width="${rib}" data-tip="<b>${L[i]} → Snowflake</b>"/><path class="rib out" d="${b}" stroke-width="${rib}" data-tip="<b>${R[i]}</b>${Rs[i]}"/>`;
      f += `<path class="flow" d="${a}"/><path class="flow out" d="${b}"/>`;
      const t1 = ys[i] + (compact ? 16 : 21), t2 = ys[i] + (compact ? 29 : 36);
      n += `<g class="node"><rect x="0" y="${ys[i]}" width="96" height="${nh}" rx="9"/><text x="12" y="${t1}">${L[i]}</text><text class="sub" x="12" y="${t2}">${Ls[i]}</text></g>`;
      n += `<g class="node dest"><rect x="464" y="${ys[i]}" width="96" height="${nh}" rx="9"/><text x="476" y="${t1}">${R[i]}</text><text class="sub" x="476" y="${t2}">${Rs[i]}</text></g>`;
    });
    n += `<g class="node core"><rect x="232" y="${coreY}" width="104" height="${coreH}" rx="12"/><text x="246" y="${coreY + coreH / 2 - 2}">Snowflake</text><text class="sub" x="246" y="${coreY + coreH / 2 + 14}">central model</text></g>`;
    return `<svg viewBox="0 0 560 ${H}" role="img" aria-label="D365, Oracle and Epicor flow into a Snowflake model that feeds Bawal, Qingdao and Global SCM reporting">${p}${f}${n}</svg>`;
  };
  const sm = $('#sankey-mini');
  if (sm) sm.innerHTML = sankey(true);

  /* ---------- tool logo rows ---------- */
  const DB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3"/></svg>';
  const TOOLS = {
    d365: ['Dynamics 365', 'd365-icon.svg'], powerbi: ['Power BI', 'powerbi.svg'], powerapps: ['Power Apps', 'powerapps.svg'],
    powerautomate: ['Power Automate', 'powerautomate.svg'], excel: ['Excel', 'excel.svg'], snowflake: ['Snowflake', 'snowflake.svg'],
    python: ['Python', 'python.svg'], pandas: ['Pandas', 'pandas.svg'], numpy: ['NumPy', 'numpy.svg'], streamlit: ['Streamlit', 'streamlit.svg'],
    tensorflow: ['TensorFlow', 'tensorflow.svg'], sklearn: ['scikit-learn', 'sklearn.svg'], oracle: ['Oracle', 'oracle.svg', 'wm'],
    sql: ['SQL', null, DB], dax: ['DAX', null, '<b>fx</b>'], pq: ['Power Query', null, '<b>PQ</b>'], vba: ['VBA & Macros', null, '<b>{ }</b>'], nlp: ['NLP', null, '<b>Aa</b>']
  };
  const renderTools = root => $$('.tools[data-tools]', root).forEach(el => {
    if (el.dataset.done) return;
    const big = el.classList.contains('lg');
    el.innerHTML = el.dataset.tools.split(',').map(k => {
      const [name, img, extra] = TOOLS[k] || [k];
      const inner = img ? `<img src="assets/logos/${img}" alt="">` : `<i>${extra}</i>`;
      return `<span class="tl${extra === 'wm' ? ' wm' : ''}" data-tip="<b>${name}</b>">${inner}${extra === 'wm' ? '' : `<em>${name}</em>`}</span>`;
    }).join('');
    el.dataset.done = 1;
  });
  renderTools(document);

  /* ---------- dashboards grid ---------- */
  const dg = $('#dgrid');
  if (dg) for (let i = 0; i < 12; i++) {
    const c = document.createElement('i');
    if (i < 11) { c.className = 'on'; c.style.transitionDelay = (300 + i * 70) + 'ms'; }
    dg.appendChild(c);
  }

  const fillWaffles = root => $$('.wgrid', root).forEach(g => {
    const err = +g.dataset.err;
    for (let i = 0; i < 100; i++) {
      const c = document.createElement('i');
      if (i >= 100 - err) c.className = 'err';
      g.appendChild(c);
    }
  });

  /* ---------- reveal + count-up ---------- */
  const fmt = (n, f) => f === 'inr' ? n.toLocaleString('en-IN') : String(n);
  const countUp = el => {
    const end = +el.dataset.count, f = el.dataset.format, t0 = performance.now(), d = 1300;
    const step = t => {
      const p = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(end * e), f);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
    io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 70 + 'ms'; io.observe(el); });

  /* ---------- tooltip ---------- */
  const tip = $('#tip');
  document.addEventListener('mousemove', e => {
    const t = e.target.closest('[data-tip]');
    if (!t) { tip.classList.remove('on'); return; }
    tip.innerHTML = t.dataset.tip;
    tip.classList.add('on');
    const w = tip.offsetWidth, h = tip.offsetHeight;
    let x = e.clientX + 14, y = e.clientY - h - 12;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14;
    if (y < 8) y = e.clientY + 18;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  });

  /* ---------- nav ---------- */
  const hdr = $('#hdr'), menu = $('#menu');
  addEventListener('scroll', () => hdr.classList.toggle('scrolled', scrollY > 10), { passive: true });
  $('#menuBtn').addEventListener('click', () => menu.classList.toggle('open'));
  $$('#menu a').forEach(a => a.addEventListener('click', () => menu.classList.remove('open')));
  const links = $$('#menu a');
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(s => so.observe(s));

  /* ---------- modal ---------- */
  const modal = $('#modal'), mContent = $('#mContent');
  const openModal = id => {
    const tpl = document.getElementById(id);
    if (!tpl) return;
    mContent.innerHTML = '';
    mContent.appendChild(tpl.content.cloneNode(true));
    $$('[data-sankey]', mContent).forEach(s => (s.innerHTML = sankey(false)));
    fillWaffles(mContent);
    renderTools(mContent);
    modal.classList.add('on');
    document.body.style.overflow = 'hidden';
    modal.querySelector('.m-box').scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => mContent.classList.add('in')));
  };
  const closeModal = () => { modal.classList.remove('on'); mContent.classList.remove('in'); document.body.style.overflow = ''; };
  $$('[data-modal]').forEach(b => b.addEventListener('click', () => openModal(b.dataset.modal)));
  $('#mClose').addEventListener('click', closeModal);
  modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });

  /* ---------- certificate carousel ---------- */
  const certs = $('#certs');
  const page = dir => certs.scrollBy({ left: dir * certs.clientWidth * 0.8, behavior: 'smooth' });
  $('#cPrev').addEventListener('click', () => page(-1));
  $('#cNext').addEventListener('click', () => page(1));

  /* ---------- lightbox ---------- */
  const lb = $('#lb'), lbImg = $('.lb-img img', lb), lbT = $('.lb-cap span', lb), lbS = $('.lb-cap small', lb);
  let list = [], idx = 0;
  const show = i => {
    idx = (i + list.length) % list.length;
    const el = list[idx], img = $('img', el);
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbT.textContent = el.dataset.title || ''; lbS.textContent = el.dataset.sub || '';
  };
  $$('[data-lb]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    list = $$(`[data-lb="${el.dataset.lb}"]`);
    show(list.indexOf(el));
    lb.classList.add('on'); document.body.style.overflow = 'hidden';
  }));
  const closeLb = () => { lb.classList.remove('on'); document.body.style.overflow = ''; };
  $('.lb-close', lb).addEventListener('click', closeLb);
  $('.lb-prev', lb).addEventListener('click', e => { e.stopPropagation(); show(idx - 1); });
  $('.lb-next', lb).addEventListener('click', e => { e.stopPropagation(); show(idx + 1); });
  lb.addEventListener('click', e => { if (e.target === lb || e.target.classList.contains('lb-img')) closeLb(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeLb(); closeModal(); }
    if (!lb.classList.contains('on')) return;
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });

  /* ---------- copy email ---------- */
  $$('[data-copy]').forEach(b => b.addEventListener('click', e => {
    e.preventDefault(); e.stopPropagation();
    navigator.clipboard?.writeText(b.dataset.copy).then(() => {
      const old = b.innerHTML; b.textContent = 'Copied';
      setTimeout(() => (b.innerHTML = old), 1400);
    });
  }));

})();
