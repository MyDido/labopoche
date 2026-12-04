/* Légendes du matériel (LaboPoche)
   Étiquettes cliquables placées dans une bande au-dessus ou au-dessous du dessin, reliées à l'objet
   par un trait fin : elles ne recouvrent jamais l'animation ni les valeurs affichées.
   Un toucher ouvre une bulle de définition (fermeture en touchant ailleurs ou avec Échap).
   Ce fichier sert à la page (expériences vérifiées) et est inséré dans le kit des simulations préparées. */
var LegendesLP = (function () {
  var NS = 'http://www.w3.org/2000/svg', compteur = 0;
  var CSS =
    '.lp-scene{position:relative}' +
    '.lp-traits{position:absolute;left:0;top:0;pointer-events:none;overflow:visible}' +
    '.lp-traits line{stroke:#1E2A5A;stroke-opacity:.45;stroke-width:1.2}.lp-traits circle{fill:#1E2A5A;fill-opacity:.65}' +
    '.lp-legende{position:absolute;left:0;top:0;z-index:2;margin:0;padding:3px 8px;min-height:0;font:600 13px/1.25 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1E2A5A;background:rgba(255,255,255,.92);border:1px solid rgba(30,42,90,.28);border-radius:8px;white-space:nowrap;cursor:pointer;box-shadow:0 1px 3px rgba(27,31,42,.08)}' +
    '.lp-legende::before{content:"";position:absolute;left:-4px;right:-4px;top:-11px;bottom:-11px}' +
    '.lp-legende:hover,.lp-legende[aria-expanded=true]{background:#fff;border-color:#F28C1E}' +
    '.lp-legende:focus-visible{outline:3px solid #2563C9;outline-offset:2px}' +
    '.lp-sans .lp-legende,.lp-sans .lp-traits,.lp-sans .lp-bulle{display:none!important}' +
    '.lp-bulle{position:absolute;z-index:3;left:0;top:0;width:max-content;max-width:min(280px,calc(100% - 8px));padding:10px 12px;background:#fff;color:#1B1F2A;border:1px solid #E2DED3;border-left:4px solid #F28C1E;border-radius:10px;box-shadow:0 8px 24px rgba(27,31,42,.18);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;text-align:left;white-space:normal}' +
    '.lp-bulle[hidden]{display:none}.lp-bulle strong{display:block;color:#1E2A5A;font-size:15px}.lp-bulle p{margin:4px 0 0}' +
    '.lp-barre{display:flex;justify-content:flex-end;margin-top:6px}' +
    '.lp-bascule{display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:12px;border:1px solid #E2DED3;background:#fff;color:#1B1F2A;font:600 14px system-ui,-apple-system,"Segoe UI",sans-serif;cursor:pointer}' +
    '.lp-bascule[aria-pressed=true]{background:#E8EBF5;border-color:#1E2A5A;color:#1E2A5A}.lp-bascule svg{width:18px;height:18px}' +
    '.mode-classe .lp-legende,.lp-classe .lp-legende{font-size:18px;padding:5px 12px}' +
    '.mode-classe .lp-bulle,.lp-classe .lp-bulle{font-size:18px;max-width:min(420px,calc(100% - 8px))}' +
    '@media (prefers-reduced-motion:no-preference){.lp-bulle{animation:lp-fondu .15s ease-out}}@keyframes lp-fondu{from{opacity:0}}';
  var ICONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/></svg>';

  function style() {
    if (document.getElementById('lp-style-legendes')) return;
    var s = document.createElement('style'); s.id = 'lp-style-legendes'; s.textContent = CSS;
    document.head.appendChild(s);
  }

  // liste : [{ id, nom, quoi, role, bande: 'haut' | 'bas', x, cible: [x, y], cache }] en coordonnées du dessin (largeur x hauteur)
  function Legendes(canvas, largeur, hauteur, liste, options) {
    style();
    options = options || {};
    var self = this;
    compteur++;
    this.W = largeur; this.H = hauteur; this.canvas = canvas; this.items = []; this.parId = {}; this.mesure = false; this.ouvert = null;
    var scene = this.scene = document.createElement('div');
    scene.className = 'lp-scene';
    canvas.parentNode.insertBefore(scene, canvas); scene.appendChild(canvas);
    var svg = this.svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'lp-traits'); svg.setAttribute('aria-hidden', 'true');
    scene.appendChild(svg);
    var bulle = this.bulle = document.createElement('div');
    bulle.className = 'lp-bulle'; bulle.id = 'lp-bulle-' + compteur; bulle.hidden = true; bulle.setAttribute('role', 'status');
    scene.appendChild(bulle);
    liste.forEach(function (d) {
      var it = { id: d.id, nom: d.nom, quoi: d.quoi, role: d.role, bande: d.bande || 'haut', x: d.x, cible: d.cible, cache: !!d.cache };
      it.bouton = document.createElement('button');
      it.bouton.type = 'button'; it.bouton.className = 'lp-legende'; it.bouton.textContent = d.nom;
      it.bouton.setAttribute('aria-expanded', 'false'); it.bouton.setAttribute('aria-controls', bulle.id);
      it.bouton.addEventListener('click', function (ev) { ev.stopPropagation(); if (self.ouvert === it) self.fermerBulle(); else self.ouvrirBulle(it); });
      it.trait = document.createElementNS(NS, 'line'); it.point = document.createElementNS(NS, 'circle'); it.point.setAttribute('r', '2.5');
      svg.appendChild(it.trait); svg.appendChild(it.point); scene.appendChild(it.bouton);
      self.items.push(it); self.parId[d.id] = it;
    });
    // Bouton « Légendes » sous le dessin
    this.barre = document.createElement('div'); this.barre.className = 'lp-barre';
    var bascule = this.bascule = document.createElement('button');
    bascule.type = 'button'; bascule.className = 'lp-bascule'; bascule.innerHTML = ICONE + 'Légendes';
    bascule.addEventListener('click', function () { self.afficher(!self.visible); if (options.surChangement) options.surChangement(self.visible); });
    this.barre.appendChild(bascule);
    scene.parentNode.insertBefore(this.barre, scene.nextSibling);
    // Fermeture de la bulle : toucher ailleurs ou Échap
    this._clic = function (ev) { if (!bulle.hidden && !bulle.contains(ev.target)) self.fermerBulle(); };
    this._touche = function (ev) {
      if (ev.key !== 'Escape' || bulle.hidden) return;
      ev.stopImmediatePropagation(); ev.preventDefault();
      var b = self.ouvert && self.ouvert.bouton; self.fermerBulle(); if (b) b.focus();
    };
    this._redim = function () { self.mesure = false; self.disposer(); };
    document.addEventListener('click', this._clic);
    document.addEventListener('keydown', this._touche, true);
    window.addEventListener('resize', this._redim);
    if (window.ResizeObserver) { this._obs = new ResizeObserver(this._redim); this._obs.observe(canvas); }
    this.afficher(options.visible !== false);
  }

  Legendes.prototype.afficher = function (visible) {
    this.visible = !!visible;
    this.scene.classList.toggle('lp-sans', !this.visible);
    this.bascule.setAttribute('aria-pressed', String(this.visible));
    this.bascule.setAttribute('aria-label', this.visible ? 'Légendes affichées. Appuie pour les masquer.' : 'Légendes masquées. Appuie pour les afficher.');
    if (!this.visible) this.fermerBulle();
    this.mesure = false;
    this.disposer();
  };

  // Met à jour une étiquette (objet qui bouge, texte qui change, étiquette cachée...)
  Legendes.prototype.placer = function (id, champs) {
    var it = this.parId[id]; if (!it) return;
    for (var k in champs) it[k] = champs[k];
    if (champs.nom !== undefined) { it.bouton.textContent = champs.nom; this.mesure = false; }
    if (this.ouvert === it && it.cache) this.fermerBulle();
    this.disposer();
  };

  // Place les étiquettes de chaque bande sans chevauchement ; si une bande déborde (petit écran), deux rangées
  Legendes.prototype.disposer = function () {
    var self = this, s = this.scene, cv = this.canvas;
    if (!this.visible) { s.style.paddingTop = s.style.paddingBottom = ''; return; }
    var cw = cv.clientWidth, ch = cv.clientHeight, sw = s.clientWidth;
    if (!cw || !ch) return;                                   // dessin caché (autre onglet)
    // Mesure de toutes les étiquettes, y compris celles cachées pour l'instant (elles sont rendues visibles le temps de la mesure)
    if (!this.mesure) { this.items.forEach(function (it) { it.bouton.style.display = ''; it.w = it.bouton.offsetWidth; it.h = it.bouton.offsetHeight; }); this.mesure = true; }
    var rangees = {}, hauteurRangee = 0;
    this.items.forEach(function (it) { hauteurRangee = Math.max(hauteurRangee, it.h + 10); });
    ['haut', 'bas'].forEach(function (bande) {
      var l = self.items.filter(function (it) { return it.bande === bande && !it.cache; }).sort(function (a, b) { return a.x - b.x; });
      var total = l.reduce(function (t, it) { return t + it.w + 4; }, 0);
      rangees[bande] = !l.length ? [] : total <= sw - 4 ? [l] : [l.filter(function (it, i) { return i % 2 === 0; }), l.filter(function (it, i) { return i % 2 === 1; })];
    });
    s.style.paddingTop = rangees.haut.length * hauteurRangee + 'px';
    s.style.paddingBottom = rangees.bas.length * hauteurRangee + 'px';
    var y0 = cv.offsetTop, sh = s.clientHeight;
    this.svg.setAttribute('width', sw); this.svg.setAttribute('height', sh);
    ['haut', 'bas'].forEach(function (bande) {
      rangees[bande].forEach(function (l, r) {
      var g = 2, i;
      for (i = 0; i < l.length; i++) { l[i].g = Math.max(g, Math.min(sw - l[i].w - 2, l[i].x / self.W * cw - l[i].w / 2)); g = l[i].g + l[i].w + 4; }
      var d = sw - 2;
      for (i = l.length - 1; i >= 0; i--) { l[i].g = Math.max(2, Math.min(l[i].g, d - l[i].w)); d = l[i].g - 4; }
      // Rangée 0 : la plus proche du dessin
      var centre = bande === 'haut' ? y0 - (r + 0.5) * hauteurRangee : y0 + ch + (r + 0.5) * hauteurRangee;
      l.forEach(function (it) {
        var y = centre - it.h / 2;
        it.y = y;
        it.bouton.style.left = it.g + 'px'; it.bouton.style.top = y + 'px';
        var ax = it.g + it.w / 2, ay = bande === 'haut' ? y + it.h : y;
        var cx = it.cible[0] / self.W * cw, cy = y0 + it.cible[1] / self.H * ch;
        it.trait.setAttribute('x1', ax); it.trait.setAttribute('y1', ay); it.trait.setAttribute('x2', cx); it.trait.setAttribute('y2', cy);
        it.point.setAttribute('cx', cx); it.point.setAttribute('cy', cy);
      });
      });
    });
    this.items.forEach(function (it) {
      it.bouton.style.display = it.cache ? 'none' : '';
      it.trait.style.display = it.point.style.display = it.cache ? 'none' : '';
    });
    if (this.ouvert) this.positionnerBulle();
  };

  Legendes.prototype.ouvrirBulle = function (it) {
    if (this.ouvert) this.ouvert.bouton.setAttribute('aria-expanded', 'false');
    var b = this.bulle;
    b.textContent = '';
    var titre = document.createElement('strong'); titre.textContent = it.nom;
    var quoi = document.createElement('p'); quoi.textContent = it.quoi;
    var role = document.createElement('p'); var dans = document.createElement('b'); dans.textContent = 'Dans cette expérience : ';
    role.appendChild(dans); role.appendChild(document.createTextNode(it.role));
    b.appendChild(titre); b.appendChild(quoi); b.appendChild(role);
    b.hidden = false;
    it.bouton.setAttribute('aria-expanded', 'true');
    this.ouvert = it;
    this.positionnerBulle();
  };
  Legendes.prototype.positionnerBulle = function () {
    var it = this.ouvert, b = this.bulle, sw = this.scene.clientWidth;
    var bw = b.offsetWidth, bh = b.offsetHeight;
    var left = Math.max(4, Math.min(sw - bw - 4, it.g + it.w / 2 - bw / 2));
    var top = it.bande === 'haut' ? it.y + it.h + 6 : it.y - bh - 6;
    b.style.left = left + 'px'; b.style.top = top + 'px';
  };
  Legendes.prototype.fermerBulle = function () {
    if (this.ouvert) this.ouvert.bouton.setAttribute('aria-expanded', 'false');
    this.ouvert = null; this.bulle.hidden = true;
  };
  Legendes.prototype.detruire = function () {
    document.removeEventListener('click', this._clic);
    document.removeEventListener('keydown', this._touche, true);
    window.removeEventListener('resize', this._redim);
    if (this._obs) this._obs.disconnect();
    this.scene.parentNode.insertBefore(this.canvas, this.scene);
    this.scene.remove(); this.barre.remove();
  };
  return Legendes;
})();
