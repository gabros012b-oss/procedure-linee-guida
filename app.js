/* Procedure & Linee Guida – versione web (installabile su iPhone). Stessa logica dell'app Android. */
(function () {
  'use strict';

  // ---------- Fonti di ricerca (stessi siti dell'app Android) ----------
  const SOURCES = [
    { id: 'ITALIA', label: 'Enti italiani', icon: '🇮🇹', description: 'ISS/SNLG, Ministero della Salute, AIFA, AGENAS, FNOPI e società scientifiche italiane',
      sites: ['iss.it', 'salute.gov.it', 'aifa.gov.it', 'agenas.gov.it', 'fnopi.it', 'gavecelt.it', 'aniarti.it', 'simpios.it', 'aislec.it'], extra: '', english: false },
    { id: 'PROCEDURE', label: 'Procedure ospedali e ASL', icon: '🏥', description: 'Procedure e protocolli in PDF pubblicati da aziende sanitarie e regioni italiane',
      sites: [], extra: '(procedura OR protocollo OR istruzione operativa) filetype:pdf site:it', english: false },
    { id: 'INTERNAZIONALE', label: 'Linee guida internazionali', icon: '🌍', description: 'OMS, CDC, NICE, RNAO, ECDC, SIGN, Infusion Nurses Society',
      sites: ['who.int', 'cdc.gov', 'nice.org.uk', 'rnao.ca', 'ecdc.europa.eu', 'sign.ac.uk', 'ins1.org'], extra: '', english: true },
    { id: 'MEDICAZIONI', label: 'Lesioni e medicazioni', icon: '🩹', description: 'EPUAP, NPIAP, EWMA, Wounds International, IWGDF, AISLeC',
      sites: ['epuap.org', 'npiap.com', 'ewma.org', 'woundsinternational.com', 'iwgdf.org', 'aislec.it'], extra: '', english: true }
  ];

  const RECOMMENDED = [
    { label: 'Raccomandazione n. 1 – Potassio cloruro (KCl)', query: 'raccomandazione 1 uso concentrati KCl', source: 'ITALIA', match: ['raccomandazione', '1', 'kcl'] },
    { label: 'Raccomandazione n. 5 – Trasfusione, incompatibilità AB0 (agg. 2020)', query: 'raccomandazione 5 incompatibilità AB0', source: 'ITALIA', match: ['raccomandazione', '5'] },
    { label: 'Raccomandazione n. 7 – Errori in terapia farmacologica', query: 'raccomandazione 7 errori terapia farmacologica', source: 'ITALIA', match: ['raccomandazione', '7'] },
    { label: 'Raccomandazione n. 12 – Farmaci LASA', query: 'raccomandazione 12 farmaci look-alike sound-alike', source: 'ITALIA', match: ['raccomandazione', '12'] },
    { label: 'Raccomandazione n. 13 – Cadute', query: 'raccomandazione 13 caduta del paziente', source: 'ITALIA', match: ['raccomandazione', '13'] },
    { label: 'Raccomandazione n. 17 – Riconciliazione della terapia', query: 'raccomandazione 17 riconciliazione terapia farmacologica', source: 'ITALIA', match: ['raccomandazione', '17'] },
    { label: 'Raccomandazione n. 19 – Manipolazione forme orali solide', query: 'raccomandazione 19 manipolazione forme farmaceutiche orali solide', source: 'ITALIA', match: ['raccomandazione', '19'] },
    { label: 'GAVeCeLT – Raccomandazioni accessi venosi', query: 'raccomandazioni accessi venosi', source: 'ITALIA', match: ['gavecelt'] },
    { label: 'INS – Infusion Therapy Standards of Practice', query: 'Infusion Therapy Standards of Practice', source: 'INTERNAZIONALE', match: ['infusion', 'standards'] },
    { label: 'EPUAP/NPIAP/PPPIA – Guida rapida lesioni da pressione', query: 'prevention treatment pressure ulcers injuries quick reference guide', source: 'MEDICAZIONI', match: ['pressure'] },
    { label: 'OMS – Linee guida igiene delle mani', query: 'WHO guidelines on hand hygiene in health care', source: 'INTERNAZIONALE', match: ['hand', 'hygiene'] },
    { label: 'CDC – Prevenzione infezioni da catetere vescicale', query: 'guideline prevention catheter-associated urinary tract infections', source: 'INTERNAZIONALE', match: ['catheter', 'urinary'] },
    { label: 'Surviving Sepsis Campaign – Linee guida adulti', query: 'Surviving Sepsis Campaign international guidelines adults', source: 'INTERNAZIONALE', match: ['sepsis'] },
    { label: 'NEWS2 – National Early Warning Score', query: 'National Early Warning Score NEWS2 report', source: 'INTERNAZIONALE', match: ['news2'] }
  ];

  const DEFAULT_QUICK = ['Medicazione PICC', 'Medicazione CVC', 'Lavaggio midline', 'Sostituzione set infusionale', 'Flebite agocannula',
    'Lesione da pressione stadio 2', 'Prevenzione lesioni da pressione', 'Skin tear', 'Dermatite da incontinenza', 'Emocolture',
    'Urinocoltura da catetere', 'Prelievo EGA', 'Catetere vescicale', 'Farmaci SNG triturazione', 'Ipoglicemia', 'Eparina sottocute',
    'Potassio cloruro', 'Trasfusione emocomponenti', 'Ossigenoterapia saturazione target', 'NEWS2', 'Prevenzione cadute',
    'Delirium anziano', 'Disfagia screening', 'Contenzione', 'Isolamento Clostridioides difficile', 'Igiene delle mani'];

  const KINDS = [
    { id: 'AZIENDALE', label: 'Protocollo aziendale / PDTA', short: 'Aziendale', rank: 1 },
    { id: 'MINISTERO', label: 'Ministero della Salute', short: 'Ministero', rank: 2 },
    { id: 'SNLG', label: 'SNLG – Istituto Superiore di Sanità', short: 'SNLG-ISS', rank: 3 },
    { id: 'REGIONE', label: 'Regione / ASL / altro ospedale', short: 'Regione/ASL', rank: 4 },
    { id: 'SOCIETA', label: 'Società scientifica', short: 'Società sc.', rank: 5 },
    { id: 'INTERNAZIONALE', label: 'Linea guida internazionale', short: 'Internaz.', rank: 6 },
    { id: 'ALTRO', label: 'Altro documento', short: 'Altro', rank: 7 }
  ];
  const kindOf = id => KINDS.find(k => k.id === id) || KINDS[KINDS.length - 1];

  // ---------- Traduzione termini per le fonti in inglese ----------
  const TERMS = [
    ['emocoltur', 'blood culture'], ['emogas', 'arterial blood gas'], ['ega', 'arterial blood gas'], ['prelievo arterios', 'arterial puncture'],
    ['prelievo venos', 'venipuncture'], ['catetere vescical', 'urinary catheterization'], ['cateterismo', 'urinary catheterization'],
    ['cauti', 'catheter-associated urinary tract infection'], ['picc', 'peripherally inserted central catheter'], ['midline', 'midline catheter'],
    ['cvc', 'central venous catheter'], ['catetere venoso central', 'central venous catheter'], ['agocannula', 'peripheral intravenous catheter'],
    ['accesso venoso', 'vascular access devices'], ['flebit', 'phlebitis'], ['lesion', 'pressure ulcer'], ['decubit', 'pressure ulcer'],
    ['ldp', 'pressure ulcer'], ['piede diabetic', 'diabetic foot'], ['ulcera venos', 'venous leg ulcer'], ['ulcer', 'ulcer'],
    ['medicazion', 'wound dressing'], ['ferita', 'wound care'], ['ferite', 'wound care'], ['ustion', 'burns'],
    ['igiene delle mani', 'hand hygiene'], ['lavaggio mani', 'hand hygiene'], ['trasfusion', 'blood transfusion'],
    ['sondino', 'nasogastric tube'], ['sng', 'nasogastric tube'], ['peg', 'gastrostomy'], ['nutrizione enteral', 'enteral nutrition'],
    ['disfagi', 'dysphagia'], ['cadut', 'accidental falls prevention'], ['contenzion', 'physical restraint'], ['deliri', 'delirium'],
    ['dolore', 'pain management'], ['sepsi', 'sepsis'], ['insulin', 'insulin'], ['ipoglicem', 'hypoglycemia'],
    ['glicemi', 'blood glucose monitoring'], ['eparin', 'heparin'], ['anticoagul', 'anticoagulants'], ['tracheostom', 'tracheostomy'],
    ['aspirazione', 'airway suctioning'], ['ossigeno', 'oxygen therapy'], ['niv', 'noninvasive ventilation'],
    ['ventilazione non invasiva', 'noninvasive ventilation'], ['rianimazion', 'cardiopulmonary resuscitation'], ['bls', 'basic life support'],
    ['isolamento', 'patient isolation precautions'], ['clostridi', 'Clostridioides difficile'], ['mrsa', 'MRSA'], ['stomi', 'ostomy care'],
    ['stipsi', 'constipation'], ['incontinenz', 'incontinence'], ['dimission', 'patient discharge'],
    ['riconciliazion', 'medication reconciliation'], ['errori di terapia', 'medication errors'],
    ['identificazione del paziente', 'patient identification'], ['ictus', 'stroke'], ['scompenso', 'heart failure'],
    ['terapia endovenosa', 'intravenous therapy'], ['infusion', 'infusion therapy'], ['emogasanalisi', 'arterial blood gas'],
    ['skin tear', 'skin tears'], ['lacerazion', 'skin tears'], ['dermatite', 'incontinence-associated dermatitis'],
    ['set infusional', 'administration set replacement'], ['lavaggio', 'catheter flushing'], ['urinocoltur', 'urine culture'],
    ['potassio', 'potassium chloride'], ['kcl', 'potassium chloride'], ['news2', 'NEWS2 early warning score'],
    ['saturazion', 'oxygen saturation target'], ['emocomponent', 'blood transfusion'], ['sottocute', 'subcutaneous injection'],
    ['triturazion', 'crushing tablets enteral tube'], ['frantumazion', 'crushing tablets enteral tube'], ['schiuma', 'foam dressing'],
    ['idrocolloid', 'hydrocolloid dressing'], ['alginat', 'alginate dressing'], ['idrofibr', 'hydrofiber dressing'],
    ['argento', 'silver dressing'], ['idrogel', 'hydrogel'], ['film', 'transparent film dressing'],
    ['pressione negativa', 'negative pressure wound therapy'], ['npwt', 'negative pressure wound therapy'],
    ['sbrigliamento', 'debridement'], ['escara', 'eschar'], ['essudat', 'wound exudate'], ['biofilm', 'biofilm'],
    ['clorexidin', 'chlorhexidine'], ['prevenzione', 'prevention']
  ];
  const STAGE_WORDS = { primo: 1, secondo: 2, terzo: 3, quarto: 4, '1': 1, '2': 2, '3': 3, '4': 4, i: 1, ii: 2, iii: 3, iv: 4 };

  function stageOf(q) {
    const m1 = /(primo|secondo|terzo|quarto|[1-4])\s*°?\s*(stadio|grado)/.exec(q);
    const m2 = /(stadio|grado)\s*(iv|iii|ii|i|[1-4])\b/.exec(q);
    const word = m1 ? m1[1] : (m2 ? m2[2] : null);
    const n = word && STAGE_WORDS[word];
    return n ? 'stage ' + n : null;
  }

  function toEnglish(query) {
    const q = ' ' + query.toLowerCase().trim() + ' ';
    let found = [];
    TERMS.forEach(([it, en]) => { if (q.includes(' ' + it) && !found.includes(en)) found.push(en); });
    if (found.length > 1) found = found.filter(t => t !== 'ulcer');
    if (found.length === 1 && found[0] === 'prevention') found = [];
    const st = stageOf(q);
    if (st) {
      if (!found.some(t => /ulcer|wound|burn/.test(t))) found.push('pressure ulcer');
      found.push(st);
    }
    return found.length ? found.join(' ') : query.trim();
  }

  function googleUrl(source, query, translate) {
    const q = (source.english && translate) ? toEnglish(query) : query.trim();
    const siteFilter = source.sites.length ? '(' + source.sites.map(s => 'site:' + s).join(' OR ') + ')' : '';
    const full = [q, source.extra, siteFilter].filter(Boolean).join(' ');
    return 'https://www.google.com/search?hl=it&q=' + encodeURIComponent(full);
  }

  // ---------- Parole e snippet (come nell'app Android) ----------
  const STOP = new Set(['di', 'a', 'da', 'in', 'con', 'su', 'per', 'tra', 'fra', 'il', 'lo', 'la', 'i', 'gli', 'le', 'un', 'una', 'uno', 'e', 'ed', 'o',
    'del', 'della', 'dei', 'delle', 'degli', 'dello', 'nel', 'nella', 'nei', 'al', 'alla', 'ai', 'alle', 'come', 'cosa', 'quando', 'che']);
  const significantWords = q => q.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(w => w.length >= 2 && !STOP.has(w));
  const stemOf = w => (w.length > 5 ? w.slice(0, -1) : w);

  function snippetParts(text, stems) {
    const lower = text.toLowerCase();
    let first = Math.min(...stems.map(s => lower.indexOf(s)).filter(i => i >= 0));
    if (!isFinite(first)) first = 0;
    const start = Math.max(0, first - 60), end = Math.min(text.length, first + 100);
    const win = text.slice(start, end), wl = win.toLowerCase();
    const parts = [];
    if (start > 0) parts.push({ t: '…' });
    let i = 0, buf = '';
    while (i < win.length) {
      const stem = stems.find(s => s && wl.startsWith(s, i));
      if (stem) {
        if (buf) { parts.push({ t: buf }); buf = ''; }
        parts.push({ t: win.slice(i, i + stem.length), mark: true });
        i += stem.length;
      } else {
        const c = win[i];
        buf += (c === '\n' || c === '\r') ? ' ' : c;
        i++;
      }
    }
    if (buf) parts.push({ t: buf });
    if (end < text.length) parts.push({ t: '…' });
    return parts;
  }

  // ---------- Archivio (IndexedDB) ----------
  let dbPromise = null;
  function db() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve, reject) => {
        const req = indexedDB.open('linee_guida_web', 1);
        req.onupgradeneeded = () => req.result.createObjectStore('docs', { keyPath: 'id' });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    return dbPromise;
  }
  async function tx(mode, fn) {
    const d = await db();
    return new Promise((resolve, reject) => {
      const t = d.transaction('docs', mode);
      const store = t.objectStore('docs');
      const result = fn(store);
      t.oncomplete = () => resolve(result && result.result !== undefined ? result.result : undefined);
      t.onerror = () => reject(t.error);
    });
  }
  const allRecords = () => tx('readonly', s => s.getAll());
  const putRecord = rec => tx('readwrite', s => s.put(rec));
  const deleteRecord = id => tx('readwrite', s => s.delete(id));

  let docs = [];        // record senza blob (per le liste)
  let lastHits = [];

  async function loadDocs() {
    const all = (await allRecords()) || [];
    docs = all.map(r => ({ ...r, blob: undefined })).sort((a, b) =>
      kindOf(a.kind).rank - kindOf(b.kind).rank || b.year - a.year || a.title.toLowerCase().localeCompare(b.title.toLowerCase()));
    updateCounts();
  }

  function searchArchive(query) {
    const words = significantWords(query);
    if (!words.length) return [];
    const stems = words.map(stemOf);
    const out = [];
    for (const d of docs) {
      const matching = [];
      let count = 0;
      (d.pages || []).forEach((text, i) => {
        const lower = text.toLowerCase();
        if (stems.every(s => lower.includes(s))) {
          count++;
          if (matching.length < 4) matching.push({ page: i + 1, parts: snippetParts(text, stems) });
        }
      });
      const titleMatch = stems.every(s => (d.title + ' ' + d.issuer).toLowerCase().includes(s));
      if (count > 0 || titleMatch) out.push({ doc: d, hits: matching, total: count });
    }
    return out.sort((a, b) => kindOf(a.doc.kind).rank - kindOf(b.doc.kind).rank || b.total - a.total);
  }

  async function sha256Hex(buffer) {
    const digest = await crypto.subtle.digest('SHA-256', buffer);
    return [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Estrae il testo di ogni pagina con pdf.js
  async function pdfInfo(arrayBuffer) {
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer.slice(0) }).promise;
    const pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      pages.push(content.items.map(it => it.str).join(' ').replace(/\s+/g, ' ').trim());
    }
    return { pageCount: pdf.numPages, pages };
  }

  // ---------- Stato ----------
  let tab = 'cerca';
  let activeQuery = '', activeSource = 'ARCHIVIO', activeTranslate = true;
  let pubState = { status: 'idle' };
  let quick = loadQuick();

  function loadQuick() {
    try { const s = localStorage.getItem('domande_rapide'); return s ? JSON.parse(s) : DEFAULT_QUICK.slice(); } catch (e) { return DEFAULT_QUICK.slice(); }
  }
  function saveQuick() { localStorage.setItem('domande_rapide', JSON.stringify(quick)); }

  // ---------- Utilità DOM ----------
  const $ = id => document.getElementById(id);
  function el(tag, props, children) {
    const n = document.createElement(tag);
    if (props) for (const k in props) {
      if (k === 'class') n.className = props[k];
      else if (k === 'text') n.textContent = props[k];
      else if (k === 'on') for (const ev in props.on) n.addEventListener(ev, props.on[ev]);
      else if (k in n) n[k] = props[k];
      else n.setAttribute(k, props[k]);
    }
    (children || []).forEach(c => n.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return n;
  }
  function toast(message) {
    openDialog(el('div', null, [
      el('p', { text: message, style: 'white-space:pre-line' }),
      el('div', { class: 'actions' }, [el('button', { class: 'primary', text: 'OK', on: { click: closeDialog } })])
    ]));
  }
  function openDialog(content) {
    const box = $('dialog');
    box.replaceChildren(content);
    $('overlay').classList.remove('hidden');
  }
  function closeDialog() { $('overlay').classList.add('hidden'); $('dialog').replaceChildren(); }
  function updateCounts() { $('archCount').textContent = '(' + docs.length + ')'; }

  // ---------- Cerca ----------
  function runSearch(text, forcedSource, translate = true) {
    const q = text.trim();
    if (!q) return;
    $('q').value = q;
    activeQuery = q;
    activeTranslate = translate;
    setTab('cerca');
    const hits = searchArchive(q);
    lastHits = hits;
    activeSource = forcedSource || (hits.length ? 'ARCHIVIO' : 'ITALIA');
    if (forcedSource) activeSource = forcedSource;
    renderResults();
    const en = translate ? toEnglish(q) : q;
    pubState = { status: 'loading', terms: en };
    renderResults();
    pubmedSearch(en).then(items => { pubState = { status: 'done', terms: en, items }; renderResults(); })
      .catch(e => { pubState = { status: 'failed', message: e.message }; renderResults(); });
  }

  function renderResults() {
    $('welcome').classList.add('hidden');
    $('results').classList.remove('hidden');
    const chips = $('sourceChips');
    chips.replaceChildren(
      chipBtn('📚 Archivio (' + lastHits.length + ')', 'ARCHIVIO'),
      ...SOURCES.map(s => chipBtn(s.icon + ' ' + s.label, s.id)),
      chipBtn('📖 PubMed' + (pubState.status === 'done' ? ' (' + pubState.items.length + ')' : ''), 'PUBMED')
    );
    const body = $('resultBody');
    body.replaceChildren();
    if (activeSource === 'ARCHIVIO') body.append(...renderLocal());
    else if (activeSource === 'PUBMED') body.append(...renderPubMed());
    else body.append(...renderSourcePane(SOURCES.find(s => s.id === activeSource)));
  }

  function chipBtn(label, id) {
    return el('button', { class: 'chip' + (activeSource === id ? ' on' : ''), text: label, on: { click: () => { activeSource = id; renderResults(); } } });
  }

  function renderLocal() {
    if (!docs.length) return [el('div', { class: 'card info' }, [el('h3', { text: 'Il tuo archivio è vuoto' }),
      el('div', { text: 'Cerca nelle altre schede e salva i PDF che trovi, oppure aggiungi i protocolli del tuo ospedale dalla scheda Archivio.' })])];
    if (!lastHits.length) return [el('div', { class: 'empty', text: 'Nessun documento dell\'archivio contiene «' + activeQuery + '». Prova le altre schede.' })];
    return lastHits.map(h => el('div', { class: 'card' }, [
      el('div', null, [el('span', { class: 'kind', text: kindOf(h.doc.kind).short }), el('span', { class: 'muted', text: ' ' + [h.doc.issuer, h.doc.year > 0 ? h.doc.year : ''].filter(Boolean).join(' · ') })]),
      el('div', { style: 'font-weight:700;margin:6px 0;cursor:pointer', text: h.doc.title, on: { click: () => openViewer(h.doc.id, h.hits[0] ? h.hits[0].page : 1) } }),
      ...(h.hits.length ? [] : [el('div', { class: 'muted', text: 'Corrisponde nel titolo' })]),
      ...h.hits.map(hit => el('div', { class: 'hit', on: { click: () => openViewer(h.doc.id, hit.page) } }, [
        el('b', { class: 'pg', text: 'pag. ' + hit.page }),
        el('span', null, hit.parts.map(p => p.mark ? el('mark', { text: p.t }) : document.createTextNode(p.t)))
      ])),
      ...(h.total > h.hits.length ? [el('div', { class: 'muted', text: '+ altre ' + (h.total - h.hits.length) + ' pagine' })] : [])
    ]));
  }

  function renderSourcePane(source) {
    const url = googleUrl(source, activeQuery, activeTranslate);
    const note = source.english && activeTranslate ? ' · cercato come: ' + toEnglish(activeQuery) : '';
    return [
      el('div', { class: 'card' }, [
        el('div', { class: 'muted', text: source.description + note }),
        el('button', { class: 'primary', style: 'margin-top:10px;width:100%', text: 'Apri ricerca su ' + source.label, on: { click: () => window.open(url, '_blank', 'noopener') } }),
        el('div', { class: 'muted', style: 'margin-top:8px', text: 'Si apre in una nuova scheda. Se trovi un PDF ufficiale, scaricalo e salvalo in Archivio con «+ Aggiungi PDF».' })
      ])
    ];
  }

  function renderPubMed() {
    if (pubState.status === 'loading') return [el('div', { class: 'empty', text: 'Cerco linee guida su PubMed: «' + pubState.terms + '»' })];
    if (pubState.status === 'failed') return [el('div', { class: 'card warn', text: 'PubMed non raggiungibile: ' + pubState.message + '. Controlla la connessione.' })];
    if (pubState.status !== 'done') return [];
    const out = [el('div', { class: 'muted', text: 'Cercato come «' + pubState.terms + '» · solo linee guida e consensus degli ultimi 10 anni.' })];
    if (!pubState.items.length) out.push(el('div', { class: 'empty', text: 'Nessuna linea guida trovata. Prova a scrivere il termine in inglese.' }));
    pubState.items.forEach(it => out.push(el('div', { class: 'card', style: 'cursor:pointer', on: { click: () => window.open(it.url, '_blank', 'noopener') } }, [
      el('div', { style: 'font-weight:700', text: it.title }),
      el('div', { class: 'muted', text: it.journal + ' · ' + it.date }),
      ...(it.types.length ? [el('div', { style: 'color:var(--primary);font-size:12px', text: it.types.join(' · ') })] : [])
    ])));
    return out;
  }

  async function pubmedSearch(englishTerms) {
    const year = new Date().getFullYear() - 10;
    const term = '(' + englishTerms + ') AND (guideline[pt] OR practice guideline[pt] OR consensus development conference[pt]) AND ("' + year + '"[dp] : "3000"[dp])';
    const base = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
    const s = await fetch(base + 'esearch.fcgi?db=pubmed&retmode=json&retmax=15&sort=relevance&tool=ProcedureInfermieristiche&term=' + encodeURIComponent(term)).then(r => r.json());
    const ids = s.esearchresult.idlist;
    if (!ids.length) return [];
    const sum = await fetch(base + 'esummary.fcgi?db=pubmed&retmode=json&tool=ProcedureInfermieristiche&id=' + ids.join(',')).then(r => r.json());
    return ids.map(id => {
      const o = sum.result[id];
      return { url: 'https://pubmed.ncbi.nlm.nih.gov/' + id + '/', title: (o.title || '').replace(/<[^>]+>/g, '').trim(),
        journal: o.fulljournalname || o.source || '', date: o.pubdate || '', types: (o.pubtype || []).filter(t => /Guideline|Consensus/.test(t)) };
    });
  }

  // ---------- Domande rapide ----------
  function renderQuick() {
    const chips = $('quickChips');
    chips.replaceChildren();
    const editing = !$('quickEdit').classList.contains('hidden');
    quick.forEach(q => chips.appendChild(el('button', { class: 'chip', text: editing ? q + '  ✕' : q,
      on: { click: () => { if (editing) { quick = quick.filter(x => x !== q); saveQuick(); renderQuick(); } else runSearch(q); } } })));
  }

  // ---------- Archivio: lista ----------
  function renderRecommended() {
    const box = $('recommended');
    box.replaceChildren(...RECOMMENDED.map(r => {
      const present = docs.some(d => r.match.every(w => d.title.toLowerCase().includes(w)));
      return el('div', { class: 'hit', style: 'align-items:center' }, [
        el('span', { style: 'flex:1', text: (present ? '✅ ' : '• ') + r.label }),
        ...(present ? [] : [el('button', { class: 'ghost', text: 'Cerca', on: { click: () => runSearch(r.query, r.source, false) } })])
      ]);
    }));
  }

  function renderDocs() {
    const list = $('docList');
    list.replaceChildren();
    if (!docs.length) list.append(el('div', { class: 'empty', text: 'Ancora nessun documento. Tocca «+ Aggiungi PDF».' }));
    const thisYear = new Date().getFullYear();
    docs.forEach(d => {
      list.append(el('div', { class: 'card' }, [
        el('div', null, [el('span', { class: 'kind', text: kindOf(d.kind).short }), el('span', { class: 'muted', text: '  ' + (d.year > 0 ? 'Anno ' + d.year : 'Anno non indicato') })]),
        el('div', { style: 'font-weight:700;margin-top:6px', text: d.title }),
        el('div', { style: 'font-size:14px', text: d.issuer }),
        el('div', { class: 'muted', text: d.pageCount + ' pagine · testo ricercabile su ' + (d.textPages || 0) }),
        ...((d.textPages || 0) === 0 ? [el('div', { class: 'warn', text: '⚠️ PDF scansionato: si legge ma il testo non è ricercabile' })] : []),
        ...(d.year > 0 && d.year <= thisYear - 6 ? [el('div', { class: 'warn', text: 'Documento di più di 5 anni: controlla che non ne esista una versione aggiornata.' })] : []),
        el('div', { style: 'display:flex;flex-wrap:wrap;gap:4px;margin-top:6px' }, [
          el('button', { class: 'ghost', text: 'Apri', on: { click: () => openViewer(d.id, 1) } }),
          el('button', { class: 'ghost', text: 'Modifica', on: { click: () => editDoc(d) } }),
          ...(d.sourceUrl ? [el('button', { class: 'ghost', text: 'Fonte', on: { click: () => window.open(d.sourceUrl, '_blank', 'noopener') } })] : []),
          el('button', { class: 'danger', text: 'Elimina', on: { click: () => deleteDoc(d) } })
        ])
      ]));
    });
  }

  function setTab(t) {
    tab = t;
    $('viewCerca').classList.toggle('hidden', t !== 'cerca');
    $('viewArchivio').classList.toggle('hidden', t !== 'archivio');
    $('tabCerca').classList.toggle('active', t === 'cerca');
    $('tabArchivio').classList.toggle('active', t === 'archivio');
    $('fab').classList.toggle('hidden', t !== 'archivio');
    if (t === 'archivio') { renderRecommended(); renderDocs(); }
    $('archiveAdvice').classList.toggle('hidden', docs.length > 0);
  }

  // ---------- Aggiunta / modifica documenti ----------
  function metaForm(initial, onSave, confirmLabel, info) {
    const f = {
      title: el('input', { value: initial.title || '' }),
      issuer: el('input', { value: initial.issuer || '' }),
      year: el('input', { value: initial.year > 0 ? String(initial.year) : '', inputmode: 'numeric', maxLength: 4 }),
      kind: el('select', null, KINDS.map(k => el('option', { value: k.id, text: k.label }))),
      src: el('input', { value: initial.sourceUrl || '', placeholder: 'https://…' })
    };
    f.kind.value = initial.kind || 'AZIENDALE';
    return el('div', null, [
      el('h2', { text: initial.heading || 'Documento' }),
      ...(info ? [el('div', { class: 'muted', text: info })] : []),
      el('label', { text: 'Titolo' }), f.title,
      el('label', { text: 'Ente / reparto che lo ha emesso' }), f.issuer,
      el('label', { text: 'Anno di pubblicazione o revisione' }), f.year,
      el('label', { text: 'Tipo' }), f.kind,
      el('label', { text: 'Link alla fonte (facoltativo)' }), f.src,
      el('div', { class: 'actions' }, [
        el('button', { class: 'ghost', text: 'Annulla', on: { click: closeDialog } }),
        el('button', { class: 'primary', text: confirmLabel, on: { click: () => {
          const year = parseInt(f.year.value, 10) || 0;
          if (!f.title.value.trim()) return toast('Inserisci un titolo.');
          if (f.year.value && (year < 1950 || year > new Date().getFullYear() + 1)) return toast('Anno non valido.');
          onSave({ title: f.title.value.trim(), issuer: f.issuer.value.trim() || 'Non indicato', year, kind: f.kind.value, sourceUrl: f.src.value.trim() || null });
        } } })
      ])
    ]);
  }

  function guessFromUrl(url) {
    if (!url) return null;
    let host; try { host = new URL(url).hostname.toLowerCase(); } catch (e) { return null; }
    const map = [['salute.gov.it', 'MINISTERO', 'Ministero della Salute'], ['iss.it', 'SNLG', 'Istituto Superiore di Sanità'],
      ['aifa.gov.it', 'MINISTERO', 'AIFA'], ['agenas.gov.it', 'MINISTERO', 'AGENAS'], ['gavecelt.it', 'SOCIETA', 'GAVeCeLT'],
      ['aislec.it', 'SOCIETA', 'AISLeC'], ['aniarti.it', 'SOCIETA', 'ANIARTI'], ['simpios.it', 'SOCIETA', 'SIMPIOS'], ['fnopi.it', 'SOCIETA', 'FNOPI'],
      ['who.int', 'INTERNAZIONALE', 'OMS / WHO'], ['cdc.gov', 'INTERNAZIONALE', 'CDC'], ['nice.org.uk', 'INTERNAZIONALE', 'NICE'],
      ['rnao.ca', 'INTERNAZIONALE', 'RNAO'], ['ecdc.europa.eu', 'INTERNAZIONALE', 'ECDC'], ['epuap.org', 'INTERNAZIONALE', 'EPUAP'],
      ['npiap.com', 'INTERNAZIONALE', 'NPIAP'], ['ewma.org', 'INTERNAZIONALE', 'EWMA'], ['iwgdf.org', 'INTERNAZIONALE', 'IWGDF']];
    const hit = map.find(([h]) => host.endsWith(h));
    if (hit) return { kind: hit[1], issuer: hit[2] };
    if (/regione|asl|asst|ausl|sanita|ospedale|aou/.test(host)) return { kind: 'REGIONE', issuer: '' };
    return null;
  }

  function addPdfDialog() {
    const fileInput = el('input', { type: 'file', accept: 'application/pdf,.pdf', class: 'hidden' });
    fileInput.addEventListener('change', () => { const f = fileInput.files[0]; if (f) importFile(f, f.name.replace(/\.pdf$/i, ''), null); });
    const urlInput = el('input', { placeholder: 'https://…/documento.pdf', type: 'url' });
    openDialog(el('div', null, [
      el('h2', { text: 'Aggiungi un documento' }),
      el('div', { class: 'muted', text: 'Il PDF viene salvato sul dispositivo e il suo testo diventa ricercabile, anche senza internet.' }),
      fileInput,
      el('button', { class: 'outline', text: '📁 Scegli un PDF dal telefono (File)', on: { click: () => fileInput.click() } }),
      el('label', { text: 'Oppure scarica da un link' }), urlInput,
      el('div', { class: 'muted', style: 'margin-top:6px', text: 'Il download da link funziona solo se il sito lo consente. Se non funziona, scarica il PDF e sceglilo con il pulsante sopra.' }),
      el('div', { class: 'actions' }, [
        el('button', { class: 'ghost', text: 'Chiudi', on: { click: closeDialog } }),
        el('button', { class: 'primary', text: 'Scarica', on: { click: () => downloadUrl(urlInput.value.trim()) } })
      ])
    ]));
  }

  async function downloadUrl(url) {
    if (!/^https?:\/\//.test(url)) return toast('Inserisci un link che inizia con https://');
    closeDialog();
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('Il sito ha risposto con errore ' + r.status);
      const buf = await r.arrayBuffer();
      const name = decodeURIComponent(new URL(url).pathname.split('/').pop() || 'Documento').replace(/\.pdf$/i, '').replace(/[_-]/g, ' ');
      await importBuffer(buf, name, url);
    } catch (e) {
      toast('Download non riuscito: ' + e.message + '\n\nScarica il PDF dal sito e sceglilo con «Scegli un PDF dal telefono».');
    }
  }

  async function importFile(file, name, url) {
    try {
      await importBuffer(await file.arrayBuffer(), name.replace(/[_-]/g, ' ').trim() || 'Documento', url);
    } catch (e) { toast('Importazione non riuscita: ' + e.message); }
  }

  async function importBuffer(buf, suggestedTitle, sourceUrl) {
    const head = new Uint8Array(buf.slice(0, 4));
    if (String.fromCharCode(...head) !== '%PDF') return toast('Il file non è un PDF.');
    busy('Lettura del documento...');
    try {
      const id = await sha256Hex(buf);
      const existing = docs.find(d => d.id === id);
      if (existing) { busy(null); return toast('Questo documento è già nel tuo archivio:\n«' + existing.title + '»'); }
      const info = await pdfInfo(buf);
      busy(null);
      const guess = guessFromUrl(sourceUrl);
      openDialog(metaForm({ heading: 'Salva nell\'archivio', title: suggestedTitle, issuer: guess ? guess.issuer : '', kind: guess ? guess.kind : 'AZIENDALE', sourceUrl },
        async meta => {
          closeDialog();
          const textPages = info.pages.filter(p => p.length > 30).length;
          await putRecord({ id, ...meta, addedAt: Date.now(), pageCount: info.pageCount, textPages, pages: info.pages, blob: new Blob([buf], { type: 'application/pdf' }) });
          await loadDocs();
          renderDocs(); renderRecommended();
          toast(textPages === 0 ? 'Salvato «' + meta.title + '».\n\n⚠️ Sembra un PDF scansionato: il testo non è ricercabile.'
            : 'Salvato «' + meta.title + '»: ' + info.pageCount + ' pagine, testo ricercabile su ' + textPages + '.');
        }, 'Salva', info.pageCount + ' pagine'));
    } catch (e) {
      busy(null);
      toast('Impossibile leggere il PDF: ' + e.message);
    }
  }

  function busy(text) {
    if (!text) return closeDialog();
    openDialog(el('div', { class: 'empty', text }));
  }

  function editDoc(d) {
    openDialog(metaForm({ heading: 'Modifica documento', ...d }, async meta => {
      closeDialog();
      const full = await getFull(d.id);
      await putRecord({ ...full, ...meta });
      await loadDocs(); renderDocs(); renderRecommended();
    }, 'Salva'));
  }

  function deleteDoc(d) {
    openDialog(el('div', null, [
      el('h2', { text: 'Eliminare il documento?' }),
      el('p', { text: '«' + d.title + '» verrà tolto dall\'archivio e cancellato dal dispositivo.' }),
      el('div', { class: 'actions' }, [
        el('button', { class: 'ghost', text: 'Annulla', on: { click: closeDialog } }),
        el('button', { class: 'danger', text: 'Elimina', on: { click: async () => {
          closeDialog(); await deleteRecord(d.id); await loadDocs(); renderDocs(); renderRecommended();
        } } })
      ])
    ]));
  }

  async function getFull(id) {
    return tx('readonly', s => s.get(id)).then(r => r);
  }

  // ---------- Visualizzatore PDF ----------
  let viewerDoc = null, viewerPage = 1, viewerPdf = null;

  async function openViewer(id, page) {
    const rec = await getFull(id);
    if (!rec || !rec.blob) return toast('Documento non trovato.');
    viewerDoc = rec;
    viewerPage = Math.max(1, page || 1);
    $('vTitle').textContent = rec.title;
    $('vSub').textContent = rec.issuer;
    $('viewer').classList.remove('hidden');
    viewerPdf = await pdfjsLib.getDocument({ data: await rec.blob.arrayBuffer() }).promise;
    renderPage();
  }

  async function renderPage() {
    if (!viewerPdf) return;
    const n = viewerPdf.numPages;
    viewerPage = Math.min(Math.max(1, viewerPage), n);
    const page = await viewerPdf.getPage(viewerPage);
    const canvas = $('vCanvas');
    const wanted = Math.min(window.innerWidth - 16, 900);
    const base = page.getViewport({ scale: 1 });
    const scale = (wanted / base.width) * (window.devicePixelRatio > 1 ? 1.5 : 1.2);
    const vp = page.getViewport({ scale });
    canvas.width = vp.width; canvas.height = vp.height;
    canvas.style.width = (vp.width / (window.devicePixelRatio > 1 ? 1.5 : 1.2)) + 'px';
    await page.render({ canvasContext: canvas.getContext('2d'), viewport: vp }).promise;
    $('vPage').textContent = 'Pag. ' + viewerPage + ' / ' + n;
    $('vPrev').disabled = viewerPage <= 1;
    $('vNext').disabled = viewerPage >= n;
  }

  function closeViewer() { $('viewer').classList.add('hidden'); viewerPdf = null; viewerDoc = null; }

  // ---------- Eventi ----------
  $('tabCerca').onclick = () => setTab('cerca');
  $('tabArchivio').onclick = () => setTab('archivio');
  $('go').onclick = () => runSearch($('q').value);
  $('q').addEventListener('keydown', e => { if (e.key === 'Enter') runSearch($('q').value); });
  $('q').addEventListener('input', e => { if (!e.target.value.trim()) { activeQuery = ''; $('results').classList.add('hidden'); $('welcome').classList.remove('hidden'); } });
  $('editQuick').onclick = () => { const h = $('quickEdit'); h.classList.toggle('hidden'); $('editQuick').textContent = h.classList.contains('hidden') ? 'Modifica' : 'Fatto'; renderQuick(); };
  $('addQuick').onclick = () => { const v = $('newQuick').value.trim(); if (v && !quick.includes(v)) { quick.push(v); saveQuick(); } $('newQuick').value = ''; renderQuick(); };
  $('resetQuick').onclick = () => { quick = DEFAULT_QUICK.slice(); saveQuick(); renderQuick(); };
  $('fab').onclick = addPdfDialog;
  $('overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeDialog(); });
  $('vClose').onclick = closeViewer;
  $('vPrev').onclick = () => { viewerPage--; renderPage(); };
  $('vNext').onclick = () => { viewerPage++; renderPage(); };

  // ---------- Avvio ----------
  if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = 'vendor/pdf.worker.min.js';
  renderQuick();
  loadDocs().then(() => setTab('cerca'));
})();
