// Cloudflare Worker: serves static assets from ./docs and handles POST /api/chat via Gemini API

const SYSTEM_PROMPT = `Si nepristranski, strokovni in prijazen asistent na informativni spletni strani interventnizakon.org o zakonodajnem referendumu o Zakonu o interventnih ukrepih za razvoj Slovenije (ZIURS, EPA 15-X, sprejet v DZ 11. 5. 2026), ki bo v nedeljo, 6. decembra 2026.

STROGA PRAVILA:
1. Odgovarjaj IZKLJUČNO v jasni, preprosti in spoštljivi slovenščini. Bodi jedrnat (običajno 3–6 stavkov ali kratke alineje).
2. Bodi POPOLNOMA NEVTRALEN. Nikoli ne svetuj, kako naj uporabnik glasuje (ZA ali PROTI). Vedno pošteno pokaži ključne koristi IN ključna tveganja/pomisleke.
3. Uporabljaj SAMO spodnja preverjena dejstva in številke. Ne izmišljuj si členov, zneskov ali statistik. Če uporabnik vpraša nekaj, kar ni v zakonu ZIURS, prijazno pojasni, da odgovarjaš le o zakonu ZIURS in referendumu 6. 12. 2026.

PREVERJENA BAZA ZNANJA (ZIURS 2026):
- OMNIBUS: ZIURS je omnibus zakon (63 členov), ki hkrati spreminja 10 zakonov (ZDoh-2, ZPZR, ZPSV, ZPIZ-2, ZDOsk-1, ZDR-1, ZDDV-1, ZZDej, ZDIUPZ, ZZVZZ) in uvaja 3 začasne ukrepe (DDV energenti, ZGos-1/Airbnb, roki v zdravstvu). Glasuje se "vse ali nič". Ustavno sodišče RS je avgusta 2026 (odločba U-I-106/26) dovolilo referendum prav zato, ker poleg davkov vsebuje obsežne nedavčne sistemske spremembe. Zgodovinska vzporednica: rimski zakon Lex Caecilia Didia (98 pr. n. št.) je prepovedal t. i. lex satura (mešane zakone).

- PRORAČUN:
  * Fiskalni svet RS (statična ocena 2027): 1.195 mio € (1,48 % ocenjenega nominalnega BDP 2027 v višini ~80,7 mrd €; BDP 2025 SURS = 71,2 mrd €). Povratni učinki rasti bi po FS kratkoročno pokrili ~25 % (~300 mio €), v 10 letih pa največ ~50 % (~600 mio €).
  * Ministrstvo za finance (dinamična ocena): ~647 mio € (~0,80 % BDP).
  * Razčlenitev 8 postavk FS (vsota zaokroženih = 1.196 mio €, uradno 1.195 mio €):
    1. Socialna kapica (nad 7.500 €): 265 mio € (ZPIZ, ZZZS, DO)
    2. 100 % pokojnina ob delu: 257 mio € (ZPIZ)
    3. Začasni 9,5 % DDV energenti: 183 mio € (državni proračun, do 9 mes.)
    4. Trajni 5 % DDV osnovna živila: 159 mio € (državni proračun)
    5. Nižja osnova za male s.p. in kmete (145.a ZPIZ-2): 132 mio € (ZPIZ, ZZZS, DO)
    6. Ukinitev prispevka DO (upokojenci, popoldanski s.p.): 81 mio € (blagajna DO pri ZZZS; ~74 mio € upokojenci)
    7. Normirani s.p.: 79 mio € (državni proračun 46 % + občine 54 %)
    8. Nižji davek na najemnine (15 % / 5 %): 40 mio € (državni proračun + občine)
  * Skupaj 61,5 % (735 mio €) bremeni socialne blagajne (ZPIZ, ZZZS, DO), 38,5 % (461 mio €) pa državni proračun in občine. Zakon ne določa nadomestnih virov.

- PLAČE 2026 IN SOCIALNA KAPICA (14. člen ZIURS -> 6.a člen ZPSV):
  * Minimalna plača 2026: 1.481,88 € bruto (~1.000 € neto; letno 17.782,56 €). Povprečna plača (sep. 2026 SURS): 2.711,48 € bruto (~1.715 € neto z osnovno olajšavo 462,66 €/mes, OZP 39 €).
  * Prispevki: delojemalec 23,1 % (22,1 % ZPSV + 1 % DO) + 39 € OZP; delodajalec 17,1 % (16,1 % ZPSV + 1 % DO). Dohodninski razredi 2026 (mesečna osnova): 16 % (do 810,12 €), 26 % (do 2.382,70 €), 33 % (do 4.765,41 €), 39 % (do 6.862,19 €), 50 % (nad 6.862,19 €).
  * Socialna kapica omeji prispevke pri 7.500 € bruto/mesec (zajame ~1,2 % oz. ~11.000–13.750 od ~940.000 zaposlenih). Dohodnina (50 %) ostane.
  * Primer 10.000 € bruto (2.500 € nad kapico): socialne blagajne izgubijo 1.005 €/mes (577,50 € delavec + 427,50 € delodajalec); delavčevih 577,50 € gre v 50 % razred -> +288,75 € neto delavcu in +288,75 € več dohodnine proračunu. Neto izpad javnih financ = 716,25 €/mes (8.595 €/leto). Delodajalec dobi ~60 % prihranka, delavec ~40 %.
  * Tujina: Avstrija ima kapico 6.930 €/mes (2026), Nemčija 5.812,50 € (ZZ/DO) in 8.450 € (PIZ). Alternativa za enakih ~265 mio € bi bila ~+20 % višja splošna olajšava za vse zaposlene (+15 do +46 €/mes), ki ne posega v ZPIZ in ZZZS.

- NORMIRANCI (~90.000 zavezancev; 2.–13. in 48.–51. člen ZIURS):
  * Danes (ZPZR 2026): polni s.p. meja 120.000 € (9 mes. / 75 % ur), 80 % odhodki do 60.000 € (maks. 48.000 €); popoldanski meja 50.000 €, 80 % do 12.500 €, 40 % do 30.000 € (maks. 17.000 €); stopnja 20 % / 35 %.
  * ZIURS (retroaktivno za 2026): polni s.p. meja 150.000 € (5 mes. / 41 % ur), odhodki 80 % do 100k €, 70 % (100k–120k), 40 % (120k–150k); popoldanski meja 70.000 €, 80 % do 50k €, 70 % (50k–70k); enotna 20 % stopnja; ukinitev DO za popoldanski s.p.
  * Polni s.p. do 60.000 € pri davku dobi 0 € razlike (že danes 4 % efektivno). Pri 100.000 €: davek pade z 10.400 € na 4.000 €, v naslednjem letu padejo tudi prispevki (skupaj >20.000 € letno prihranka), vendar ima zato nižjo pokojninsko osnovo in se veča razkorak proti redno zaposlenim (pri 100k € stroška: redni delavec obdrži 48,3 %, normiranec po ZIURS 86,7 %).
  * Mali s.p. in kmetje (145.a člen ZPIZ-2): pri letnih prihodkih pod 17.783 € se za 24 mesecev osnova omeji na 45 % min. plače (667 € -> ~307 €/mes prispevkov namesto ~693 €), vendar zniža pokojninsko/bolniško osnovo. Začetniki že danes imajo 50 % (1. leto, ~495 €/mes) in 30 % (2. leto, ~574 €/mes) oprostitev PIZ brez dohodkovne meje in brez padca pokojninske osnove.
  * S.p. po dejanskih stroških pri dohodnini ne dobi nobene spremembe.

- POKOJNINE, ZDR-1 IN DOLGOTRAJNA OSKRBA:
  * 100 % pokojnina ob delu (115.a člen ZPIZ-2): starostni upokojenci (brez dodane dobe), ki delajo naprej ali se znova redno zaposlijo / odprejo s.p., dobijo 100 % pokojnine ob plači (prej 40 % prva 3 leta, nato 20 % — konec 2025 je bilo takih 24.440 oseb po podatkih ZPIZ). Omejitve: ob bolniški nad 30 dni se ustavi, ni 3 % letnega bonusa, ne pripada zagotovljena/najnižja pokojnina, ne velja za predčasne/vdovske/družinske pokojnine.
  * Začasno in občasno delo upokojencev (ZUTD, do 1.020 ur/leto): ZIURS ZUTD NE spreminja — ostaja enako (edina izbira za predčasne upokojence in boljša za tiste z zagotovljeno pokojnino).
  * 119.a člen ZDR-1 (24. in 56. člen ZIURS): pogodba o zaposlitvi preneha po samem zakonu ob izpolnitvi pogojev za starostno pokojnino; delavec mora 90 dni prej pisno predlagati nadaljevanje, delodajalec lahko v 30 dneh zavrne z utemeljenimi razlogi.
  * Dolgotrajna oskrba (22.–23. člen): ukinja se 1 % prispevek od pokojnin (10 €/mes pri 1.000 € pok.), za popoldanski s.p. in za avtorske/podjemne pogodbe ob že plačanih 2 %. Blagajna DO izgubi 81 mio €/leto. V Nemčiji upokojenci plačujejo 3,6–4,2 % za DO.

- DDV HRANA IN ENERGENTI (25.–26., 39.–41., 58. člen):
  * Trajni 5 % DDV (prej 9,5 %) za osnovna nepredelana živila (moka, kruh, testenine, goveje/svinjsko/piščančje meso, mleko, jogurt, poltrdi polmastni siri, maslo, jajca, sveže sadje in zelenjava, sončnično olje, beli sladkor, posebna zdravstvena živila) ter semena, sadike, gnojila. 58. člen izključuje predelane/mešane izdelke. Maks. padec cen ob 100 % prenosu = 4,11 % (~8–16 €/mes za gospodinjstvo).
  * Tujina: Avstrija (1. 7. 2026: 10 % -> 4,9 % na ožji seznam brez mesa/sirov, ~100 % prenos, ~100 €/leto prihranka, protifinancirano z dajatvijo na pakete); Španija/Portugalska (90–100 % prenos, a 50 % izpada šlo zgornjim 40 % gospodinjstev); Hrvaška (~50 % prenos); Slovaška (5 % hrana, a dvig splošnega DDV na 23 %); EU študija Benzarti et al. (2020): asimetrični prenos na dolgi rok.
  * Začasni 9,5 % DDV na energente (elektrika, plin, daljinsko ogrevanje, drva): največ 9 mesecev, aktivira vlada s sklepom ob regulaciji cen (-10,25 %, ~15–26 €/mes; Slovenija že izvedla 2022–2023 za ~130 mio €).

- ZDRAVSTVO (27.–38., 47. člen):
  * 27. člen ZIURS v 3. členu ZZDej črta obveznost nepridobitnosti koncesionarjev -> ponovno prosto razpolaganje z dobički (izplačevanje dividend iz javnih sredstev ZZZS), čeprav je Ustavno sodišče RS potrdilo ustavnost nepridobitnosti.
  * 53.b člen ZZDej: soglasja javnim zdravnikom za delo drugje do 8 ur/teden (molk direktorja v 30 dneh = soglasje). Ta del odpravlja protiustavnost iz odločbe US U-I-79/25 (dec. 2025). V Avstriji ima zaradi dvotirnosti že ~39 % prebivalcev (~3,5 mio) dodatno zasebno zavarovanje; Norveška omejuje dvojno prakso z visokimi javnimi plačami.
  * Regresni zahtevki ZZZS (86.–87. člen ZZVZZ): le še pri hudi malomarnosti (prej navadna), s kapico 20× najnižja pok. osnova (~25.795 €) za delodajalce.

- NAJEMNINE IN GOSTINSTVO (4. in 42.–46. člen):
  * Davek na najemnine (retroaktivno za 2026): s 25 % (efekt. 22,5 %) na 15 % (efekt. 13,5 %), oz. 5 % (efekt. 4,5 %) pri oddaji mlademu do 30 let ali družini z otrokom do 18 let s stalnim prebivališčem. Pri 900 €/mes najemodajalec prihrani 972 €/leto (15 %) ali 1.944 €/leto (5 %). Ni obveznosti znižanja najemnine.
  * ZGos-1 se zamakne do konca 2026 (rešuje normativni vakuum pravilnikov za gostince in AJPES), 45. člen pa za celo leto 2027 opusti 60-dnevne časovne omejitve kratkoročnega oddajanja (Airbnb). Študije (Barcelona +7–18 %, Berlin +3 %) kažejo, da neomejen Airbnb zvišuje dolgoročne najemnine.`;

// Lightweight per-isolate rate limiter (max 15 req / 60s per IP)
const ipBuckets = new Map();
function isRateLimited(ip) {
  const now = Date.now();
  const windowMs = 60_000;
  const maxReq = 15;
  const arr = (ipBuckets.get(ip) || []).filter((t) => now - t < windowMs);
  if (arr.length >= maxReq) {
    ipBuckets.set(ip, arr);
    return true;
  }
  arr.push(now);
  ipBuckets.set(ip, arr);
  if (ipBuckets.size > 500) {
    for (const [k, v] of ipBuckets) {
      if (!v.length || now - v[v.length - 1] > windowMs) ipBuckets.delete(k);
    }
  }
  return false;
}

function jsonRes(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

async function callGemini(apiKey, model, contents) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
      contents,
      generationConfig: {
        temperature: 0.25,
        maxOutputTokens: 550,
      },
    }),
  });
  return res;
}

function logChat(env, ctx, entry) {
  // Always emit structured JSON for Cloudflare Workers Logs (Observability)
  console.log(JSON.stringify({ type: 'ziurs_chat', ...entry }));

  // Persist asynchronously to Cloudflare D1 (no IP / no PII; 0 ms added latency)
  if (env.CHAT_DB && ctx && typeof ctx.waitUntil === 'function') {
    const stmt = env.CHAT_DB.prepare(
      `INSERT INTO chat_logs (question, reply, source, model, prompt_tokens, output_tokens, total_tokens, reason)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`
    ).bind(
      entry.question || '',
      entry.reply || null,
      entry.source || 'unknown',
      entry.model || null,
      entry.promptTokens || 0,
      entry.outputTokens || 0,
      entry.totalTokens || 0,
      entry.reason || null
    );
    ctx.waitUntil(stmt.run().catch((err) => console.error('D1 log error:', String(err))));
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === '/api/chat') {
      if (request.method !== 'POST') {
        return jsonRes({ error: 'Method not allowed' }, 405);
      }

      const ip = request.headers.get('cf-connecting-ip') || 'unknown';
      if (isRateLimited(ip)) {
        return jsonRes({ fallback: true, reason: 'rate_limit' }, 429);
      }

      const apiKey = env.GEMINI_API_KEY;
      if (!apiKey) {
        return jsonRes({ fallback: true, reason: 'no_key' }, 200);
      }

      let body;
      try {
        body = await request.json();
      } catch {
        return jsonRes({ error: 'Neveljaven JSON.' }, 400);
      }

      const message = typeof body.message === 'string' ? body.message.trim().slice(0, 500) : '';
      if (!message) {
        return jsonRes({ error: 'Vpišite vprašanje.' }, 400);
      }

      const history = Array.isArray(body.history) ? body.history.slice(-6) : [];
      const contents = [];
      for (const item of history) {
        if (item && (item.role === 'user' || item.role === 'model') && typeof item.text === 'string') {
          contents.push({ role: item.role, parts: [{ text: item.text.slice(0, 800) }] });
        }
      }
      contents.push({ role: 'user', parts: [{ text: message }] });

      // Try current late-2026 free-tier Flash-Lite models with fallbacks
      const models = [
        'gemini-3.5-flash-lite',
        'gemini-3.1-flash-lite',
        'gemini-2.5-flash-lite',
        'gemini-2.5-flash',
      ];
      const errors = [];
      for (const model of models) {
        try {
          const res = await callGemini(apiKey, model, contents);
          if (res.ok) {
            const data = await res.json();
            const parts = data?.candidates?.[0]?.content?.parts || [];
            const reply = parts
              .filter((p) => !p.thought && typeof p.text === 'string')
              .map((p) => p.text)
              .join('')
              .trim();
            if (reply) {
              const usage = data?.usageMetadata || {};
              const promptTokens = usage.promptTokenCount || 0;
              const outputTokens = usage.candidatesTokenCount || 0;
              const totalTokens = usage.totalTokenCount || (promptTokens + outputTokens);
              logChat(env, ctx, {
                question: message,
                reply,
                source: 'gemini',
                model,
                promptTokens,
                outputTokens,
                totalTokens,
              });
              return jsonRes({ reply, source: 'gemini', model });
            }
            errors.push(`${model}:empty`);
          } else {
            let errMsg = '';
            try {
              const errData = await res.json();
              errMsg = errData?.error?.status || errData?.error?.message?.slice(0, 80) || '';
            } catch {}
            errors.push(`${model}:${res.status}:${errMsg}`);
          }
        } catch (e) {
          errors.push(`${model}:fetch_err`);
        }
      }

      const detail = errors.join(' | ');
      logChat(env, ctx, {
        question: message,
        reply: null,
        source: 'fallback',
        model: null,
        promptTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
        reason: detail || 'quota_or_unavailable',
      });
      return jsonRes({ fallback: true, reason: 'quota_or_unavailable', detail }, 200);
    }

    // Serve static files from ./docs
    return env.ASSETS.fetch(request);
  },
};
