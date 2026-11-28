// Hibridni asistent za interventnizakon.org:
// 1) Najprej kliče /api/chat (Cloudflare Worker -> Gemini Free Tier)
// 2) Če kvota poide ali na localhostu brez API ključa, takoj odgovori iz preverjene lokalne baze ZIURS

(() => {
  const STARTERS = [
    'Kaj je socialna kapica pri 7.500 €?',
    'Kaj se zgodi z normiranci?',
    'Kaj prinaša zakon za upokojence in 1.020 ur?',
    'Kaj je z dobički v zdravstvu?',
    'Koliko zakon stane proračun?',
  ];

  // Local verified fallback knowledge base (0 € cost, 0 % hallucinations)
  const LOCAL_KB = [
    {
      keys: ['kapic', '7500', '7.500', 'plač', 'bruto', 'neto', 'olajšav'],
      answer: (q) => {
        const num = extractNumber(q);
        if (num && num >= 1400 && num <= 30000) {
          if (num <= 7500) {
            return `Pri mesečni plači **${fmt(num)} € bruto** socialna kapica (meja 7.500 €) **ne prinese nobene spremembe** (0 € razlike). Kapica zajame zgornjih ~1,2 % zaposlenih (~11.000–13.750 od ~940.000). Podroben izračun za vašo plačo in primerjavo z dvigom splošne olajšave preverite v kalkulatorju **Moj izračun → Plača**.`;
          }
          const excess = num - 7500;
          const empSave = excess * 0.171;
          const delNet = excess * 0.231 * 0.5;
          const stateLoss = empSave + delNet;
          return `Pri **${fmt(num)} € bruto** (${fmt(excess)} € nad kapico 7.500 €) delavec prejme približno **+${fmt(delNet)} €/mes** (+${fmt(delNet * 12)} €/leto) več neto plače, delodajalec prihrani **${fmt(empSave)} €/mes**, neto izpad javnih financ pa znaša **${fmt(stateLoss)} €/mes**. ZPIZ in ZZZS nosita celoten izpad prispevkov (ocena Fiskalnega sveta za celo državo: 265 mio €/leto).`;
        }
        return 'Socialna (razvojna) kapica (14. člen ZIURS) omeji plačevanje socialnih prispevkov pri **7.500 € bruto mesečno** (dohodnina 50 % ostane). Zajame zgornjih **~1,2 % zaposlenih** (~11.000–13.750 oseb), povzroči **265 mio €** letnega izpada za ZPIZ in ZZZS ter razbremeni predvsem visoke plače (~60 % prihranka dobi delodajalec, ~40 % delavec).';
      },
    },
    {
      keys: ['normir', 's.p', 'sp ', 'popoldan', 'začetnik', '145.a', 'kmet'],
      answer: () =>
        'Pri **normirancih** ZIURS dviguje meje na **150.000 €** (polni s.p., 5 mes. zavarovanja namesto 9) in **70.000 €** (popoldanski), z 80 % odhodki do 100.000 € / 50.000 € in enotno 20 % stopnjo. Polni normiranci do 60.000 € pri davku dobijo **0 € razlike**; nad 60.000 € pa močno padeta tako davek kot prihodnji prispevki (in s tem pokojninska osnova). Za mikro s.p. in kmete pod **17.783 € prihodkov** uvaja 24-mesečno nižjo osnovo (~307 €/mes prispevkov namesto ~693 €).',
    },
    {
      keys: ['1020', '1.020', 'občasn', 'zutd'],
      answer: () =>
        'ZIURS **ne spreminja** Zakona o urejanju trga dela (ZUTD) — pogodba za začasno in občasno delo upokojencev (**do 1.020 ur/leto** ob 100 % pokojnini) ostaja povsem enaka kot danes. Novost ZIURS je, da se lahko **starostni** upokojenec po novem **redno zaposli ali odpre s.p. brez omejitve ur** in ohrani 100 % pokojnine. Občasno delo po ZUTD pa ostaja edina izbira za **predčasne upokojence** in boljša za prejemnike zagotovljene pokojnine.',
    },
    {
      keys: ['pokojnin', 'upokoj', '119.a', 'zdr-1', 'prisiln', '100 %', '100%'],
      answer: () =>
        'ZIURS na področju pokojnin prinaša: (1) **100 % starostne pokojnine ob polni plači** (strošek ZPIZ: **257 mio €/leto**; konec 2025 je na 40 %/20 % že delalo **24.440 oseb**), a brez 3 % bonusa, brez zagotovljene pokojnine in z ustavitvijo pri bolniški nad 30 dni; (2) **ukinitev 1 % prispevka za dolgotrajno oskrbo** (+10–15 €/mes); ter (3) novi **119.a člen ZDR-1**, po katerem pogodba o zaposlitvi preneha po samem zakonu ob izpolnitvi pogojev za starostno pokojnino, če se delodajalec ne strinja z nadaljevanjem.',
    },
    {
      keys: ['dolgotrajn', 'oskrb', 'zdosk', '1 %'],
      answer: () =>
        'ZIURS (22.–23. člen) **ukinja 1 % prispevek za dolgotrajno oskrbo od pokojnin** (prihranek ~10 €/mes pri 1.000 € pokojnine), za **popoldanski s.p.** ter za avtorske/podjemne pogodbe, če je 2 % že plačanih. Blagajna za dolgotrajno oskrbo (ZZZS) s tem izgubi **81 mio € letno** (~74 mio € pri upokojencih).',
    },
    {
      keys: ['dobič', 'koncesion', 'zdravst', 'dvoživk', 'zzdej', 'regres', 'zzzs', '53.b'],
      answer: () =>
        'V zdravstvu ZIURS naredi troje: (1) **27. člen** črta obveznost nepridobitnosti koncesionarjev iz 3. člena ZZDej, kar znova omogoča **prosto izplačevanje dobičkov lastnikom** iz javne blagajne ZZZS (čeprav je Ustavno sodišče potrdilo ustavnost nepridobitnosti); (2) **53.b člen** znova ureja soglasja javnim zdravnikom za delo drugje do **8 ur/teden** (odpravlja protiustavnost iz odločbe US U-I-79/25); (3) **86.–87. člen ZZVZZ** omejujeta regresne zahtevke ZZZS na hudo malomarnost s kapico ~25.800 € za delodajalce.',
    },
    {
      keys: ['ddv', 'hran', 'živil', 'kruh', 'energent', 'elektrik', 'plin', 'trgovc', 'marž'],
      answer: () =>
        'ZIURS trajno znižuje DDV z 9,5 % na **5 % za ozek seznam osnovnih nepredelanih živil** (159 mio €/leto; maks. padec cen 4,11 % oz. ~8–16 €/mes za gospodinjstvo) in omogoča začasen **9,5 % DDV na energente** do 9 mesecev po sklepu vlade (183 mio €). V Avstriji (od julija 2026) in Španiji je bil kratkoročni prenos v cene 90–100 %, na Hrvaškem ~50 %, vendar je v Španiji polovica izpada šla najpremožnejšim 40 % gospodinjstev.',
    },
    {
      keys: ['najemn', 'stanovan', 'airbnb', 'gostinstv', 'zgos', 'mlad'],
      answer: () =>
        'Davek na najemnine se zniža s 25 % na **15 %**, pri oddajanju mlademu do 30 let ali družini z otrokom do 18 let (ob pogoju **stalnega prebivališča**) pa na **5 %** (strošek 40 mio €/leto). To zmanjšuje sivo ekonomijo, a ne zavezuje k nižjim najemninam. Hkrati pa 45. člen ZIURS za celotno leto **2027 opušča 60-dnevno omejitev kratkoročnega oddajanja (Airbnb)**, zamik ZGos-1 pa rešuje normativni vakuum za gostince.',
    },
    {
      keys: ['proračun', 'stane', 'bdp', 'fiskaln', 'milijard', '647', '1.195', 'izpad', 'občin'],
      answer: () =>
        '**Fiskalni svet RS** ocenjuje statični izpad na **1.195 mio €** (1,48 % ocenjenega BDP 2027: ~80,7 mrd €), **Ministrstvo za finance** pa dinamično na **~647 mio €** (~0,80 % BDP). Kar **61,5 % izpada (735 mio €)** bremeni socialne blagajne (ZPIZ, ZZZS, DO), **38,5 % (461 mio €)** pa državni proračun in občine. Zakon ne določa nadomestnih virov.',
    },
    {
      keys: ['omnibus', 'rim', 'didia', 'ustavn', 'referendum', 'kdaj', 'paket'],
      answer: () =>
        'Referendum bo v **nedeljo, 6. decembra 2026**. ZIURS je **omnibus zakon** (63 členov), ki v enem paketu spreminja **10 zakonov in 3 začasne ukrepe** — glasuje se »vse ali nič«. Ustavno sodišče RS je avgusta 2026 (U-I-106/26) referendum dovolilo prav zaradi obsežnih nedavčnih sistemskih posegov. Že rimski zakon *Lex Caecilia Didia* (98 pr. n. št.) je prepovedal združevanje nepovezanih vsebin v en zakon.',
    },
  ];

  function extractNumber(str) {
    const m = str.replace(/\./g, '').match(/\b(\d{4,5})\b/);
    return m ? Number(m[1]) : null;
  }

  function fmt(n) {
    return new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 0 }).format(Math.round(n));
  }

  function localFallback(question) {
    const q = question.toLowerCase();
    for (const item of LOCAL_KB) {
      if (item.keys.some((k) => q.includes(k))) {
        return item.answer(q);
      }
    }
    return 'O zakonu ZIURS (referendum 6. 12. 2026) vam lahko pojasnim: **socialno kapico (7.500 €)**, **normirance**, **100 % pokojnino in 1.020 ur (ZUTD)**, **119.a člen ZDR-1**, **dolgotrajno oskrbo**, **5 % DDV na hrano in 9,5 % na energente**, **najemnine in Airbnb**, **zdravstvo (dobički koncesionarjev)** ter **proračunski vpliv (1,2 mrd € vs. 647 mio €)**. Napišite, katero področje vas zanima!';
  }

  function formatMarkdownLite(text) {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br>');
  }

  // Inject widget DOM
  const root = document.createElement('div');
  root.className = 'ziurs-chat-root';
  root.innerHTML = `
    <button type="button" class="ziurs-chat-fab" id="chatFab" aria-label="Odpri asistenta za vprašanja o zakonu ZIURS" aria-expanded="false">
      <span class="ziurs-chat-fab-icon" aria-hidden="true">💬</span>
      <span class="ziurs-chat-fab-label">Vprašaj o zakonu</span>
    </button>
    <section class="ziurs-chat-panel" id="chatPanel" aria-label="Asistent o zakonu ZIURS" hidden>
      <header class="ziurs-chat-header">
        <div>
          <strong>Asistent ZIURS</strong>
          <span class="ziurs-chat-sub">Nevtralni odgovori · baza 2026</span>
        </div>
        <button type="button" class="ziurs-chat-close" id="chatClose" aria-label="Zapri klepet">✕</button>
      </header>
      <div class="ziurs-chat-messages" id="chatMessages" aria-live="polite">
        <div class="chat-msg chat-bot">
          Pozdravljeni! Sem neodvisni asistent za <strong>referendum ZIURS (6. 12. 2026)</strong>. Vprašajte me karkoli o proračunu, plačah, normirancih, pokojninah, DDV, najemninah ali zdravstvu.
        </div>
        <div class="chat-starters" id="chatStarters">
          ${STARTERS.map((s) => `<button type="button" class="chat-chip">${s}</button>`).join('')}
        </div>
      </div>
      <form class="ziurs-chat-form" id="chatForm">
        <input type="text" id="chatInput" placeholder="Vpišite vprašanje o zakonu ZIURS..." maxlength="400" autocomplete="off" required />
        <button type="submit" id="chatSend" aria-label="Pošlji">➤</button>
      </form>
    </section>
  `;
  document.body.appendChild(root);

  const fab = document.getElementById('chatFab');
  const panel = document.getElementById('chatPanel');
  const closeBtn = document.getElementById('chatClose');
  const messagesEl = document.getElementById('chatMessages');
  const startersEl = document.getElementById('chatStarters');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  const sendBtn = document.getElementById('chatSend');

  const history = [];
  let busy = false;

  const togglePanel = (open) => {
    panel.hidden = !open;
    fab.setAttribute('aria-expanded', String(open));
    if (open) setTimeout(() => input.focus(), 50);
  };

  fab.addEventListener('click', () => togglePanel(panel.hidden));
  closeBtn.addEventListener('click', () => togglePanel(false));

  function addMessage(role, htmlText) {
    const div = document.createElement('div');
    div.className = `chat-msg ${role === 'user' ? 'chat-user' : 'chat-bot'}`;
    div.innerHTML = htmlText;
    messagesEl.appendChild(div);
    messagesEl.scrollTop = messagesEl.scrollHeight;
    return div;
  }

  async function askQuestion(text) {
    const q = text.trim();
    if (!q || busy) return;
    busy = true;
    sendBtn.disabled = true;
    if (startersEl) startersEl.style.display = 'none';

    addMessage('user', formatMarkdownLite(q));
    const typingEl = addMessage('bot', '<span class="chat-typing">Pripravljam odgovor ...</span>');

    let reply = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: q, history: history.slice(-6) }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.reply && !data.fallback) {
          reply = data.reply;
        }
      }
    } catch {
      // Network/local preview -> fallback seamlessly
    }

    if (!reply) {
      reply = localFallback(q);
    }

    typingEl.innerHTML = formatMarkdownLite(reply);
    history.push({ role: 'user', text: q }, { role: 'model', text: reply });
    messagesEl.scrollTop = messagesEl.scrollHeight;
    busy = false;
    sendBtn.disabled = false;
    input.focus();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value;
    input.value = '';
    askQuestion(q);
  });

  messagesEl.querySelectorAll('.chat-chip').forEach((chip) => {
    chip.addEventListener('click', () => askQuestion(chip.textContent));
  });
})();
