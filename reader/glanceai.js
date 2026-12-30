// GlanceAI: one vector character, many states. Used by the website and as the reference for the app.
// GlanceAI.svg({ state, size, id }) returns an <svg> string. Eyes can follow a point via GlanceAI.look(el, dx, dy).
(function (root) {
  const C = {
    body0: '#FFF6C4', body1: '#FBE27A', body2: '#F5D34A', body3: '#E2B12A', rim: 'rgba(176,122,10,.35)',
    eye0: '#4A2E18', eye1: '#160C05', blush: '#FF9C7A', mouth: '#4A2410', tongue: '#F27A6A',
    glow: '#F5D34A', tuft: '#FFF1A8', gold: '#E8B23A', gold2: '#B8801C', ink: '#2A2118',
  };

  const STATES = {
    hello:      { eyes: 'open', mouth: 'open', arms: 'wave', tilt: -6 },
    thinking:   { eyes: 'up', mouth: 'pout', arms: 'chin', prop: 'dots', tilt: 4 },
    found:      { eyes: 'sparkle', mouth: 'open', arms: 'up', prop: 'highlighter', sparkles: 5 },
    oops:       { eyes: 'worried', mouth: 'wobble', arms: 'scratch', prop: 'sweat', tilt: 6 },
    selectText: { eyes: 'open', mouth: 'smile', arms: 'point', prop: 'ibeam', brows: 'up' },
    permission: { eyes: 'teary', mouth: 'wobble', arms: 'hold', prop: 'key', brows: 'sad' },
    installing: { eyes: 'open', mouth: 'smile', arms: 'carry', prop: 'box', tilt: -4, trail: true },
    celebrating:{ eyes: 'happy', mouth: 'big', arms: 'up', prop: 'confetti', sparkles: 6 },
    sleeping:   { eyes: 'closed', mouth: 'small', arms: 'down', prop: 'zzz', dim: true },
    reading:    { eyes: 'down', mouth: 'smile', arms: 'hold', prop: 'book' },
    searching:  { eyes: 'open', mouth: 'smile', arms: 'hold', prop: 'magnifier', tilt: -5 },
    offline:    { eyes: 'worried', mouth: 'pout', arms: 'out', prop: 'cable', dim: true, brows: 'sad' },
    pro:        { eyes: 'happy', mouth: 'open', arms: 'down', prop: 'crown', sparkles: 4 },
    weekly:     { eyes: 'open', mouth: 'open', arms: 'hold', prop: 'card' },
    idle:       { eyes: 'open', mouth: 'smile', arms: 'down' },
  };

  let uid = 0;

  function star(x, y, r, fill, op = 1) {
    const s = r * 0.28;
    return `<path d="M${x} ${y - r} Q${x + s} ${y - s} ${x + r} ${y} Q${x + s} ${y + s} ${x} ${y + r} Q${x - s} ${y + s} ${x - r} ${y} Q${x - s} ${y - s} ${x} ${y - r}Z" fill="${fill}" opacity="${op}"/>`;
  }

  function eyes(kind, id) {
    const L = 79, R = 121, Y = 124;
    const pupil = (x) => `
      <g class="ga-eye"><ellipse cx="${x}" cy="${Y}" rx="17" ry="19.5" fill="url(#${id}e)"/>
      <g class="ga-pupil"><circle cx="${x + 6}" cy="${Y - 7.5}" r="6.6" fill="#fff"/><circle cx="${x - 6}" cy="${Y + 7.5}" r="2.8" fill="#fff" opacity=".9"/></g></g>`;
    switch (kind) {
      case 'happy': return [L, R].map(x => `<path d="M${x - 11} ${Y + 3} Q${x} ${Y - 13} ${x + 13} ${Y + 3}" fill="none" stroke="${C.eye1}" stroke-width="5.5" stroke-linecap="round"/>`).join('');
      case 'closed': return [L, R].map(x => `<path d="M${x - 11} ${Y} Q${x} ${Y + 9} ${x + 11} ${Y}" fill="none" stroke="${C.eye1}" stroke-width="4.5" stroke-linecap="round"/>`).join('');
      case 'up': return [L, R].map(x => `<ellipse cx="${x}" cy="${Y}" rx="17" ry="19.5" fill="url(#${id}e)"/><circle cx="${x + 6}" cy="${Y - 11}" r="6.4" fill="#fff"/><circle cx="${x - 3}" cy="${Y - 3}" r="2.6" fill="#fff" opacity=".9"/>`).join('');
      case 'down': return [L, R].map(x => `<ellipse cx="${x}" cy="${Y + 2}" rx="16" ry="17.5" fill="url(#${id}e)"/><circle cx="${x + 4}" cy="${Y + 8}" r="5.2" fill="#fff"/><circle cx="${x - 5}" cy="${Y + 12}" r="2" fill="#fff" opacity=".9"/>`).join('');
      case 'sparkle': return [L, R].map(x => `<ellipse cx="${x}" cy="${Y}" rx="17.5" ry="20" fill="url(#${id}e)"/>${star(x + 5, Y - 6, 9, '#fff')}<circle cx="${x - 6}" cy="${Y + 8}" r="3" fill="#fff"/>`).join('');
      case 'teary': return [L, R].map(x => `<ellipse cx="${x}" cy="${Y}" rx="18.5" ry="21" fill="url(#${id}e)"/><circle cx="${x + 6}" cy="${Y - 8}" r="7.5" fill="#fff"/><circle cx="${x - 6}" cy="${Y + 6}" r="3.6" fill="#fff"/><circle cx="${x + 7}" cy="${Y + 10}" r="2.2" fill="#fff"/>
        <path d="M${x - 13} ${Y + 10} q-3 9 2 12 q6 -2 3 -11z" fill="#BFE6FF" opacity=".9" stroke="#fff" stroke-width="1"/>`).join('');
      case 'worried': return [L, R].map(x => `<ellipse cx="${x}" cy="${Y + 1}" rx="16" ry="18" fill="url(#${id}e)"/><circle cx="${x + 5}" cy="${Y - 5}" r="6" fill="#fff"/><circle cx="${x - 5}" cy="${Y + 7}" r="2.4" fill="#fff"/>`).join('');
      default: return pupil(L) + pupil(R);
    }
  }

  function brows(kind) {
    if (kind === 'sad') return `<path d="M64 98 Q73 96 86 89" fill="none" stroke="${C.eye0}" stroke-width="3.2" stroke-linecap="round"/><path d="M114 89 Q127 96 136 98" fill="none" stroke="${C.eye0}" stroke-width="3.2" stroke-linecap="round"/>`;
    if (kind === 'up') return `<path d="M66 96 Q75 90 85 94" fill="none" stroke="${C.eye0}" stroke-width="3" stroke-linecap="round"/><path d="M115 94 Q125 90 134 96" fill="none" stroke="${C.eye0}" stroke-width="3" stroke-linecap="round"/>`;
    return '';
  }

  function mouth(kind, id) {
    const x = 100, y = 146;
    switch (kind) {
      case 'open': return `<path d="M${x - 8} ${y - 1} Q${x} ${y + 12} ${x + 8} ${y - 1} Z" fill="${C.mouth}"/><path d="M${x - 4} ${y + 5} Q${x} ${y + 9} ${x + 4} ${y + 5} Q${x} ${y + 2} ${x - 4} ${y + 5}Z" fill="${C.tongue}"/>`;
      case 'big': return `<path d="M${x - 12} ${y - 3} Q${x} ${y + 16} ${x + 12} ${y - 3} Z" fill="${C.mouth}"/><path d="M${x - 6} ${y + 6} Q${x} ${y + 12} ${x + 6} ${y + 6} Q${x} ${y + 2} ${x - 6} ${y + 6}Z" fill="${C.tongue}"/>`;
      case 'pout': return `<path d="M${x + 1} ${y + 2} q5 -4 9 -1" fill="none" stroke="${C.mouth}" stroke-width="3" stroke-linecap="round"/>`;
      case 'wobble': return `<path d="M${x - 9} ${y + 3} q3 -4 6 0 q3 4 6 0 q3 -4 6 0" fill="none" stroke="${C.mouth}" stroke-width="2.8" stroke-linecap="round"/>`;
      case 'small': return `<path d="M${x - 3} ${y + 1} q3 3 6 0" fill="none" stroke="${C.mouth}" stroke-width="2.6" stroke-linecap="round"/>`;
      default: return `<path d="M${x - 6} ${y} Q${x} ${y + 7} ${x + 6} ${y}" fill="none" stroke="${C.mouth}" stroke-width="3" stroke-linecap="round"/>`;
    }
  }

  const arm = (x, y, rot, id) => `<g transform="translate(${x} ${y}) rotate(${rot})"><rect x="-7" y="-15" width="14" height="24" rx="7" fill="url(#${id}a)"/><ellipse cx="-2" cy="-9" rx="3" ry="5" fill="#fff" opacity=".35"/></g>`;

  function arms(kind, id) {
    switch (kind) {
      case 'wave': return arm(46, 142, -30, id) + arm(158, 96, 150, id);
      case 'up': return arm(44, 104, 210, id) + arm(156, 104, 150, id);
      case 'chin': return arm(46, 146, -25, id) + arm(118, 152, 120, id);
      case 'scratch': return arm(46, 146, -25, id) + arm(152, 78, 160, id);
      case 'point': return arm(48, 132, 60, id) + arm(156, 146, 25, id);
      case 'hold': case 'carry': return arm(78, 160, 40, id) + arm(122, 160, -40, id);
      case 'out': return arm(40, 140, -70, id) + arm(160, 140, 70, id);
      default: return arm(46, 146, -25, id) + arm(154, 146, 25, id);
    }
  }

  function prop(kind, id) {
    switch (kind) {
      case 'highlighter': return `<g transform="translate(150 70) rotate(28)"><rect x="-9" y="-6" width="18" height="58" rx="5" fill="#F7D21E" stroke="#C9A20C" stroke-width="1.5"/><rect x="-9" y="-6" width="5" height="58" rx="2.5" fill="#fff" opacity=".35"/><rect x="-8" y="-22" width="16" height="18" rx="3" fill="${C.ink}"/><path d="M-5 -22 L0 -34 L5 -22Z" fill="#F7D21E"/></g>`;
      case 'key': return `<g transform="translate(100 176)"><circle cx="0" cy="-8" r="9" fill="none" stroke="${C.gold}" stroke-width="5"/><rect x="-2.5" y="0" width="5" height="22" fill="${C.gold}"/><rect x="2" y="12" width="7" height="4" fill="${C.gold}"/><rect x="2" y="18" width="5" height="4" fill="${C.gold}"/><circle cx="-3" cy="-12" r="2" fill="#fff" opacity=".7"/></g>`;
      case 'book': return `<g transform="translate(100 172)"><path d="M-30 -14 L0 -8 L30 -14 L30 10 L0 16 L-30 10Z" fill="#B8322A"/><path d="M-27 -12 L-1 -7 L-1 13 L-27 8Z" fill="#FFF8E8"/><path d="M27 -12 L1 -7 L1 13 L27 8Z" fill="#FFF8E8"/><path d="M-22 -6 L-6 -3 M-22 0 L-6 3 M6 -3 L22 -6 M6 3 L22 0" stroke="#C9BFA8" stroke-width="1.5"/><rect x="8" y="10" width="3" height="14" fill="#F5D34A"/></g>`;
      case 'magnifier': return `<g transform="translate(77 116)"><circle r="21" fill="#fff" fill-opacity=".18" stroke="${C.gold2}" stroke-width="5"/><rect x="13" y="13" width="7" height="26" rx="3" transform="rotate(-45 16 16)" fill="#6B4423"/><path d="M-12 -10 a16 16 0 0 1 14 -7" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/></g>`;
      case 'crown': return `<g transform="translate(100 46)"><path d="M-22 10 L-24 -10 L-11 0 L0 -16 L11 0 L24 -10 L22 10Z" fill="${C.gold}" stroke="${C.gold2}" stroke-width="2" stroke-linejoin="round"/><circle cx="0" cy="-16" r="3" fill="#fff6c4"/><circle cx="-24" cy="-10" r="2.5" fill="#fff6c4"/><circle cx="24" cy="-10" r="2.5" fill="#fff6c4"/><rect x="-22" y="6" width="44" height="5" fill="${C.gold2}" opacity=".5"/></g>`;
      case 'box': return `<g transform="translate(100 174)"><rect x="-24" y="-16" width="48" height="32" rx="3" fill="#C8955B"/><path d="M-24 -16 L0 -6 L24 -16" fill="none" stroke="#A97840" stroke-width="2"/><rect x="-3" y="-16" width="6" height="32" fill="#F5D34A"/><path d="M0 -16 q-10 -12 -14 -4 q4 6 14 4 q10 -12 14 -4 q-4 6 -14 4" fill="#F5D34A"/></g>`;
      case 'ibeam': return `<g transform="translate(26 112)" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"><path d="M0 -26 L0 26 M-8 -26 L8 -26 M-8 26 L8 26"/></g>`;
      case 'card': return `<g transform="translate(152 98) rotate(10)"><rect x="-22" y="-28" width="44" height="56" rx="5" fill="#fff" stroke="#E6DCC4" stroke-width="1.5"/><rect x="-13" y="6" width="6" height="12" rx="1.5" fill="#F5D34A"/><rect x="-3" y="-4" width="6" height="22" rx="1.5" fill="#E9B92E"/><rect x="7" y="-12" width="6" height="30" rx="1.5" fill="#F5D34A"/>${star(-10, -16, 7, C.gold)}</g>`;
      case 'cable': return `<g fill="none" stroke="#7A7A80" stroke-width="4" stroke-linecap="round"><path d="M40 142 q-12 18 -22 36"/><path d="M160 142 q12 18 22 36"/></g><rect x="33" y="128" width="12" height="14" rx="2" fill="#9A9AA2"/><rect x="155" y="128" width="12" height="14" rx="2" fill="#9A9AA2"/><g transform="translate(100 30)"><circle cx="-10" cy="0" r="9" fill="#B9BCC4"/><circle cx="4" cy="-4" r="12" fill="#B9BCC4"/><circle cx="16" cy="2" r="8" fill="#B9BCC4"/><rect x="-18" y="0" width="42" height="9" rx="4.5" fill="#B9BCC4"/></g>`;
      case 'dots': return [84, 100, 116].map((x, i) => `<circle class="ga-dot ga-dot${i}" cx="${x}" cy="30" r="5.5" fill="${C.glow}"/>`).join('');
      case 'zzz': return `<g fill="${C.ink}" opacity=".55" font-family="ui-rounded, system-ui" font-weight="700"><text x="146" y="62" font-size="20">z</text><text x="162" y="42" font-size="15">z</text><text x="174" y="26" font-size="12">z</text></g>`;
      case 'sweat': return `<path d="M150 74 q-7 12 0 16 q7 -4 0 -16z" fill="#BFE6FF" stroke="#fff" stroke-width="1.2"/>`;
      case 'confetti': return [[30, 40, '#F5D34A', 20], [170, 36, '#fff', -15], [24, 96, '#E9B92E', 40], [178, 92, '#F5D34A', -30], [52, 22, '#E9B92E', 10], [150, 18, '#F5D34A', 30], [186, 140, '#fff', 15], [14, 150, '#F5D34A', -20]]
        .map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="9" height="5" rx="1" fill="${c}" stroke="#E2C55A" stroke-width=".6" transform="rotate(${r} ${x} ${y})"/>`).join('');
      default: return '';
    }
  }

  function svg(opts = {}) {
    const s = STATES[opts.state] || STATES.idle;
    const id = 'ga' + (opts.id || ++uid);
    const size = opts.size || 160;
    const sparkles = Array.from({ length: s.sparkles || 0 }, (_, i) => {
      const pts = [[28, 58], [174, 60], [22, 120], [180, 128], [44, 30], [160, 28]][i];
      return star(pts[0], pts[1], 7 - (i % 3), '#FFE27A');
    }).join('');
    const front = ['highlighter', 'key', 'book', 'box', 'card', 'magnifier'];
    return `<svg class="glanceai ga-${opts.state || 'idle'}" viewBox="0 0 200 200" width="${size}" height="${size}" role="img" aria-label="GlanceAI, ${opts.state || 'idle'}">
<defs>
  <radialGradient id="${id}b" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="${C.body0}"/><stop offset=".38" stop-color="${C.body1}"/><stop offset=".75" stop-color="${C.body2}"/><stop offset="1" stop-color="${C.body3}"/></radialGradient>
  <radialGradient id="${id}a" cx="40%" cy="30%" r="80%"><stop offset="0" stop-color="${C.body0}"/><stop offset=".6" stop-color="${C.body2}"/><stop offset="1" stop-color="${C.body3}"/></radialGradient>
  <radialGradient id="${id}e" cx="45%" cy="40%" r="65%"><stop offset="0" stop-color="${C.eye0}"/><stop offset="1" stop-color="${C.eye1}"/></radialGradient>
  <radialGradient id="${id}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${C.glow}" stop-opacity="${s.dim ? .28 : .5}"/><stop offset="1" stop-color="${C.glow}" stop-opacity="0"/></radialGradient>
  <radialGradient id="${id}bounce" cx="50%" cy="95%" r="60%"><stop offset="0" stop-color="#FFF3A6" stop-opacity=".9"/><stop offset="1" stop-color="#FFF3A6" stop-opacity="0"/></radialGradient>
  <filter id="${id}soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
</defs>
<circle cx="100" cy="112" r="96" fill="url(#${id}g)"/>
${s.trail ? `<g opacity=".7">${star(18, 150, 5, '#FFE27A')}${star(30, 168, 4, '#FFE27A')}${star(10, 128, 3, '#FFE27A')}</g>` : ''}
<g class="ga-float" transform="rotate(${s.tilt || 0} 100 112)">
  ${s.prop && !front.includes(s.prop) ? prop(s.prop, id) : ''}
  <g class="ga-ears">
    <circle cx="62" cy="62" r="18" fill="url(#${id}a)" stroke="${C.rim}" stroke-width="1.2"/>
    <circle cx="138" cy="62" r="18" fill="url(#${id}a)" stroke="${C.rim}" stroke-width="1.2"/>
    ${[[62, 47, -18], [138, 47, 18]].map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><circle cx="-6" cy="0" r="5.5" fill="${C.tuft}"/><circle cx="6" cy="0" r="5.5" fill="${C.tuft}"/><circle cx="0" cy="-5" r="6.5" fill="${C.tuft}"/><circle cx="-1" cy="-7" r="2.4" fill="#fff" opacity=".8"/></g>`).join('')}
  </g>
  <circle cx="100" cy="112" r="62" fill="url(#${id}b)" stroke="${C.rim}" stroke-width="1.5"/>
  <circle cx="100" cy="112" r="62" fill="url(#${id}bounce)"/>
  <ellipse cx="76" cy="78" rx="22" ry="12" fill="#fff" opacity=".55" transform="rotate(-28 76 78)" filter="url(#${id}soft)"/>
  <circle cx="68" cy="74" r="4" fill="#fff" opacity=".9"/>
  ${brows(s.brows)}
  <g class="ga-face">${eyes(s.eyes, id)}</g>
  <ellipse cx="58" cy="146" rx="13" ry="7.5" fill="${C.blush}" opacity=".42" filter="url(#${id}soft)"/>
  <ellipse cx="142" cy="146" rx="13" ry="7.5" fill="${C.blush}" opacity=".42" filter="url(#${id}soft)"/>
  ${mouth(s.mouth, id)}
  ${arms(s.arms, id)}
  ${s.prop && front.includes(s.prop) ? prop(s.prop, id) : ''}
</g>
${sparkles}
</svg>`;
  }

  // Move pupils (catchlights) toward a direction, -1..1 each.
  function look(svgEl, dx, dy) {
    svgEl.querySelectorAll('.ga-pupil').forEach(p => p.setAttribute('transform', `translate(${dx * 4} ${dy * 4})`));
    svgEl.querySelectorAll('.ga-eye > ellipse').forEach(e => e.setAttribute('transform', `translate(${dx * 2} ${dy * 2})`));
  }

  root.GlanceAI = { svg, look, STATES: Object.keys(STATES), colors: C };
})(typeof window !== 'undefined' ? window : globalThis);
