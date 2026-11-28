// Referendum ZIURS (6. 12. 2026) — Interaktivni izračuni in podatki (parametri 2026)

const fmtEur = (n) =>
  new Intl.NumberFormat('sl-SI', { maximumFractionDigits: 0 }).format(Math.round(n)) + ' €';

const fmtEurDec = (n) =>
  new Intl.NumberFormat('sl-SI', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n) + ' €';

const fmtPct = (n) =>
  new Intl.NumberFormat('sl-SI', { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(n) + ' %';

// Mobile nav toggle
const navToggle = document.getElementById('navToggle');
const mainNav = document.querySelector('.main-nav');
if (navToggle && mainNav) {
  navToggle.addEventListener('click', () => {
    const open = mainNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', String(open));
  });
  mainNav.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      mainNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
    })
  );
}

// ======================================================
// 1. CALCULATOR TABS
// ======================================================
const tabs = document.querySelectorAll('.calc-tab');
const panels = document.querySelectorAll('.calc-panel');

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const target = tab.dataset.tab;
    tabs.forEach((t) => {
      const active = t.dataset.tab === target;
      t.classList.toggle('active', active);
      t.setAttribute('aria-selected', String(active));
    });
    panels.forEach((p) => {
      const show = p.id === `panel-${target}`;
      p.classList.toggle('active', show);
      p.hidden = !show;
    });
  });
});

// ======================================================
// TAB 1: SLOVENSKA PLAČA 2026 (SOCIALNA KAPICA 7.500 €)
// ======================================================
function calcMonthlyTax2026(base) {
  if (base <= 0) return 0;
  if (base <= 810.12) return base * 0.16;
  if (base <= 2382.70) return 810.12 * 0.16 + (base - 810.12) * 0.26;
  if (base <= 4765.41) return 810.12 * 0.16 + (2382.70 - 810.12) * 0.26 + (base - 2382.70) * 0.33;
  if (base <= 6862.19) {
    return (
      810.12 * 0.16 +
      (2382.70 - 810.12) * 0.26 +
      (4765.41 - 2382.70) * 0.33 +
      (base - 4765.41) * 0.39
    );
  }
  return (
    810.12 * 0.16 +
    (2382.70 - 810.12) * 0.26 +
    (4765.41 - 2382.70) * 0.33 +
    (6862.19 - 4765.41) * 0.39 +
    (base - 6862.19) * 0.50
  );
}

function calcPayslip(bruto, cap = null, ol = 462.66) {
  const ozp = 39.0;
  const baseSoc = cap ? Math.min(bruto, cap) : bruto;
  const pDel = baseSoc * 0.231; // 22.1% ZPSV + 1% DO
  const pEmp = baseSoc * 0.171; // 16.1% ZPSV + 1% DO
  const bruto2 = bruto + pEmp;
  const davOsnova = Math.max(0, bruto - pDel - ozp - ol);
  const doh = calcMonthlyTax2026(davOsnova);
  const neto = bruto - pDel - ozp - doh;
  const klin = ((bruto2 - neto) / bruto2) * 100;
  return { bruto, bruto2, pDel, pEmp, doh, neto, klin };
}

const salaryRange = document.getElementById('salaryRange');
const salaryVal = document.getElementById('salaryVal');
const salaryResults = document.getElementById('salaryResults');
const salaryAltCompare = document.getElementById('salaryAltCompare');

const SAL_MIN = 1482;
const SAL_MAX = 16000;

function sliderToSalary(t) {
  const raw = SAL_MIN * Math.pow(SAL_MAX / SAL_MIN, t / 1000);
  if (t <= 0) return SAL_MIN;
  if (t >= 1000) return SAL_MAX;
  if (raw < 4000) return Math.round(raw / 25) * 25;
  if (raw < 8000) return Math.round(raw / 50) * 50;
  return Math.round(raw / 100) * 100;
}

function salaryToSlider(sal) {
  const clamped = Math.max(SAL_MIN, Math.min(SAL_MAX, sal));
  return Math.round((Math.log(clamped / SAL_MIN) / Math.log(SAL_MAX / SAL_MIN)) * 1000);
}

function renderSalary(exactBruto = null) {
  const b = exactBruto !== null ? exactBruto : sliderToSalary(Number(salaryRange.value));
  salaryVal.textContent = fmtEur(b);
  const now = calcPayslip(b, null);
  const ziurs = calcPayslip(b, 7500);
  const ol20 = calcPayslip(b, null, 462.66 * 1.2);

  const dNeto = ziurs.neto - now.neto;
  const dEmp = now.bruto2 - ziurs.bruto2;
  const dSoc = (now.pDel + now.pEmp) - (ziurs.pDel + ziurs.pEmp);
  const dDoh = ziurs.doh - now.doh;
  const dState = dSoc - dDoh;

  const dOl20 = ol20.neto - now.neto;

  const isAbove = b > 7500;

  salaryResults.innerHTML = `
    <div class="result-grid">
      <div class="res-box ${isAbove ? 'highlight-pro' : ''}">
        <span class="res-label">Delavec prejme več (neto)</span>
        <span class="res-num">${isAbove ? '+' : ''}${fmtEurDec(dNeto)}/mes</span>
        <span class="res-sub">${isAbove ? '+' : ''}${fmtEur(dNeto * 12)} na leto · Neto: ${fmtEur(now.neto)} → ${fmtEur(ziurs.neto)}</span>
      </div>
      <div class="res-box ${isAbove ? 'highlight-pro' : ''}">
        <span class="res-label">Delodajalec prihrani (Bruto II)</span>
        <span class="res-num">${isAbove ? '-' : ''}${fmtEurDec(dEmp)}/mes</span>
        <span class="res-sub">${isAbove ? '-' : ''}${fmtEur(dEmp * 12)} na leto · Klin: ${fmtPct(now.klin)} → ${fmtPct(ziurs.klin)}</span>
      </div>
    </div>
    <div class="flow-box">
      <h4>${isAbove ? 'Kam gre denar pri socialni kapici (mesečno)?' : 'Pod 7.500 € bruto socialna kapica ne velja'}</h4>
      ${
        isAbove
          ? `
        <div class="flow-row"><span>Izpad socialnih blagajn (ZPIZ, ZZZS, DO ...)</span><strong>−${fmtEurDec(dSoc)}</strong></div>
        <div class="flow-row"><span>Od tega prihranek delodajalca</span><span>+${fmtEurDec(dEmp)}</span></div>
        <div class="flow-row"><span>Od tega višja neto plača delavca</span><span>+${fmtEurDec(dNeto)}</span></div>
        <div class="flow-row"><span>Od tega višja dohodnina za proračun (50 % razred)</span><span>+${fmtEurDec(dDoh)}</span></div>
        <div class="flow-row"><span>Skupni neto izpad javnih financ</span><strong style="color:var(--danger)">−${fmtEurDec(dState)}/mes (−${fmtEur(dState * 12)}/leto)</strong></div>
      `
          : `
        <p style="margin:0;color:var(--ink-muted)">Vaša plača je pod mejo 7.500 € bruto, zato socialna kapica vaše plačilne liste <strong>ne spremeni</strong> (neto: <strong>${fmtEur(now.neto)}</strong>, strošek delodajalca: <strong>${fmtEur(now.bruto2)}</strong>, davčni klin: <strong>${fmtPct(now.klin)}</strong>). Kapica zajame približno zgornjih <strong>1,2 %</strong> zaposlenih v Sloveniji.</p>
      `
      }
    </div>
  `;

  salaryAltCompare.innerHTML = `
    <div class="alt-compare-box">
      <h4>Alternativa za enak proračunski znesek (265 mio €) pri plači ${fmtEur(b)} bruto</h4>
      <div class="alt-cards">
        <div class="alt-card">
          <span class="alt-card-title">Socialna kapica ZIURS</span>
          <strong class="alt-card-num">${isAbove ? '+' : ''}${fmtEurDec(dNeto)}/mes</strong>
          <span class="alt-card-sub">${isAbove ? '+' : ''}${fmtEur(dNeto * 12)}/leto · le zgornjih ~1,2 % zaposlenih</span>
        </div>
        <div class="alt-card alt-card-pro">
          <span class="alt-card-title">~+20 % splošna olajšava (ocena)</span>
          <strong class="alt-card-num">+${fmtEurDec(dOl20)}/mes</strong>
          <span class="alt-card-sub">+${fmtEur(dOl20 * 12)}/leto · za vseh 100 % zaposlenih</span>
        </div>
      </div>
      <div class="alt-diffs">
        <strong>3 ključne razlike:</strong>
        <ul>
          <li><strong>ZPIZ in ZZZS vs. dohodnina:</strong> Kapica zmanjšuje prihodke pokojninske in zdravstvene blagajne; olajšava zniža le dohodnino (proračun in občine, ki prejmejo 54 % dohodnine).</li>
          <li><strong>Kdo dobi korist:</strong> Pri olajšavi gre 100 % prihranka delavcu v neto plačo (za vseh 100 % zaposlenih); pri kapici ~60 % prihranka prejme delodajalec, ukrep pa zajame le zgornjih ~1,2 % plač.</li>
          <li><strong>Učinek na potrošnjo:</strong> Zaposleni z nižjimi in povprečnimi plačami dodaten neto dohodek takoj porabijo doma (večji povratni učinek prek DDV).</li>
        </ul>
        <p style="margin:10px 0 0;font-size:0.8rem"><strong>Skupna točka:</strong> Oba ukrepa predstavljata ~265 mio € neposrednega javnofinančnega izpada letno <em>(ocena ~+20 % oz. +1.110 € olajšave temelji na ~1 mio zavezancev za dohodnino in preteklih ocenah Ministrstva za finance: ~220–250 mio € izpada na vsakih +1.000 € olajšave)</em>.</p>
      </div>
    </div>
  `;
}

salaryRange.addEventListener('input', () => renderSalary());
document.querySelectorAll('[data-salary]').forEach((btn) =>
  btn.addEventListener('click', () => {
    const targetSal = Number(btn.dataset.salary);
    salaryRange.value = salaryToSlider(targetSal);
    renderSalary(targetSal);
  })
);
salaryRange.value = salaryToSlider(2711);
renderSalary(2711);

// ======================================================
// TAB 2: NORMIRANCI (ZPZR 2026 vs ZIURS)
// ======================================================
function calcNorm(rev, type) {
  let zpzrExp, zpzrBase, zpzrTax, ziursExp, ziursBase, ziursTax;
  if (type === 'polni') {
    zpzrExp = Math.min(rev, 60000) * 0.8;
    zpzrBase = rev - zpzrExp;
    zpzrTax = Math.min(zpzrBase, 72000) * 0.2 + Math.max(0, zpzrBase - 72000) * 0.35;

    ziursExp =
      Math.min(rev, 100000) * 0.8 +
      Math.min(Math.max(rev - 100000, 0), 20000) * 0.7 +
      Math.min(Math.max(rev - 120000, 0), 30000) * 0.4;
    ziursBase = rev - ziursExp;
    ziursTax = ziursBase * 0.2;
  } else {
    zpzrExp = Math.min(rev, 12500) * 0.8 + Math.min(Math.max(rev - 12500, 0), 17500) * 0.4;
    zpzrBase = rev - zpzrExp;
    zpzrTax = Math.min(zpzrBase, 33000) * 0.2 + Math.max(0, zpzrBase - 33000) * 0.35;

    ziursExp = Math.min(rev, 50000) * 0.8 + Math.min(Math.max(rev - 50000, 0), 20000) * 0.7;
    ziursBase = rev - ziursExp;
    ziursTax = ziursBase * 0.2;
  }
  return { zpzrTax, ziursTax, zpzrBase, ziursBase };
}

function spSteadyContrib(dobicek) {
  const minBaseYr = 1627 * 12;
  let c = minBaseYr * 0.402 + 468;
  for (let i = 0; i < 40; i++) {
    const osn = Math.max(minBaseYr, (dobicek + c) * 0.75);
    c = osn * 0.402 + 468;
  }
  return c;
}

const normRevRange = document.getElementById('normRevRange');
const normRevVal = document.getElementById('normRevVal');
const normResults = document.getElementById('normResults');

function renderNorm() {
  const type = document.querySelector('input[name="normType"]:checked').value;
  if (type === 'popoldanski' && Number(normRevRange.value) > 70000) {
    normRevRange.value = 50000;
  }
  normRevRange.max = type === 'polni' ? 150000 : 70000;
  const rev = Number(normRevRange.value);
  normRevVal.textContent = fmtEur(rev);

  const { zpzrTax, ziursTax, zpzrBase, ziursBase } = calcNorm(rev, type);
  const taxSave = zpzrTax - ziursTax;
  const zpzrExp = rev - zpzrBase;
  const ziursExp = rev - ziursBase;

  let rowsHtml = `
    <div class="flow-row"><span>Priznani normirani odhodki</span><span>${fmtEur(zpzrExp)} → <strong>${fmtEur(ziursExp)}</strong></span></div>
    <div class="flow-row"><span>Davčna osnova (dobiček)</span><span>${fmtEur(zpzrBase)} → <strong>${fmtEur(ziursBase)}</strong></span></div>
  `;
  let extraNote = '';

  if (type === 'polni') {
    const cNow = rev <= 17783 ? 693.01 * 12 : spSteadyContrib(zpzrBase);
    const cZiurs = rev <= 17783 ? 307.07 * 12 : spSteadyContrib(ziursBase);
    const cSave = cNow - cZiurs;
    const netNow = rev - zpzrTax - cNow;
    const netZiurs = rev - ziursTax - cZiurs;
    const totalSave = netZiurs - netNow;

    rowsHtml += `
      <div class="flow-row"><span>Letni socialni prispevki (ocena)</span><span>${fmtEur(cNow)} → <strong>${fmtEur(cZiurs)}</strong></span></div>
      <div class="flow-row"><span>Ostane letno (pred posl. stroški)</span><strong style="color:var(--pro)">${fmtEur(netNow)} → ${fmtEur(netZiurs)} (${totalSave >= 0 ? '+' : ''}${fmtEur(totalSave)})</strong></div>
    `;

    if (rev <= 17783) {
      extraNote = `Pri prihodkih pod letno minimalno plačo (17.783 €) omogoča ZIURS (145.a člen) enkrat za <strong>24 mesecev</strong> znižanje socialnih prispevkov s ~693 € na <strong>~307 €/mes</strong> (prihranek ~4.630 €/leto). <strong>Pozor:</strong> za razliko od obstoječe 50 %/30 % oprostitve za prve začetnike ta ukrep zniža tudi vašo pokojninsko in bolniško osnovo.`;
    } else if (rev <= 60000) {
      extraNote = `Pri prihodkih med 17.783 € in 60.000 € se za polnega normiranca <strong>ne spremenita niti dohodnina (4 %) niti minimalni prispevki (~693 €/mes)</strong>. Edina praktična razlika ZIURS v tem razredu je <strong>lažji pogoj za status polnega normiranca</strong>: zadostuje 5 mesecev samozaposlitve v letu (namesto dosedanjih 9 mesecev), kar pomaga tistim, ki s.p. odprejo sredi leta.`;
    } else {
      extraNote = `Nad 60.000 € prihodkov prinese ZIURS <strong>dvojni prihranek</strong>: (1) bistveno nižjo dohodnino zaradi 80 % odhodkov do 100.000 € (in 70 %/40 % do 150.000 €), ter (2) zaradi nižjega davčnega dobička v naslednjem letu <strong>močno padejo tudi mesečni socialni prispevki</strong> (za ~${fmtEur(cSave)}/leto). <strong>Pozor:</strong> nižji prispevki hkrati pomenijo nižjo prihodnjo pokojnino in nižja bolniška nadomestila.`;
    }
  } else {
    rowsHtml += `
      <div class="flow-row"><span>Prispevek za dolgotrajno oskrbo (DO)</span><span>Plačuje se → <strong>Ukinjeno (0 €)</strong></span></div>
      <div class="flow-row"><span>Skupni davčni prihranek na leto</span><strong style="color:var(--pro)">+${fmtEur(taxSave)}/leto (+ prihranek pri DO)</strong></div>
    `;
    if (rev <= 12500) {
      extraNote = `Do 12.500 € letnih prihodkov je davek enak kot danes (4 %), vendar ZIURS popoldanskim s.p. <strong>ukinja prispevek za dolgotrajno oskrbo</strong>.`;
    } else {
      extraNote = `Nad 12.500 € se pri popoldanskem s.p. močno pozna dvig 80 % normiranih odhodkov (z 12.500 € na 50.000 €) ter dvig meje za obstanek v sistemu s 50.000 € na <strong>70.000 €</strong>. Poleg prihranka pri dohodnini se ukine še prispevek za dolgotrajno oskrbo.`;
    }
  }

  const outOfZpzr = (type === 'polni' && rev > 120000) || (type === 'popoldanski' && rev > 50000);

  normResults.innerHTML = `
    <div class="result-grid">
      <div class="res-box">
        <span class="res-label">Davek danes (ZPZR 2026)</span>
        <span class="res-num">${fmtEur(zpzrTax)}</span>
        <span class="res-sub">Efektivno ${fmtPct((zpzrTax / rev) * 100)} ${outOfZpzr ? '· nad mejo ZPZR!' : ''}</span>
      </div>
      <div class="res-box ${taxSave > 0 ? 'highlight-pro' : ''}">
        <span class="res-label">Davek po ZIURS</span>
        <span class="res-num">${fmtEur(ziursTax)}</span>
        <span class="res-sub">Efektivno ${fmtPct((ziursTax / rev) * 100)} · Prihranek: <strong>${fmtEur(taxSave)}/leto</strong></span>
      </div>
    </div>
    <div class="flow-box">
      <h4>Kaj to pomeni v praksi?</h4>
      ${rowsHtml}
      <p style="margin:10px 0 0;color:var(--ink-muted)">${extraNote}</p>
    </div>
  `;
}

normRevRange.addEventListener('input', renderNorm);
document.querySelectorAll('input[name="normType"]').forEach((r) => r.addEventListener('change', renderNorm));
document.querySelectorAll('[data-norm]').forEach((btn) =>
  btn.addEventListener('click', () => {
    normRevRange.value = Math.min(Number(btn.dataset.norm), Number(normRevRange.max));
    renderNorm();
  })
);
renderNorm();

// ======================================================
// TAB 3: UPOKOJENEC
// ======================================================
const pensionRange = document.getElementById('pensionRange');
const pensionVal = document.getElementById('pensionVal');
const pensionResults = document.getElementById('pensionResults');

function renderPension() {
  const pen = Number(pensionRange.value);
  const type = document.querySelector('input[name="retType"]:checked').value;
  pensionVal.textContent = fmtEur(pen);

  const doSave = pen * 0.01;
  let extraMonthly = doSave;
  let desc = '';

  if (type === 'ne_dela') {
    desc = `Upokojenec, ki ne dela več, neposredno pridobi <strong>ukinitev 1 % prispevka za dolgotrajno oskrbo</strong> (${fmtEurDec(doSave)}/mes) ter morebitni prihranek pri DDV na osnovna živila (~8–16 €/mes). Blagajna za dolgotrajno oskrbo zaradi ukinitve izgubi 81 mio € letno.`;
  } else if (type === 'obcasno_1020') {
    desc = `<strong>ZIURS zakona ZUTD (1.020 ur/leto) ne spreminja</strong> — pogodba za začasno in občasno delo upokojencev ostaja enaka, poleg tega se ukine 1 % prispevek za DO (${fmtEurDec(doSave)}/mes). <strong>Novost ZIURS:</strong> starostni upokojenec se lahko namesto omejenih 1.020 ur po novem <strong>redno zaposli ali odpre s.p. brez omejitve ur in zaslužka</strong> (z regresom in dopustom) ter ohrani 100 % pokojnine. Občasno delo po ZUTD pa ostaja edina/boljša izbira za <strong>predčasne upokojence</strong> in prejemnike <strong>zagotovljene pokojnine</strong>.`;
  } else if (type === 'dela_40') {
    const gain = pen * 0.6;
    extraMonthly = gain + doSave;
    desc = `Namesto 40 % pokojnine (${fmtEur(pen * 0.4)}) prejema <strong>100 % pokojnine (${fmtEur(pen)})</strong> ob polni plači (+${fmtEur(gain)}/mes + ${fmtEurDec(doSave)} manj za DO). <strong>Pozor:</strong> ob bolniški nad 30 dni se 100 % pokojnina ustavi, ne velja 3 % letni bonus, novi 119.a člen ZDR-1 pa delodajalcu omogoča prekinitev pogodbe ob izpolnitvi pogojev.`;
  } else {
    const gain = pen * 0.8;
    extraMonthly = gain + doSave;
    desc = `Namesto 20 % pokojnine (${fmtEur(pen * 0.2)}) prejema <strong>100 % pokojnine (${fmtEur(pen)})</strong> ob polni plači (+${fmtEur(gain)}/mes + ${fmtEurDec(doSave)} manj za DO). <strong>Pozor:</strong> velja le za starostno pokojnino (brez dodane dobe), ob bolniški nad 30 dni se izplačilo ustavi.`;
  }

  pensionResults.innerHTML = `
    <div class="result-grid">
      <div class="res-box highlight-pro">
        <span class="res-label">Mesečni učinek ZIURS</span>
        <span class="res-num">+${fmtEurDec(extraMonthly)}</span>
        <span class="res-sub">Letno: +${fmtEur(extraMonthly * 12)} ${type === 'obcasno_1020' ? '(ukinitev 1 % DO; ZUTD 1.020 ur ostaja)' : ''}</span>
      </div>
      <div class="res-box highlight-warn">
        <span class="res-label">Strošek za ZPIZ / DO</span>
        <span class="res-num">${type === 'ne_dela' || type === 'obcasno_1020' ? '81 mio €' : '257 mio €'}</span>
        <span class="res-sub">${type === 'ne_dela' || type === 'obcasno_1020' ? 'letni izpad blagajne DO' : 'letni izpad ZPIZ za 100 % pokojnine'}</span>
      </div>
    </div>
    <div class="flow-box">
      <h4>Pomembni pogoji in tveganja</h4>
      <p style="margin:0;color:var(--ink-muted)">${desc}</p>
    </div>
  `;
}

pensionRange.addEventListener('input', renderPension);
document.querySelectorAll('input[name="retType"]').forEach((r) => r.addEventListener('change', renderPension));
renderPension();

// ======================================================
// TAB 4: NAJEMNINA
// ======================================================
const rentRange = document.getElementById('rentRange');
const rentVal = document.getElementById('rentVal');
const rentResults = document.getElementById('rentResults');

function renderRent() {
  const rent = Number(rentRange.value);
  const type = document.querySelector('input[name="rentType"]:checked').value;
  rentVal.textContent = fmtEur(rent);

  const annual = rent * 12;
  const base = annual * 0.9; // 10% norm. stroški
  const taxNow = base * 0.25;
  const rateZiurs = type === 'mladi' ? 0.05 : 0.15;
  const taxZiurs = base * rateZiurs;
  const save = taxNow - taxZiurs;

  rentResults.innerHTML = `
    <div class="result-grid">
      <div class="res-box">
        <span class="res-label">Davek danes (25 %)</span>
        <span class="res-num">${fmtEur(taxNow)}/leto</span>
        <span class="res-sub">Efektivno 22,5 % najemnine</span>
      </div>
      <div class="res-box highlight-pro">
        <span class="res-label">Davek po ZIURS (${rateZiurs * 100} %)</span>
        <span class="res-num">${fmtEur(taxZiurs)}/leto</span>
        <span class="res-sub">Prihranek najemodajalca: <strong>${fmtEur(save)}/leto</strong></span>
      </div>
    </div>
    <div class="flow-box">
      <h4>Kaj pa najemnik?</h4>
      <p style="margin:0;color:var(--ink-muted)">
        ${
          type === 'mladi'
            ? 'Zelo močna spodbuda, da najemodajalec pogodbo uradno prijavi in najemniku dovoli <strong>stalno prebivališče</strong> (efektivni davek le 4,5 %). Vendar zakon ne zahteva nižje najemnine, obenem pa ZIURS v letu 2027 odpravlja omejitve kratkoročnega oddajanja (Airbnb).'
            : 'Najemodajalec prihrani 9 odstotnih točk efektivnega davka (z 22,5 % na 13,5 %). Samski nad 30 let ali upokojenec v najemu je za najemodajalca 3-krat bolj obdavčen kot mlad do 30. leta ali družina z otrokom.'
        }
      </p>
    </div>
  `;
}

rentRange.addEventListener('input', renderRent);
document.querySelectorAll('input[name="rentType"]').forEach((r) => r.addEventListener('change', renderRent));
renderRent();

// ======================================================
// TAB 5: DDV HRANA IN ENERGENTI
// ======================================================
const foodRange = document.getElementById('foodRange');
const energyRange = document.getElementById('energyRange');
const passRange = document.getElementById('passRange');
const foodVal = document.getElementById('foodVal');
const energyVal = document.getElementById('energyVal');
const passVal = document.getElementById('passVal');
const ddvResults = document.getElementById('ddvResults');

function renderDDV() {
  const food = Number(foodRange.value);
  const energy = Number(energyRange.value);
  const pass = Number(passRange.value) / 100;

  foodVal.textContent = fmtEur(food);
  energyVal.textContent = fmtEur(energy);
  passVal.textContent = `${Math.round(pass * 100)} %`;

  // 9.5% -> 5% = -4.1096% max price drop
  const foodSaveMonthly = food * (1 - 1.05 / 1.095) * pass;
  // 22% -> 9.5% = -10.2459% (with price regulation ~100% pass-through)
  const energySaveMonthly = energy * (1 - 1.095 / 1.22);

  ddvResults.innerHTML = `
    <div class="result-grid">
      <div class="res-box highlight-pro">
        <span class="res-label">Hrana (trajno, 5 % DDV)</span>
        <span class="res-num">${fmtEurDec(foodSaveMonthly)}/mes</span>
        <span class="res-sub">${fmtEur(foodSaveMonthly * 12)} letno (pri ${Math.round(pass * 100)} % prenosu)</span>
      </div>
      <div class="res-box">
        <span class="res-label">Energenti (začasno, do 9 mes.)</span>
        <span class="res-num">${fmtEurDec(energySaveMonthly)}/mes</span>
        <span class="res-sub">Skupno ${fmtEur(energySaveMonthly * 9)} v 9 mesecih (če vlada aktivira)</span>
      </div>
    </div>
    <div class="flow-box">
      <h4>Kaj pravijo empirični podatki iz tujine?</h4>
      <p style="margin:0;color:var(--ink-muted)">
        Pri polnem prenosu se osnovna živila s seznama pocenijo za največ <strong>4,11 %</strong>. V Avstriji (julij–oktober 2026) je povprečno gospodinjstvo prihranilo okoli 100 € letno, v Španiji pa je polovica proračunskega izpada šla najpremožnejšim 40 % gospodinjstev. Proračunski strošek v Sloveniji: <strong>159 mio €/leto</strong> (hrana) + <strong>183 mio €</strong> (energenti).
      </p>
    </div>
  `;
}

foodRange.addEventListener('input', renderDDV);
energyRange.addEventListener('input', renderDDV);
passRange.addEventListener('input', renderDDV);
document.querySelectorAll('[data-pass]').forEach((btn) =>
  btn.addEventListener('click', () => {
    passRange.value = btn.dataset.pass;
    renderDDV();
  })
);
renderDDV();

// ======================================================
// 2. BUDGET BARS
// ======================================================
const budgetData = [
  { name: 'Socialna kapica (plače nad 7.500 €)', mio: 265, fund: 'socialne', fundLabel: 'ZPIZ, ZZZS, DO', perm: 'Trajno' },
  { name: '100 % pokojnina ob delu', mio: 257, fund: 'socialne', fundLabel: 'ZPIZ', perm: 'Trajno' },
  { name: 'DDV energenti (22 % → 9,5 %)', mio: 183, fund: 'proracun', fundLabel: 'Državni proračun', perm: 'Začasno (do 9 mes.)' },
  { name: 'DDV osnovna živila (9,5 % → 5 %)', mio: 159, fund: 'proracun', fundLabel: 'Državni proračun', perm: 'Trajno' },
  { name: 'Nižja osnova za male s.p. in kmete', mio: 132, fund: 'socialne', fundLabel: 'ZPIZ, ZZZS, DO', perm: '24 mes. na zavezanca' },
  { name: 'Ukinitev prispevka DO (upokojenci, pop. s.p.)', mio: 81, fund: 'socialne', fundLabel: 'Blagajna DO (ZZZS)', perm: 'Trajno' },
  { name: 'Ugodnejši sistem normirancev', mio: 79, fund: 'proracun', fundLabel: 'Proračun & občine', perm: 'Trajno' },
  { name: 'Nižji davek na najemnine (15 % / 5 %)', mio: 40, fund: 'proracun', fundLabel: 'Državni proračun', perm: 'Trajno' },
];

const budgetBars = document.getElementById('budgetBars');
function renderBudget(filter = 'vse') {
  const items = filter === 'vse' ? budgetData : budgetData.filter((d) => d.fund === filter);
  const max = 265;
  const legendHtml = `
    <div class="budget-legend" aria-label="Legenda grafa">
      <span class="legend-item"><span class="legend-dot socialne"></span>Socialne blagajne (ZPIZ, ZZZS, DO) — 735 mio € (61,5 %)</span>
      <span class="legend-item"><span class="legend-dot proracun"></span>Državni proračun in občine (davki) — 461 mio € (38,5 %)</span>
    </div>
  `;
  budgetBars.innerHTML =
    items
      .map(
        (d) => `
      <div>
        <div class="bar-item-head">
          <div>
            <strong>${d.name}</strong>
            <div class="bar-meta">${d.fundLabel} · ${d.perm}</div>
          </div>
          <strong>${d.mio} mio €</strong>
        </div>
        <div class="bar-track">
          <div class="bar-fill bar-${d.fund}" style="width:${(d.mio / max) * 100}%"></div>
        </div>
      </div>
    `
      )
      .join('') + legendHtml;
}

document.querySelectorAll('#fundFilters .filter-btn').forEach((btn) =>
  btn.addEventListener('click', () => {
    document.querySelectorAll('#fundFilters .filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderBudget(btn.dataset.fund);
  })
);
renderBudget();

// ======================================================
// 2B. PURE SVG SANKEY DIAGRAM (1.195 mio € -> 4 BLAGAJNE)
// ======================================================
function renderSankey() {
  const wrap = document.getElementById('sankeyWrap');
  if (!wrap) return;

  const sources = [
    { id: 'kapica', label: 'Socialna kapica', val: 265, color: '#be123c' },
    { id: 'pok100', label: '100 % pokojnina', val: 257, color: '#e11d48' },
    { id: 'ddv_en', label: 'DDV energenti', val: 183, color: '#1d4ed8' },
    { id: 'ddv_hr', label: 'DDV osnovna živila', val: 159, color: '#2563eb' },
    { id: 'mali_sp', label: 'Mali s.p. in kmetje', val: 132, color: '#d97706' },
    { id: 'do_uk', label: 'Dolgotrajna oskrba', val: 81, color: '#0f766e' },
    { id: 'norm', label: 'Normirani s.p.', val: 79, color: '#3b82f6' },
    { id: 'najem', label: 'Najemnine', val: 40, color: '#60a5fa' },
  ];

  const targets = [
    { id: 'zpiz', label: 'ZPIZ (pokojnine)', color: '#be123c' },
    { id: 'proracun', label: 'Proračun & občine', color: '#1d4ed8' },
    { id: 'zzzs', label: 'ZZZS (zdravstvo)', color: '#d97706' },
    { id: 'do', label: 'Blagajna DO', color: '#0f766e' },
  ];

  // Flows summing cleanly to 1,196 mio EUR (rounded Fiskalni svet components)
  const links = [
    { s: 'kapica', t: 'zpiz', val: 161, color: '#be123c' },
    { s: 'kapica', t: 'zzzs', val: 91, color: '#d97706' },
    { s: 'kapica', t: 'do', val: 13, color: '#0f766e' },
    { s: 'pok100', t: 'zpiz', val: 257, color: '#e11d48' },
    { s: 'ddv_en', t: 'proracun', val: 183, color: '#1d4ed8' },
    { s: 'ddv_hr', t: 'proracun', val: 159, color: '#2563eb' },
    { s: 'mali_sp', t: 'zpiz', val: 80, color: '#be123c' },
    { s: 'mali_sp', t: 'zzzs', val: 45, color: '#d97706' },
    { s: 'mali_sp', t: 'do', val: 7, color: '#0f766e' },
    { s: 'do_uk', t: 'do', val: 81, color: '#0f766e' },
    { s: 'norm', t: 'proracun', val: 79, color: '#3b82f6' },
    { s: 'najem', t: 'proracun', val: 40, color: '#60a5fa' },
  ];

  const W = 560;
  const H = 530;
  const padTop = 10;
  const padBottom = 10;
  const nodeW = 14;
  const leftX = 132;
  const rightX = W - 134 - nodeW;
  const totalVal = sources.reduce((a, b) => a + b.val, 0);
  const gapL = 18;
  const gapR = 26;
  const scale = (H - padTop - padBottom - gapL * (sources.length - 1)) / totalVal;

  // Position left nodes
  let yL = padTop;
  const sMap = {};
  sources.forEach((s) => {
    const h = Math.max(8, s.val * scale);
    sMap[s.id] = { ...s, x: leftX, y: yL, h, outY: yL };
    yL += h + gapL;
  });

  // Compute target totals & position right nodes
  const tTotals = {};
  links.forEach((l) => (tTotals[l.t] = (tTotals[l.t] || 0) + l.val));
  const totalRHeight =
    targets.reduce((a, t) => a + tTotals[t.id] * scale, 0) + gapR * (targets.length - 1);
  let yR = padTop + Math.max(0, (H - padTop - padBottom - totalRHeight) / 2);
  const tMap = {};
  targets.forEach((t) => {
    const val = tTotals[t.id] || 0;
    const h = Math.max(12, val * scale);
    tMap[t.id] = { ...t, val, x: rightX, y: yR, h, inY: yR };
    yR += h + gapR;
  });

  const pathsHtml = links
    .map((l, idx) => {
      const sn = sMap[l.s];
      const tn = tMap[l.t];
      const lw = Math.max(2, l.val * scale);
      const y1 = sn.outY + lw / 2;
      const y2 = tn.inY + lw / 2;
      sn.outY += lw;
      tn.inY += lw;
      const x1 = sn.x + nodeW;
      const x2 = tn.x;
      const cx = (x1 + x2) / 2;
      const d = `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
      return `<path class="sankey-link" data-s="${l.s}" data-t="${l.t}" d="${d}" stroke="${l.color}" stroke-width="${lw.toFixed(1)}"><title>${sn.label} → ${tn.label}: ${l.val} mio €</title></path>`;
    })
    .join('');

  const leftNodesHtml = sources
    .map((s) => {
      const n = sMap[s.id];
      const midY = n.y + n.h / 2;
      return `
        <g class="sankey-node" data-node="${s.id}">
          <rect x="${n.x}" y="${n.y}" width="${nodeW}" height="${n.h}" rx="3" fill="${n.color}" />
          <text class="sankey-label" x="${n.x - 10}" y="${midY - 2}" text-anchor="end">${s.label}</text>
          <text class="sankey-sub" x="${n.x - 10}" y="${midY + 12}" text-anchor="end">${s.val} mio €</text>
        </g>
      `;
    })
    .join('');

  const rightNodesHtml = targets
    .map((t) => {
      const n = tMap[t.id];
      const midY = n.y + n.h / 2;
      const pct = Math.round((n.val / totalVal) * 100);
      return `
        <g class="sankey-node" data-node="${t.id}">
          <rect x="${n.x}" y="${n.y}" width="${nodeW}" height="${n.h}" rx="3" fill="${n.color}" />
          <text class="sankey-label" x="${n.x + nodeW + 10}" y="${midY - 2}" text-anchor="start">${t.label}</text>
          <text class="sankey-sub" x="${n.x + nodeW + 10}" y="${midY + 12}" text-anchor="start">~${n.val} mio € (${pct} %)</text>
        </g>
      `;
    })
    .join('');

  wrap.innerHTML = `
    <svg class="sankey-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tok izpada prihodkov iz 8 ukrepov ZIURS v 4 javne blagajne">
      ${pathsHtml}
      ${leftNodesHtml}
      ${rightNodesHtml}
    </svg>
  `;

  // Interactive hover & tap/click highlighting (desktop + mobile)
  const allLinks = wrap.querySelectorAll('.sankey-link');
  const allNodes = wrap.querySelectorAll('.sankey-node');
  const svgEl = wrap.querySelector('.sankey-svg');
  let pinnedId = null;

  const clearHighlight = () => {
    allLinks.forEach((p) => p.classList.remove('active', 'dim'));
    allNodes.forEach((n) => n.classList.remove('dim'));
  };

  const highlightNode = (id) => {
    const connected = new Set([id]);
    allLinks.forEach((p) => {
      const match = p.dataset.s === id || p.dataset.t === id;
      p.classList.toggle('active', match);
      p.classList.toggle('dim', !match);
      if (match) {
        connected.add(p.dataset.s);
        connected.add(p.dataset.t);
      }
    });
    allNodes.forEach((n) => n.classList.toggle('dim', !connected.has(n.dataset.node)));
  };

  allNodes.forEach((node) => {
    const id = node.dataset.node;
    node.addEventListener('mouseenter', () => {
      if (!pinnedId) highlightNode(id);
    });
    node.addEventListener('mouseleave', () => {
      if (!pinnedId) clearHighlight();
    });
    node.addEventListener('click', (e) => {
      e.stopPropagation();
      if (pinnedId === id) {
        pinnedId = null;
        clearHighlight();
      } else {
        pinnedId = id;
        highlightNode(id);
      }
    });
  });

  allLinks.forEach((p) => {
    const highlightLink = () => {
      allLinks.forEach((o) => {
        o.classList.toggle('active', o === p);
        o.classList.toggle('dim', o !== p);
      });
      allNodes.forEach((n) => {
        const keep = n.dataset.node === p.dataset.s || n.dataset.node === p.dataset.t;
        n.classList.toggle('dim', !keep);
      });
    };
    p.addEventListener('mouseenter', () => {
      if (!pinnedId) highlightLink();
    });
    p.addEventListener('mouseleave', () => {
      if (!pinnedId) clearHighlight();
    });
    p.addEventListener('click', (e) => {
      e.stopPropagation();
      const linkKey = `${p.dataset.s}-${p.dataset.t}`;
      if (pinnedId === linkKey) {
        pinnedId = null;
        clearHighlight();
      } else {
        pinnedId = linkKey;
        highlightLink();
      }
    });
  });

  if (svgEl) {
    svgEl.addEventListener('click', () => {
      pinnedId = null;
      clearHighlight();
    });
  }
}

renderSankey();

// ======================================================
// 3. ALL MEASURES CARDS
// ======================================================
const measures = [
  {
    cat: 'davki',
    law: 'ZPSV · 14. člen',
    cost: '−265 mio €/leto',
    title: 'Socialna (razvojna) kapica pri 7.500 €',
    change: 'Prispevki za socialno varnost se obračunajo največ od 7.500 € bruto mesečno (dohodnina ostaja 50 %).',
    pro: 'Znižuje strošek dela za vrhunske strokovnjake in vodilne kadre; podobno imata Avstrija (6.930 €) in Nemčija.',
    con: 'Zajame le zgornjih ~1,2 % zaposlenih (11–13,7 tisoč ljudi); največja proračunska luknja za ZPIZ in ZZZS brez nadomestnega vira.',
    trap: 'Zaposleni s plačo med 3.000 € in 7.500 € bruto s to kapico ne dobijo 0 €.',
    details: [
      '<strong>Kako deluje v praksi:</strong> Pri plači 10.000 € bruto (2.500 € nad kapico) se prispevki delavca znižajo za 577,50 €, delodajalca pa za 427,50 € (skupaj 1.005 € manj za ZPIZ/ZZZS). Ker se delavcu za 577,50 € poveča osnova za dohodnino v 50 % razredu, dobi <strong>+288,75 € več neto plače</strong>, proračun pa +288,75 € več dohodnine.',
      '<strong>Širša slika:</strong> Avstrija in Nemčija imata kapico sistemsko vgrajeno že desetletja. Ekonomisti kot širšo alternativo za Slovenijo pogosto izpostavljajo dvig splošne olajšave, ki razbremeni vse zaposlene (tudi srednji razred med 2.500 € in 7.500 € bruto) in ne posega v ZPIZ ter ZZZS.',
    ],
  },
  {
    cat: 'podjetnistvo',
    law: 'ZDoh-2 & ZPZR · 2.–13. člen',
    cost: '−79 mio €/leto',
    title: 'Višje meje in odhodki za normirance',
    change: 'Meja na 150.000 € (polni, 5 mes. zavarovanja) in 70.000 € (popoldanski); 80 % odhodki do 100k / 50k €; črtanje 35 % stopnje.',
    pro: 'Administrativna preprostost in močna spodbuda za izvoznike storitev (IT, svetovanje, oblikovanje).',
    con: 'Povečuje ogromen davčni razkorak proti redno zaposlenim (pri 100k €: 13,3 % vs. 51,7 % dajatev) in pritisk na prikrita delovna razmerja.',
    trap: 'Velja retroaktivno za celo leto 2026; polnim normirancem nad 60k € pade tudi pokojninska osnova.',
    details: [
      '<strong>Konkreten primer:</strong> Polni normiranec s 100.000 € prihodkov danes po ZPZR plača 10.400 € davka (maks. 48.000 € odhodkov), po ZIURS pa le <strong>4.000 €</strong> (80 % odhodkov). Ker mu močno pade dobiček, mu v naslednjem letu padejo še socialni prispevki (skupni prihranek nad 20.000 € letno).',
      '<strong>Normirani vs. dejanski s.p.:</strong> Klasični obrtnik po dejanskih računih (npr. mizar, avtomehanik, gostinec) pri dohodnini ne dobi nobene spremembe — ugodnost velja izključno za normirance. Za polne normirance do 60.000 € prihodkov pa se davek ne spremeni (že danes plačujejo 4 %).',
    ],
  },
  {
    cat: 'podjetnistvo',
    law: 'ZPIZ-2 · 21. člen',
    cost: '−132 mio €',
    title: 'Nižji prispevki za male s.p. in kmete',
    change: 'Pri letnih prihodkih pod letno minimalno plačo (~17.783 €) se osnova omeji na 45 % min. plače (~307 €/mes prispevkov) za 24 mesecev.',
    pro: 'Občutna razbremenitev za mikro podjetnike in male kmete z zelo nizkim prometom.',
    con: 'Zmanjšuje prihodke ZPIZ/ZZZS; kdor izda več kot ~1.482 € računov na mesec, izpade iz ukrepa.',
    trap: 'Za razliko od obstoječe 50 %/30 % oprostitve za začetnike ta ukrep zniža tudi pokojninsko in bolniško osnovo.',
    details: [
      '<strong>Kaj že velja danes:</strong> Vsak, ki prvič odpre s.p., je že po veljavnem 145. členu ZPIZ-2 v 1. letu oproščen 50 % PIZ prispevkov (~495 €/mes), v 2. letu pa 30 % (~574 €/mes) — brez omejitve prihodkov in <em>brez</em> znižanja pokojninske osnove (razliko krije država).',
      '<strong>Kaj dodaja ZIURS:</strong> Novi 145.a člen zniža samo zavarovalno osnovo na 667 €/mes (~307 €/mes prispevkov), a le če skupni <em>prihodki</em> (ne dobiček) ne presegajo 17.783 € letno. Ukrep je mogoče koristiti samo enkrat za 24 mesecev.',
    ],
  },
  {
    cat: 'pokojnine',
    law: 'ZPIZ-2 · 15.–20. člen',
    cost: '−257 mio €/leto',
    title: '100 % pokojnina ob nadaljevanju dela',
    change: 'Namesto 40 % (3 leta) in 20 % pokojnine ob delu lahko starostni upokojenci prejemajo 100 % pokojnine poleg plače.',
    pro: 'Močna spodbuda, da izkušeni kadri ostanejo na trgu dela ob pomanjkanju delovne sile.',
    con: '2. največji strošek v zakonu; velik del tega zneska gre tudi 24.440 osebam (podatek ZPIZ konec 2025), ki so že delale ob 40 % ali 20 % pokojnini, zato je učinek na novo zaposlenost manjši od celotnega stroška.',
    trap: 'Občasno delo upokojencev (ZUTD, 1.020 ur) ostaja nespremenjeno. Pri 100 % pokojnini ob rednem delu se izplačilo ustavi pri bolniški nad 30 dni, ni 3 % letnega bonusa in ne pripada zagotovljena pokojnina.',
    details: [
      '<strong>Kdo je upravičen in kaj je razlika z občasnim delom (1.020 ur):</strong> Občasno delo upokojencev po ZUTD (do 1.020 ur/leto) ostaja povsem enako. Novost ZIURS je, da se lahko <em>starostni</em> upokojenec (brez dodane dobe) ponovno redno zaposli za polni delovni čas ali odpre s.p. brez omejitve ur in zaslužka ter ohrani 100 % pokojnine.',
      '<strong>Omejitve:</strong> Za <em>predčasne, vdovske in družinske</em> pokojnine ta ukrep ne velja (ob redni zaposlitvi se ustavijo na 0 %). Prav tako pri 100 % pokojnini ob delu ne pripada socialni dodatek do zagotovljene/najnižje pokojnine — vrne se šele ob dokončni upokojitvi.',
    ],
  },
  {
    cat: 'pokojnine',
    law: 'ZDR-1 · 24. in 56. člen',
    cost: 'Brez neposrednega izpada',
    title: 'Avtomatično prenehanje pogodbe ob upokojitvi',
    change: 'Pogodba o zaposlitvi preneha po samem zakonu ob izpolnitvi pogojev za starostno pokojnino, če ni dogovora.',
    pro: 'Delodajalcem olajša pomlajevanje kolektivov in predvidljivo kadrovsko načrtovanje.',
    con: 'Sindikati opozarjajo na izgubo delovnopravne varnosti starejših delavcev, ki želijo delati naprej, ter prekinitev brez poslovne odpravnine.',
    trap: 'Delavec mora vsaj 90 dni prej pisno prositi za nadaljevanje; delodajalec ga lahko zavrne z utemeljenimi razlogi.',
    details: [
      '<strong>Kako poteka postopek:</strong> Danes delavec sam odloči, kdaj bo šel v pokoj. Po novem 119.a členu ZDR-1 pogodba preneha samodejno. Če želi delavec ostati, mora najmanj 90 dni prej vložiti pisni predlog. Delodajalec ima 30 dni za odgovor; če ne odgovori, se pogodba nadaljuje pod enakimi pogoji.',
      '<strong>Prehodno obdobje (56. člen):</strong> Za delavce, ki pogoje za starostno pokojnino že izpolnjujejo ali jih bodo do 31. 12. 2026, pogodba preneha v enem letu od uveljavitve zakona, razen če se z delodajalcem dogovorijo drugače.',
    ],
  },
  {
    cat: 'pokojnine',
    law: 'ZDOsk-1 · 22.–23. člen',
    cost: '−81 mio €/leto',
    title: 'Ukinitev prispevka DO za upokojence in popold. s.p.',
    change: 'Upokojenci ne plačujejo več 1 % od pokojnine; ukinja se DO za popoldanski s.p. in avtorske pogodbe ob že plačanih 2 %.',
    pro: 'Takojšnja razbremenitev upokojencev (120–180 €/leto) in konec dvojnega plačevanja pri popoldanskem delu.',
    con: 'Blagajna za domove za starejše in oskrbo na domu izgubi 81 mio €/leto ob hitrem staranju prebivalstva.',
    trap: 'V Nemčiji upokojenci plačujejo 3,6 %–4,2 % za DO; brez nadomestnega vira grozi višja stopnja za zaposlene.',
    details: [
      '<strong>Kam gre ta denar:</strong> Prispevek za dolgotrajno oskrbo se na ločenem računu ZZZS zbira od julija 2025 (skupni letni obseg ~600+ mio €). Ukinitev 1 % za upokojence po oceni ZZZS pomeni ~74 mio € manj, popoldanski s.p. in avtorske pogodbe pa še ~7 mio €.',
      '<strong>Kratkoročni vs. dolgoročni pogled:</strong> V prvem letu delovanja je v blagajni ostal presežek zaradi počasnega vzpostavljanja mreže, dolgoročno pa bo staranje prebivalstva močno povečalo stroške domov in oskrbe na domu.',
    ],
  },
  {
    cat: 'zivljenje',
    law: 'ZDDV-1 · 25.–26. člen',
    cost: '−159 mio €/leto',
    title: 'Trajni 5 % DDV na osnovna živila in repromaterial',
    change: 'Znižanje DDV z 9,5 % na 5 % za moko, kruh, testenine, meso, mleko, jogurt, sir, maslo, jajca, sadje, zelenjavo, olje, sladkor, semena in gnojila.',
    pro: 'Znižuje ceno osnovne košarice (~8–16 €/mes) in pomaga kmetom pri nakupu semen ter gnojil.',
    con: 'Drago in slabo ciljan ukrep (~50 % oz. ~80 mio € od 159 mio € koristi premožnejšim); za razliko od Avstrije in Slovaške ni protifinanciran.',
    trap: '58. člen izključuje vse predelane/mešane izdelke (salame, sadni jogurti); ni nobenega zakonskega nadzora marž.',
    details: [
      '<strong>Matematika na blagajni:</strong> Znižanje DDV z 9,5 % na 5 % pomeni največ <strong>4,11 %</strong> nižjo ceno na polici (ob 100 % prenosu). Za družino, ki za izdelke s seznama porabi 300 € na mesec, je to največ 12,30 €/mes.',
      '<strong>Kaj pravijo izkušnje iz tujine:</strong> V Avstriji (od 1. 7. 2026) in Španiji so trgovci znižanje v prvih mesecih večinoma prenesli v cene (90–100 %), na Hrvaškem le ~50 %. Dolgoročna študija EU (Benzarti et al.) pa opozarja, da brez stalnega nadzora del znižanja sčasoma ponikne v maržah.',
    ],
  },
  {
    cat: 'zivljenje',
    law: 'Začasni ukrep · 39.–41. člen',
    cost: '−183 mio € (enkratno)',
    title: 'Začasni 9,5 % DDV na energente (do 9 mesecev)',
    change: 'Vlada lahko s sklepom zniža DDV z 22 % na 9,5 % za elektriko, plin, daljinsko ogrevanje in drva ob regulaciji cen.',
    pro: 'Preverjen ukrep (Slovenija 2022–2023): ob regulaciji cen se skoraj 100 % prenese na položnice (~15–26 €/mes).',
    con: 'Visok strošek (183 mio €) in večji absolutni prihranek za lastnike velikih hiš z visoko porabo.',
    trap: 'Ukrep ne začne veljati samodejno — aktivirati ga mora vlada s posebnim sklepom.',
    details: [
      '<strong>Lastna slovenska izkušnja:</strong> Od 1. 9. 2022 do 31. 5. 2023 (9 mesecev) smo v Sloveniji že imeli natanko tak 9,5 % DDV na energente (takrat je stal ~130 mio €). Ker je bila sočasno uvedena regulacija cen, se je znižanje v celoti poznalo na položnicah.',
      '<strong>Kdaj je smiseln:</strong> Kot krizni ukrep ob nenadnem skoku borznih cen energentov je zelo učinkovit; v mirnejših razmerah pa je za proračun zelo drag (183 mio €) in ne spodbuja varčevanja z energijo.',
    ],
  },
  {
    cat: 'zdravstvo',
    law: 'ZZDej & ZDIUPZ · 27.–36., 47. člen',
    cost: 'Posredni učinki na ZZZS',
    title: 'Prosto razpolaganje z dobički koncesionarjev in delo zdravnikov (8 ur/teden)',
    change: '27. člen črta obveznost nepridobitnosti koncesionarjev (ponovno prosto izplačevanje dobičkov iz javne blagajne ZZZS); 33.–34. člen urejata soglasja za delo drugje (do 8 ur/teden) in podjemne pogodbe.',
    pro: 'Odpravlja protiustavnost 53.b člena (odločba US U-I-79/25), preprečuje nenaden odhod specialistov iz bolnišnic in olajša investicije zasebnih koncesionarjev.',
    con: 'Gre daleč preko odločbe Ustavnega sodišča: kljub temu da je US potrdilo ustavnost nepridobitnosti koncesionarjev, ZIURS ponovno dovoljuje prosto razpolaganje z dobički iz javnega denarja ZZZS.',
    trap: '27. člen črta le 7 besed v 3. členu ZZDej (»in koncesionarji v okviru koncesijske dejavnosti«) — a prav teh 7 besed koncesionarjem znova omogoči prosto izplačevanje dobičkov lastnikom. Če direktor ne odloči o vlogi zdravnika v 30 dneh, se soglasje šteje za dano.',
    details: [
      '<strong>Prosto razpolaganje z dobički (27. člen ZIURS → 3. člen ZZDej):</strong> Novela ZZDej-N (2025) je določila, da morajo koncesionarji presežek prihodkov iz javne blagajne ZZZS v celoti vrniti v zdravstveno dejavnost (oprema, prostori, plače, izobraževanje). <strong>Ustavno sodišče je to omejitev potrdilo kot ustavno.</strong> ZIURS pa z 27. členom koncesionarje izbriše iz 3. člena ZZDej in s tem znova omogoči prosto izplačevanje dobičkov zasebnim lastnikom.',
      '<strong>Odločba Ustavnega sodišča (U-I-79/25) o delu zdravnikov:</strong> Decembra 2025 je Ustavno sodišče razsodilo, da je bila stroga prepoved popoldanskega dela zdravnikov (53.b člen) protiustavna — ta del ZIURS torej izvršuje odločbo US (soglasja do 8 ur/teden). Hkrati pa ZIURS črta tudi ustavno potrjene omejitve glede s.p.-jev in koncesionarjev (5., 42., 44.f člen).',
      '<strong>Učinek škarij na javno zdravstvo:</strong> ZZZS v ZIURS izgubi del prihodkov (socialna kapica, nižje osnove s.p., manj regresov), obenem pa se zrahlja ločnica z zasebnim sektorjem in dovoli izplačevanje dobičkov koncesionarjev, kar lahko pospeši prehod v dvotirno zdravstvo (kot v Avstriji, kjer ima že ~39 % ljudi zasebno zdravstveno zavarovanje).',
    ],
  },
  {
    cat: 'zdravstvo',
    law: 'ZZVZZ · 37.–38. člen',
    cost: 'Manj povračil za ZZZS',
    title: 'Omejitev regresnih zahtevkov ZZZS',
    change: 'ZZZS lahko terja povračilo stroškov zdravljenja/bolniških le še pri hudi malomarnosti (prej navadna), s kapico ~25.800 € za delodajalce.',
    pro: 'Ščiti mala podjetja pred stečajem v primeru hude delovne nesreče.',
    con: 'Stroške nesreč iz navadne malomarnosti v celoti prenese na skupno zdravstveno blagajno vseh zavarovancev.',
    trap: '20-kratnik najnižje pokojninske osnove (~25.795 €) velja pri hudi malomarnosti; pri naklepu ostaja polna odgovornost.',
    details: [
      '<strong>Kaj je regresni zahtevek ZZZS:</strong> Če se delavec huje poškoduje na delu zaradi opustitve varnostnih ukrepov, stroške njegovega zdravljenja in dolgotrajne bolniške najprej plača ZZZS, nato pa jih terja nazaj od odgovornega delodajalca (ali povzročitelja nesreče).',
      '<strong>Kaj spremeni ZIURS:</strong> Pri navadni malomarnosti ZZZS tega denarja ne bo več smel terjati; pri hudi malomarnosti pa največ do ~25.800 € (tudi če zdravljenje stane 150.000 €). Postopki, ki so že v teku, se dokončajo po starem zakonu (62. člen).',
    ],
  },
  {
    cat: 'stanovanja',
    law: 'ZDoh-2 (4. člen) & ZGos-1 (42.–46. člen)',
    cost: '−40 mio €/leto',
    title: 'Nižji davek na najemnine (15 % / 5 %) + zamik Airbnb',
    change: 'Davek na najemnine pada s 25 % na 15 % (oz. 5 % za mlade do 30 let in družine s stalnim prebivališčem); ZGos-1 se zamakne, omejitve Airbnb za 2027 pa ukinejo.',
    pro: '4,5 % efektivni davek močno zmanjšuje sivo ekonomijo in spodbuja stalno prebivališče; zamik ZGos-1 rešuje normativni vakuum gostincev.',
    con: 'Notranje protislovje: opustitev omejitev Airbnb za 2027 zadržuje stanovanja v turizmu in zvišuje dolgoročne najemnine.',
    trap: 'Ni obveznosti za znižanje najemnin; samski nad 30 let ali upokojenec v najemu sta obdavčena 3× višje kot 29-letnik.',
    details: [
      '<strong>Zakaj zamik ZGos-1 za gostince:</strong> Novi Zakon o gostinstvu (1. 1. 2026) je razveljavil stare pravilnike o obratovalnem času in kategorizaciji, preden so bili sprejeti novi — nastala je pravna zmeda za gostince in AJPES. Zamik do konca 2026 ta problem začasno reši.',
      '<strong>Sporni 45. člen (Airbnb):</strong> Zraven je dodana popolna odprava 60-dnevne omejitve kratkoročnega oddajanja v letu 2027. V Ljubljani, na Obali in Bledu kratkoročni najem še vedno prinaša bistveno višji donos od dolgoročnega (tudi pri 5 % davka), tuje študije (Barcelona, Berlin) pa dokazujejo, da to zvišuje dolgoročne najemnine.',
    ],
  },
];

const measuresGrid = document.getElementById('measuresGrid');
function renderMeasures(cat = 'vsi') {
  const list = cat === 'vsi' ? measures : measures.filter((m) => m.cat === cat);
  measuresGrid.innerHTML = list
    .map(
      (m) => `
      <article class="measure-card">
        <div class="measure-top">
          <span class="measure-law">${m.law}</span>
          <span class="measure-cost">${m.cost}</span>
        </div>
        <h3>${m.title}</h3>
        <p class="measure-change">${m.change}</p>
        <ul class="measure-list">
          <li><strong>ZA:</strong> ${m.pro}</li>
          <li><strong>PROTI:</strong> ${m.con}</li>
        </ul>
        <div class="measure-trap"><strong>Drobni tisk:</strong> ${m.trap}</div>
        <details class="measure-more">
          <summary>Preberi podrobnejšo razlago</summary>
          <div class="measure-more-body">
            ${m.details.map((p) => `<p>${p}</p>`).join('')}
          </div>
        </details>
      </article>
    `
    )
    .join('');
}

document.querySelectorAll('#measureFilters .filter-btn').forEach((btn) =>
  btn.addEventListener('click', () => {
    document.querySelectorAll('#measureFilters .filter-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    renderMeasures(btn.dataset.cat);
  })
);
renderMeasures();

// ======================================================
// 4. INTERNATIONAL EVIDENCE
// ======================================================
const intlCases = [
  {
    country: 'Avstrija · julij–oktober 2026',
    title: '4,9 % DDV na ožji seznam osnovnih živil',
    text: 'Statistik Austria in WIFO sta potrdila skoraj 100 % prenos v cene (julijska inflacija padla na 2,8 %, a se do oktobra vrnila na 3,6 %). Prihranek ~100 €/leto na gospodinjstvo; WKO poroča o veliki birokraciji na blagajnah.',
    lesson: 'Nauk: Avstrija je 400 mio € izpada protifinancirala (dajatev na pakete) in izključila meso ter sire.',
  },
  {
    country: 'Hrvaška · 2019 in 2022',
    title: '5 % DDV na osnovna živila na podobnem trgu',
    text: 'Na trgu z enakimi trgovskimi verigami kot v Sloveniji (Spar, Lidl, Eurospin, Mercator/Konzum) je HNB ugotovila le približno 50 % prenos znižanja v cene; drugo polovico so absorbirale marže in rast stroškov.',
    lesson: 'Nauk: Brez strogega nadzora cen je del znižanja DDV na majhnem trgu hitro izgubljen.',
  },
  {
    country: 'Španija & Portugalska · 2023–2024',
    title: '0 % DDV na osnovna živila (IVA Zero)',
    text: 'Centralni banki sta izmerili 90–100 % prenos v cene, vendar je študija EsadeEcPol/FEDEA dokazala, da je 50 % celotnega izpada proračuna prejelo zgornjih 40 % najpremožnejših gospodinjstev.',
    lesson: 'Nauk: Splošno znižanje DDV deluje na police, a je proračunsko drag in slabo ciljan ukrep.',
  },
  {
    country: 'Slovaška · 2025',
    title: 'Trajnih 5 % na hrano — a 23 % splošni DDV',
    text: 'Slovaška je trajno zaklenila osnovna živila pri 5 %, vendar je za ohranitev proračunske vzdržnosti hkrati dvignila splošno stopnjo DDV z 20 % na 23 % in ostalo hrano na 19 %.',
    lesson: 'Nauk: Slovaška je trajno znižanje DDV na hrano uravnotežila z zvišanjem splošne stopnje, da bi preprečila povečanje proračunskega primanjkljaja.',
  },
  {
    country: 'Avstrija & Nemčija · 2026',
    title: 'Socialna kapica (6.930 € oz. 5.813 € / 8.450 €)',
    text: 'Obe državi imata kapico vgrajeno desetletja po načelu ekvivalence (omejena pokojnina = omejeni prispevki), vendar imata uravnotežene proračune in višje davke na premoženje ter najvišje dohodke (Avstrija do 55 %).',
    lesson: 'Nauk: Kapica povečuje konkurenčnost, a zahteva celovito davčno reformo, ne enostranskega reza.',
  },
  {
    country: 'Barcelona, Berlin, Amsterdam',
    title: 'Vpliv neomejenega Airbnb na najemnine',
    text: 'Ekonomometrične študije kažejo, da širitev kratkoročnega oddajanja zviša dolgoročne najemnine za ~3 % v Berlinu in celo za 7 % do 18 % v najbolj obremenjenih četrtih Barcelone.',
    lesson: 'Nauk: Sprostitev Airbnb v letu 2027 neposredno spodkopava stanovanjski cilj nižjega davka na najemnine.',
  },
  {
    country: 'Avstrija, UK vs. Norveška',
    title: 'Dvojna praksa zdravnikov in čakalne vrste',
    text: 'V Avstriji (dovoljena dvojna praksa) ima že ~39 % prebivalcev (~3,5 mio od 9,1 mio) dodatno zasebno zavarovanje za preskakovanje vrst. Norveška ohranja krajše javne vrste s strogimi omejitvami in zelo visokimi javnimi plačami zdravnikov.',
    lesson: 'Nauk: Sama sprostitev dvojne prakse brez močne javne blagajne in nadzora vodi v dvotirno zdravstvo.',
  },
  {
    country: 'Slovenija · 2022–2023',
    title: 'Lastna izkušnja z 9,5 % DDV na energente',
    text: 'Od septembra 2022 do maja 2023 (9 mesecev) je Slovenija že imela 9,5 % DDV na elektriko, plin, daljinsko ogrevanje in drva. Ob regulaciji cen je bil prenos skoraj 100 %, izpad proračuna pa ~130 mio €.',
    lesson: 'Nauk: Učinkovit gasilski ukrep ob energetski krizi, a drag (183 mio €) za redne razmere.',
  },
];

document.getElementById('intlGrid').innerHTML = intlCases
  .map(
    (c) => `
    <article class="intl-card">
      <span class="intl-country">${c.country}</span>
      <h3>${c.title}</h3>
      <p>${c.text}</p>
      <div class="intl-lesson">${c.lesson}</div>
    </article>
  `
  )
  .join('');
