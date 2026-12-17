/* Aromario — armario público aromario.app/u/{código de 16} (17-dic). Opt-in desde la app: el documento
   public_wardrobes/{usuario} de Firestore solo existe mientras el dueño lo tiene activado; apagarlo lo borra
   y el enlace deja de funcionar. Del documento solo se usan los ids de catálogo: nombre y marca salen de
   data/perfumes-ligero.json y la foto de verified_photos.json (como deseos.js). Un id que no está en el
   catálogo (fichas manuales, texto raro) no se pinta. Una sola lectura de Firestore por visita, con 10 min de
   caché en la sesión del navegador. */
(function () {
  var root = document.getElementById("armario");
  if (!root) return;
  var PROJECT = "aromario-5aa54";
  var LANGS = ["es","en","pt","fr","de","it","ar","tr","pl","ro","el","hu","cs","nl"];
  var lang = (navigator.language || "es").toLowerCase().slice(0, 2);
  if (LANGS.indexOf(lang) < 0) lang = "en";
  document.documentElement.lang = lang;
  if (lang === "ar") document.documentElement.dir = "rtl";
  function plain(one, many) { return function (n) { return n === 1 ? one : n + " " + many; }; }
  var TT = {
    es: { buy: "Comprar", wish: "A mis deseos", ad: "«Comprar» abre la tienda con un enlace de afiliado: Aromario puede recibir una comisión, sin costo extra para ti.", cta: "Descarga Aromario gratis", kicker: "Armario de", about: "Esta colección se compartió desde Aromario, el armario digital de perfumes que cada mañana te dice cuál ponerte.", loading: "Cargando la colección…", gone: "Este armario ya no es público o el enlace no existe.", error: "No pudimos cargar la colección. Prueba de nuevo en un momento.", count: plain("1 perfume", "perfumes") },
    en: { buy: "Buy", wish: "Add to wishlist", ad: "“Buy” opens the store with an affiliate link: Aromario may earn a commission at no extra cost to you.", cta: "Get Aromario free", kicker: "Wardrobe of", about: "This collection was shared from Aromario, the digital perfume wardrobe that tells you every morning which one to wear.", loading: "Loading the collection…", gone: "This wardrobe is no longer public or the link doesn't exist.", error: "We couldn't load the collection. Try again in a moment.", count: plain("1 perfume", "perfumes") },
    pt: { buy: "Comprar", wish: "Aos meus desejos", ad: "“Comprar” abre a loja com um link de afiliado: o Aromario pode receber uma comissão, sem custo extra para você.", cta: "Baixe o Aromario grátis", kicker: "Armário de", about: "Esta coleção foi compartilhada pelo Aromario, o armário digital de perfumes que toda manhã diz qual usar.", loading: "Carregando a coleção…", gone: "Este armário não é mais público ou o link não existe.", error: "Não conseguimos carregar a coleção. Tente de novo em um instante.", count: plain("1 perfume", "perfumes") },
    fr: { buy: "Acheter", wish: "À mes envies", ad: "« Acheter » ouvre la boutique avec un lien d'affiliation : Aromario peut toucher une commission, sans frais pour vous.", cta: "Téléchargez Aromario gratuitement", kicker: "Garde-robe de", about: "Cette collection a été partagée depuis Aromario, la garde-robe numérique de parfums qui vous dit chaque matin lequel porter.", loading: "Chargement de la collection…", gone: "Cette garde-robe n'est plus publique ou le lien n'existe pas.", error: "Impossible de charger la collection. Réessayez dans un instant.", count: plain("1 parfum", "parfums") },
    de: { buy: "Kaufen", wish: "Auf die Wunschliste", ad: "„Kaufen“ öffnet den Shop mit einem Affiliate-Link: Aromario erhält evtl. eine Provision, ohne Mehrkosten für dich.", cta: "Aromario kostenlos laden", kicker: "Duftsammlung von", about: "Diese Sammlung wurde aus Aromario geteilt, dem digitalen Parfümschrank, der dir jeden Morgen sagt, welchen Duft du tragen sollst.", loading: "Sammlung wird geladen…", gone: "Diese Sammlung ist nicht mehr öffentlich oder der Link existiert nicht.", error: "Die Sammlung konnte nicht geladen werden. Versuch es gleich noch einmal.", count: plain("1 Parfüm", "Parfüms") },
    it: { buy: "Acquista", wish: "Ai miei desideri", ad: "«Acquista» apre il negozio con un link di affiliazione: Aromario può ricevere una commissione, senza costi extra per te.", cta: "Scarica Aromario gratis", kicker: "Armadio di", about: "Questa collezione è stata condivisa da Aromario, l'armadio digitale dei profumi che ogni mattina ti dice quale indossare.", loading: "Caricamento della collezione…", gone: "Questo armadio non è più pubblico o il link non esiste.", error: "Non siamo riusciti a caricare la collezione. Riprova tra un momento.", count: plain("1 profumo", "profumi") },
    ar: { buy: "شراء", wish: "إلى أمنياتي", ad: "«شراء» يفتح المتجر برابط تسويق بالعمولة: قد يحصل أروماريو على عمولة دون أي تكلفة إضافية عليك.", cta: "حمّل أروماريو مجانًا", kicker: "خزانة", about: "تمت مشاركة هذه المجموعة من أروماريو، خزانة العطور الرقمية التي تخبرك كل صباح بأي عطر تضع.", loading: "جارٍ تحميل المجموعة…", gone: "لم تعد هذه الخزانة عامة أو أن الرابط غير موجود.", error: "تعذّر تحميل المجموعة. حاول مجددًا بعد لحظة.", count: function (n) { return n === 1 ? "عطر واحد" : n === 2 ? "عطران" : n <= 10 ? n + " عطور" : n + " عطرًا"; } },
    tr: { buy: "Satın al", wish: "İstek listeme", ad: "“Satın al” mağazayı ortaklık bağlantısıyla açar: Aromario sana ek maliyet olmadan komisyon alabilir.", cta: "Aromario'yu ücretsiz indir", kicker: "Parfüm dolabı:", about: "Bu koleksiyon, her sabah hangisini sıkacağını söyleyen dijital parfüm dolabı Aromario'dan paylaşıldı.", loading: "Koleksiyon yükleniyor…", gone: "Bu dolap artık herkese açık değil ya da bağlantı yok.", error: "Koleksiyon yüklenemedi. Birazdan tekrar dene.", count: function (n) { return n + " parfüm"; } },
    pl: { buy: "Kup", wish: "Do listy życzeń", ad: "„Kup” otwiera sklep z linkiem partnerskim: Aromario może dostać prowizję, bez dodatkowych kosztów dla Ciebie.", cta: "Pobierz Aromario za darmo", kicker: "Szafa perfum:", about: "Tę kolekcję udostępniono z Aromario, cyfrowej szafy perfum, która każdego ranka podpowiada, które wybrać.", loading: "Wczytywanie kolekcji…", gone: "Ta szafa nie jest już publiczna albo link nie istnieje.", error: "Nie udało się wczytać kolekcji. Spróbuj ponownie za chwilę.", count: function (n) { return "perfumy: " + n; } },
    ro: { buy: "Cumpără", wish: "La dorințe", ad: "„Cumpără” deschide magazinul cu un link de afiliere: Aromario poate primi un comision, fără cost în plus pentru tine.", cta: "Descarcă Aromario gratuit", kicker: "Garderoba lui", about: "Această colecție a fost distribuită din Aromario, garderoba digitală de parfumuri care îți spune în fiecare dimineață pe care să-l porți.", loading: "Se încarcă colecția…", gone: "Această garderobă nu mai este publică sau linkul nu există.", error: "Nu am putut încărca colecția. Încearcă din nou peste câteva momente.", count: function (n) { return n === 1 ? "1 parfum" : (n % 100 === 0 || n % 100 >= 20 ? n + " de parfumuri" : n + " parfumuri"); } },
    el: { buy: "Αγορά", wish: "Στις επιθυμίες", ad: "Η «Αγορά» ανοίγει το κατάστημα με σύνδεσμο συνεργάτη: το Aromario μπορεί να λάβει προμήθεια χωρίς επιπλέον κόστος για σένα.", cta: "Κατέβασε το Aromario δωρεάν", kicker: "Η ντουλάπα του/της", about: "Αυτή η συλλογή κοινοποιήθηκε από το Aromario, την ψηφιακή ντουλάπα αρωμάτων που σου λέει κάθε πρωί ποιο να φορέσεις.", loading: "Φόρτωση της συλλογής…", gone: "Αυτή η ντουλάπα δεν είναι πια δημόσια ή ο σύνδεσμος δεν υπάρχει.", error: "Δεν μπορέσαμε να φορτώσουμε τη συλλογή. Δοκίμασε ξανά σε λίγο.", count: plain("1 άρωμα", "αρώματα") },
    hu: { buy: "Vásárlás", wish: "Kívánságlistára", ad: "A „Vásárlás” partnerlinkkel nyitja meg a boltot: az Aromario jutalékot kaphat, neked ez nem kerül többe.", cta: "Töltsd le ingyen az Aromariót", kicker: "Parfümgyűjtemény:", about: "Ezt a gyűjteményt az Aromarióból osztották meg, abból a digitális parfümszekrényből, amely minden reggel megmondja, melyiket viseld.", loading: "A gyűjtemény betöltése…", gone: "Ez a gyűjtemény már nem nyilvános, vagy a link nem létezik.", error: "Nem sikerült betölteni a gyűjteményt. Próbáld újra egy pillanat múlva.", count: function (n) { return n + " parfüm"; } },
    cs: { buy: "Koupit", wish: "Do přání", ad: "„Koupit“ otevře obchod s affiliate odkazem: Aromario může získat provizi, bez příplatku pro vás.", cta: "Stáhněte si Aromario zdarma", kicker: "Šatník parfémů:", about: "Tato sbírka byla sdílena z Aromaria, digitálního šatníku parfémů, který vám každé ráno řekne, který si vzít.", loading: "Načítání sbírky…", gone: "Tento šatník už není veřejný nebo odkaz neexistuje.", error: "Sbírku se nepodařilo načíst. Zkuste to za chvíli znovu.", count: function (n) { return n === 1 ? "1 parfém" : (n >= 2 && n <= 4 ? n + " parfémy" : n + " parfémů"); } },
    nl: { buy: "Kopen", wish: "Naar verlanglijst", ad: "‘Kopen’ opent de winkel met een affiliate-link: Aromario kan commissie krijgen, zonder extra kosten voor jou.", cta: "Download Aromario gratis", kicker: "Parfumkast van", about: "Deze collectie is gedeeld vanuit Aromario, de digitale parfumkast die je elke ochtend vertelt welke je draagt.", loading: "De collectie wordt geladen…", gone: "Deze parfumkast is niet meer openbaar of de link bestaat niet.", error: "We konden de collectie niet laden. Probeer het zo meteen opnieuw.", count: plain("1 parfum", "parfums") }
  };
  var T = TT[lang];
  Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (e) { e.textContent = T[e.getAttribute("data-t")]; });
  var play = document.querySelector("[data-badge=play]"), apple = document.querySelector("[data-badge=apple]");
  if (play) play.src = "/images/badges/google-play-" + lang + ".png";
  if (apple) apple.src = "/images/badges/app-store-" + lang + ".svg";

  // 17-dic (Claudio): el enlace ya no lleva un nombre que se pueda adivinar, sino un código aleatorio de 16
  // letras y números que genera la app. Los enlaces viejos con nombre (/u/clabhf) dan «ya no es público».
  function handle() {
    var m = location.pathname.match(/^\/u\/([a-z0-9]{16})\/?$/);
    var h = m ? m[1] : new URLSearchParams(location.search).get("n");
    return h && /^[a-z0-9]{16}$/.test(h) ? h : null;
  }
  var TITLE = { es: "Armario de perfumes", en: "Perfume wardrobe", pt: "Armário de perfumes", fr: "Garde-robe de parfums", de: "Parfümgarderobe", it: "Guardaroba di profumi", ar: "خزانة عطور", tr: "Parfüm dolabı", pl: "Szafa perfum", ro: "Garderobă de parfumuri", el: "Γκαρνταρόμπα αρωμάτων", hu: "Parfümgyűjtemény", cs: "Šatník parfémů", nl: "Parfumgarderobe" };
  // Comprar: mismo enlace de afiliado que deseos.js (Perfumania vía CJ).
  var CJ = "https://www.jdoqocy.com/click-101899442-15733833";
  var PLAY = "https://play.google.com/store/apps/details?id=com.aromario.app", STORE = "https://apps.apple.com/app/id6833511843";
  var UA = navigator.userAgent || "", ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/i.test(UA);
  function buyUrl(marca, nombre) {
    return CJ + "?url=" + encodeURIComponent("https://perfumania.com/search?q=" + encodeURIComponent(marca + " " + nombre));
  }
  // A mis deseos: abre la app en aromario://wish/{id} y la app lo guarda en Deseos. Sin la app: Android cae a
  // Play (browser_fallback_url del intent); iPhone espera 1,5 s y, si la página sigue a la vista, va a la App
  // Store; en el ordenador va directo a Play (no hay app que abrir).
  function wishTap(id, e) {
    var deep = "aromario://wish/" + encodeURIComponent(id);
    if (ANDROID) {
      e.preventDefault();
      location.href = "intent://wish/" + encodeURIComponent(id) + "#Intent;scheme=aromario;package=com.aromario.app;S.browser_fallback_url=" + encodeURIComponent(PLAY) + ";end";
    } else if (IOS) {
      e.preventDefault();
      var t = setTimeout(function () { if (!document.hidden) location.href = STORE; }, 1500);
      document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(t); }, { once: true });
      location.href = deep;
    }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function msg(t) { root.textContent = ""; root.appendChild(el("p", "arm-msg", t)); }
  function photoUrl(photos, id) {
    if (!photos) return null;
    var key = id.toLowerCase().replace(/[^a-z0-9]+/g, "_");
    if ((photos.verified_ids || []).indexOf(key) < 0) return null;
    var repo = (photos.photo_repo || {})[key];
    if (!repo) return null;
    var b = (photos.photo_bases || {})[repo] || ("https://clabhf.github.io/aromario-fotos-" + repo + "/botellas/");
    if (b.slice(-1) !== "/") b += "/";
    return b + "botella_" + key + "." + ((photos.photo_ext || {})[key] || photos.default_ext || "webp");
  }
  // Firestore REST: { fields: { ids: { arrayValue: { values: [{stringValue}] } } } }
  function readIds(h) {
    var ck = "arm_" + h;
    try { var c = JSON.parse(sessionStorage.getItem(ck) || "null"); if (c && Date.now() - c.t < 600000) return Promise.resolve(c.ids); } catch (e) {}
    var url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/public_wardrobes/" + encodeURIComponent(h);
    return fetch(url).then(function (r) {
      if (r.status === 404 || r.status === 403) return null;
      if (!r.ok) throw 0;
      return r.json();
    }).then(function (doc) {
      if (!doc) return null;
      var vals = (((doc.fields || {}).ids || {}).arrayValue || {}).values || [];
      var ids = vals.map(function (v) { return v.stringValue || ""; }).filter(function (s) { return /^[A-Za-z0-9._-]{1,160}$/.test(s); });
      try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), ids: ids })); } catch (e) {}
      return ids;
    });
  }

  var h = handle();
  // El código no se enseña: título fijo «Armario de perfumes» y sin la etiqueta «Armario de».
  document.getElementById("arm-handle").textContent = TITLE[lang];
  var kick = document.querySelector('[data-t="kicker"]'); if (kick) kick.hidden = true;
  document.title = TITLE[lang] + " · Aromario";
  if (!h) { msg(T.gone); return; }
  msg(T.loading);
  Promise.all([readIds(h), fetch("/data/perfumes-ligero.json").then(function (r) { if (!r.ok) throw 0; return r.json(); })])
    .then(function (res) {
      var ids = res[0], cat = res[1];
      if (ids === null) { msg(T.gone); return; }
      var seen = {}, items = [];
      ids.forEach(function (id) { var c = cat[id]; if (c && !seen[id]) { seen[id] = 1; items.push({ id: id, n: c[0], b: c[1] }); } });
      items.sort(function (a, b) { return (a.b + a.n).localeCompare(b.b + b.n); });
      document.getElementById("arm-count").textContent = T.count(items.length);
      root.textContent = "";
      var ad = document.getElementById("arm-ad"); if (ad && items.length) { ad.textContent = T.ad; ad.hidden = false; }
      var slots = items.map(function (it) {
        var card = el("article", "arm-card"), pic = el("div", "arm-photo"), mono = el("span", "arm-mono", (it.b || it.n).charAt(0).toUpperCase());
        pic.appendChild(mono); card.appendChild(pic);
        card.appendChild(el("p", "arm-brand", it.b)); card.appendChild(el("h2", "arm-name", it.n));
        var acts = el("div", "arm-acts"), buy = el("a", "arm-btn arm-buy", T.buy), wish = el("a", "arm-btn arm-wish", T.wish);
        buy.href = buyUrl(it.b, it.n); buy.target = "_blank"; buy.rel = "sponsored noopener";
        wish.href = PLAY; wish.addEventListener("click", function (e) { wishTap(it.id, e); });
        acts.appendChild(buy); acts.appendChild(wish); card.appendChild(acts);
        root.appendChild(card);
        return { id: it.id, n: it.n, pic: pic, mono: mono };
      });
      fetch("/verified_photos.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        .then(function (photos) {
          slots.forEach(function (s) {
            var u = photoUrl(photos, s.id); if (!u) return;
            var img = new Image(); img.alt = s.n; img.decoding = "async"; img.loading = "lazy";
            img.onload = function () { s.mono.remove(); };
            img.onerror = function () { img.remove(); };
            s.pic.appendChild(img); img.src = u;
          });
        });
    })
    .catch(function () { msg(T.error); });
})();
