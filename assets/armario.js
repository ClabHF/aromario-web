/* Aromario — armario público aromario.app/u/#código de 16 (17-dic; 18-dic: enlace con # y diseño de la maqueta 119). Opt-in desde la app: el documento
   public_wardrobes/{usuario} de Firestore solo existe mientras el dueño lo tiene activado; apagarlo lo borra
   y el enlace deja de funcionar. De los ids de catálogo, nombre y marca salen de data/perfumes-ligero.json y
   la foto de verified_photos.json (como deseos.js). 20-dic (punto 39): el campo «manuals» trae los perfumes
   manuales del dueño con sus datos de texto (sin foto: se pintan con monograma, Comprar a Amazon y sin
   «A mis deseos», porque no hay id de catálogo). Documentos viejos sin manuals se pintan igual que antes.
   Una sola lectura de Firestore por visita, con 10 min de caché en la sesión del navegador. */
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
    es: { buy: "Comprar", wish: "A mis deseos", ad: "«Comprar» abre Amazon con un enlace de afiliado: Aromario puede recibir una comisión, sin costo extra para ti. As an Amazon Associate I earn from qualifying purchases.", cta: "Descarga Aromario gratis", kicker: "Armario de", about: "Esta colección se compartió desde Aromario, el armario digital de perfumes que cada mañana te dice cuál ponerte.", loading: "Cargando la colección…", gone: "Este armario ya no es público o el enlace no existe.", error: "No pudimos cargar la colección. Prueba de nuevo en un momento.", count: plain("1 perfume", "perfumes") },
    en: { buy: "Buy", wish: "Add to wishlist", ad: "“Buy” opens Amazon with an affiliate link: Aromario may earn a commission at no extra cost to you. As an Amazon Associate I earn from qualifying purchases.", cta: "Get Aromario free", kicker: "Wardrobe of", about: "This collection was shared from Aromario, the digital perfume wardrobe that tells you every morning which one to wear.", loading: "Loading the collection…", gone: "This wardrobe is no longer public or the link doesn't exist.", error: "We couldn't load the collection. Try again in a moment.", count: plain("1 perfume", "perfumes") },
    pt: { buy: "Comprar", wish: "Aos meus desejos", ad: "“Comprar” abre a Amazon com um link de afiliado: o Aromario pode receber uma comissão, sem custo extra para você. As an Amazon Associate I earn from qualifying purchases.", cta: "Baixe o Aromario grátis", kicker: "Armário de", about: "Esta coleção foi compartilhada pelo Aromario, o armário digital de perfumes que toda manhã diz qual usar.", loading: "Carregando a coleção…", gone: "Este armário não é mais público ou o link não existe.", error: "Não conseguimos carregar a coleção. Tente de novo em um instante.", count: plain("1 perfume", "perfumes") },
    fr: { buy: "Acheter", wish: "À mes envies", ad: "« Acheter » ouvre Amazon avec un lien d'affiliation : Aromario peut toucher une commission, sans frais pour vous. As an Amazon Associate I earn from qualifying purchases.", cta: "Téléchargez Aromario gratuitement", kicker: "Garde-robe de", about: "Cette collection a été partagée depuis Aromario, la garde-robe numérique de parfums qui vous dit chaque matin lequel porter.", loading: "Chargement de la collection…", gone: "Cette garde-robe n'est plus publique ou le lien n'existe pas.", error: "Impossible de charger la collection. Réessayez dans un instant.", count: plain("1 parfum", "parfums") },
    de: { buy: "Kaufen", wish: "Auf die Wunschliste", ad: "„Kaufen“ öffnet Amazon mit einem Affiliate-Link: Aromario erhält evtl. eine Provision, ohne Mehrkosten für dich. As an Amazon Associate I earn from qualifying purchases.", cta: "Aromario kostenlos laden", kicker: "Duftsammlung von", about: "Diese Sammlung wurde aus Aromario geteilt, dem digitalen Parfümschrank, der dir jeden Morgen sagt, welchen Duft du tragen sollst.", loading: "Sammlung wird geladen…", gone: "Diese Sammlung ist nicht mehr öffentlich oder der Link existiert nicht.", error: "Die Sammlung konnte nicht geladen werden. Versuch es gleich noch einmal.", count: plain("1 Parfüm", "Parfüms") },
    it: { buy: "Acquista", wish: "Ai miei desideri", ad: "«Acquista» apre Amazon con un link di affiliazione: Aromario può ricevere una commissione, senza costi extra per te. As an Amazon Associate I earn from qualifying purchases.", cta: "Scarica Aromario gratis", kicker: "Armadio di", about: "Questa collezione è stata condivisa da Aromario, l'armadio digitale dei profumi che ogni mattina ti dice quale indossare.", loading: "Caricamento della collezione…", gone: "Questo armadio non è più pubblico o il link non esiste.", error: "Non siamo riusciti a caricare la collezione. Riprova tra un momento.", count: plain("1 profumo", "profumi") },
    ar: { buy: "شراء", wish: "إلى أمنياتي", ad: "«شراء» يفتح أمازون برابط تسويق بالعمولة: قد يحصل أروماريو على عمولة دون أي تكلفة إضافية عليك. As an Amazon Associate I earn from qualifying purchases.", cta: "حمّل أروماريو مجانًا", kicker: "خزانة", about: "تمت مشاركة هذه المجموعة من أروماريو، خزانة العطور الرقمية التي تخبرك كل صباح بأي عطر تضع.", loading: "جارٍ تحميل المجموعة…", gone: "لم تعد هذه الخزانة عامة أو أن الرابط غير موجود.", error: "تعذّر تحميل المجموعة. حاول مجددًا بعد لحظة.", count: function (n) { return n === 1 ? "عطر واحد" : n === 2 ? "عطران" : n <= 10 ? n + " عطور" : n + " عطرًا"; } },
    tr: { buy: "Satın al", wish: "İstek listeme", ad: "“Satın al” Amazon'u ortaklık bağlantısıyla açar: Aromario sana ek maliyet olmadan komisyon alabilir. As an Amazon Associate I earn from qualifying purchases.", cta: "Aromario'yu ücretsiz indir", kicker: "Parfüm dolabı:", about: "Bu koleksiyon, her sabah hangisini sıkacağını söyleyen dijital parfüm dolabı Aromario'dan paylaşıldı.", loading: "Koleksiyon yükleniyor…", gone: "Bu dolap artık herkese açık değil ya da bağlantı yok.", error: "Koleksiyon yüklenemedi. Birazdan tekrar dene.", count: function (n) { return n + " parfüm"; } },
    pl: { buy: "Kup", wish: "Do listy życzeń", ad: "„Kup” otwiera Amazon z linkiem partnerskim: Aromario może dostać prowizję, bez dodatkowych kosztów dla Ciebie. As an Amazon Associate I earn from qualifying purchases.", cta: "Pobierz Aromario za darmo", kicker: "Szafa perfum:", about: "Tę kolekcję udostępniono z Aromario, cyfrowej szafy perfum, która każdego ranka podpowiada, które wybrać.", loading: "Wczytywanie kolekcji…", gone: "Ta szafa nie jest już publiczna albo link nie istnieje.", error: "Nie udało się wczytać kolekcji. Spróbuj ponownie za chwilę.", count: function (n) { return "perfumy: " + n; } },
    ro: { buy: "Cumpără", wish: "La dorințe", ad: "„Cumpără” deschide Amazon cu un link de afiliere: Aromario poate primi un comision, fără cost în plus pentru tine. As an Amazon Associate I earn from qualifying purchases.", cta: "Descarcă Aromario gratuit", kicker: "Garderoba lui", about: "Această colecție a fost distribuită din Aromario, garderoba digitală de parfumuri care îți spune în fiecare dimineață pe care să-l porți.", loading: "Se încarcă colecția…", gone: "Această garderobă nu mai este publică sau linkul nu există.", error: "Nu am putut încărca colecția. Încearcă din nou peste câteva momente.", count: function (n) { return n === 1 ? "1 parfum" : (n % 100 === 0 || n % 100 >= 20 ? n + " de parfumuri" : n + " parfumuri"); } },
    el: { buy: "Αγορά", wish: "Στις επιθυμίες", ad: "Η «Αγορά» ανοίγει το Amazon με σύνδεσμο συνεργάτη: το Aromario μπορεί να λάβει προμήθεια χωρίς επιπλέον κόστος για σένα. As an Amazon Associate I earn from qualifying purchases.", cta: "Κατέβασε το Aromario δωρεάν", kicker: "Η ντουλάπα του/της", about: "Αυτή η συλλογή κοινοποιήθηκε από το Aromario, την ψηφιακή ντουλάπα αρωμάτων που σου λέει κάθε πρωί ποιο να φορέσεις.", loading: "Φόρτωση της συλλογής…", gone: "Αυτή η ντουλάπα δεν είναι πια δημόσια ή ο σύνδεσμος δεν υπάρχει.", error: "Δεν μπορέσαμε να φορτώσουμε τη συλλογή. Δοκίμασε ξανά σε λίγο.", count: plain("1 άρωμα", "αρώματα") },
    hu: { buy: "Vásárlás", wish: "Kívánságlistára", ad: "A „Vásárlás” partnerlinkkel nyitja meg az Amazont: az Aromario jutalékot kaphat, neked ez nem kerül többe. As an Amazon Associate I earn from qualifying purchases.", cta: "Töltsd le ingyen az Aromariót", kicker: "Parfümgyűjtemény:", about: "Ezt a gyűjteményt az Aromarióból osztották meg, abból a digitális parfümszekrényből, amely minden reggel megmondja, melyiket viseld.", loading: "A gyűjtemény betöltése…", gone: "Ez a gyűjtemény már nem nyilvános, vagy a link nem létezik.", error: "Nem sikerült betölteni a gyűjteményt. Próbáld újra egy pillanat múlva.", count: function (n) { return n + " parfüm"; } },
    cs: { buy: "Koupit", wish: "Do přání", ad: "„Koupit“ otevře Amazon s affiliate odkazem: Aromario může získat provizi, bez příplatku pro vás. As an Amazon Associate I earn from qualifying purchases.", cta: "Stáhněte si Aromario zdarma", kicker: "Šatník parfémů:", about: "Tato sbírka byla sdílena z Aromaria, digitálního šatníku parfémů, který vám každé ráno řekne, který si vzít.", loading: "Načítání sbírky…", gone: "Tento šatník už není veřejný nebo odkaz neexistuje.", error: "Sbírku se nepodařilo načíst. Zkuste to za chvíli znovu.", count: function (n) { return n === 1 ? "1 parfém" : (n >= 2 && n <= 4 ? n + " parfémy" : n + " parfémů"); } },
    nl: { buy: "Kopen", wish: "Naar verlanglijst", ad: "‘Kopen’ opent Amazon met een affiliate-link: Aromario kan commissie krijgen, zonder extra kosten voor jou. As an Amazon Associate I earn from qualifying purchases.", cta: "Download Aromario gratis", kicker: "Parfumkast van", about: "Deze collectie is gedeeld vanuit Aromario, de digitale parfumkast die je elke ochtend vertelt welke je draagt.", loading: "De collectie wordt geladen…", gone: "Deze parfumkast is niet meer openbaar of de link bestaat niet.", error: "We konden de collectie niet laden. Probeer het zo meteen opnieuw.", count: plain("1 parfum", "parfums") }
  };
  // 18-dic (maqueta 119): textos del diseño nuevo. h1/list/close = [texto, cursiva].
  var NEW = {
    es: { h1: ["Una colección ", "compartida."], list: ["La ", "colección"], close: ["Tu perfume, ", "cada mañana."], ck: "¿Y tu armario?", cl: "Aromario te dice cuál ponerte según el clima y la ocasión. Gratis.", priv: "Privacidad", terms: "Términos" },
    en: { h1: ["A shared ", "collection."], list: ["The ", "collection"], close: ["Your perfume, ", "every morning."], ck: "What about yours?", cl: "Aromario tells you which one to wear based on the weather and the occasion. Free.", priv: "Privacy", terms: "Terms" },
    pt: { h1: ["Uma coleção ", "compartilhada."], list: ["A ", "coleção"], close: ["Seu perfume, ", "toda manhã."], ck: "E o seu armário?", cl: "O Aromario diz qual usar conforme o clima e a ocasião. Grátis.", priv: "Privacidade", terms: "Termos" },
    fr: { h1: ["Une collection ", "partagée."], list: ["La ", "collection"], close: ["Votre parfum, ", "chaque matin."], ck: "Et la vôtre ?", cl: "Aromario vous dit lequel porter selon la météo et l'occasion. Gratuit.", priv: "Confidentialité", terms: "Conditions" },
    de: { h1: ["Eine geteilte ", "Sammlung."], list: ["Die ", "Sammlung"], close: ["Dein Duft, ", "jeden Morgen."], ck: "Und deine?", cl: "Aromario sagt dir, welchen du je nach Wetter und Anlass tragen sollst. Kostenlos.", priv: "Datenschutz", terms: "Bedingungen" },
    it: { h1: ["Una collezione ", "condivisa."], list: ["La ", "collezione"], close: ["Il tuo profumo, ", "ogni mattina."], ck: "E il tuo armadio?", cl: "Aromario ti dice quale indossare in base al meteo e all'occasione. Gratis.", priv: "Privacy", terms: "Termini" },
    ar: { h1: ["مجموعة ", "مُشارَكة."], list: ["", "المجموعة"], close: ["عطرك، ", "كل صباح."], ck: "وماذا عن خزانتك؟", cl: "يخبرك أروماريو بأي عطر تضع حسب الطقس والمناسبة. مجانًا.", priv: "الخصوصية", terms: "الشروط" },
    tr: { h1: ["Paylaşılan bir ", "koleksiyon."], list: ["", "Koleksiyon"], close: ["Parfümün, ", "her sabah."], ck: "Ya senin dolabın?", cl: "Aromario havaya ve duruma göre hangisini sıkacağını söyler. Ücretsiz.", priv: "Gizlilik", terms: "Koşullar" },
    pl: { h1: ["Udostępniona ", "kolekcja."], list: ["", "Kolekcja"], close: ["Twoje perfumy, ", "każdego ranka."], ck: "A Twoja szafa?", cl: "Aromario podpowiada, które wybrać według pogody i okazji. Za darmo.", priv: "Prywatność", terms: "Regulamin" },
    ro: { h1: ["O colecție ", "împărtășită."], list: ["", "Colecția"], close: ["Parfumul tău, ", "în fiecare dimineață."], ck: "Și garderoba ta?", cl: "Aromario îți spune pe care să-l porți după vreme și ocazie. Gratuit.", priv: "Confidențialitate", terms: "Termeni" },
    el: { h1: ["Μια κοινή ", "συλλογή."], list: ["Η ", "συλλογή"], close: ["Το άρωμά σου, ", "κάθε πρωί."], ck: "Κι η δική σου;", cl: "Το Aromario σου λέει ποιο να φορέσεις ανάλογα με τον καιρό και την περίσταση. Δωρεάν.", priv: "Απόρρητο", terms: "Όροι" },
    hu: { h1: ["Megosztott ", "gyűjtemény."], list: ["A ", "gyűjtemény"], close: ["A parfümöd, ", "minden reggel."], ck: "És a tiéd?", cl: "Az Aromario megmondja, melyiket viseld az időjárás és az alkalom szerint. Ingyen.", priv: "Adatvédelem", terms: "Feltételek" },
    cs: { h1: ["Sdílená ", "sbírka."], list: ["", "Sbírka"], close: ["Váš parfém, ", "každé ráno."], ck: "A váš šatník?", cl: "Aromario vám řekne, který si vzít podle počasí a příležitosti. Zdarma.", priv: "Soukromí", terms: "Podmínky" },
    nl: { h1: ["Een gedeelde ", "collectie."], list: ["De ", "collectie"], close: ["Jouw parfum, ", "elke ochtend."], ck: "En jouw kast?", cl: "Aromario vertelt je welke je draagt op basis van het weer en de gelegenheid. Gratis.", priv: "Privacy", terms: "Voorwaarden" }
  };
  var T = TT[lang], N = NEW[lang];
  Object.keys(N).forEach(function (k) { if (!T[k]) T[k] = N[k]; });
  function title(id, parts) { var e = document.getElementById(id); if (!e) return; e.textContent = parts[0]; var em = document.createElement("em"); em.textContent = parts[1]; e.appendChild(em); }
  title("arm-title", N.h1); title("arm-list-title", N.list); title("arm-close", N.close);
  Array.prototype.forEach.call(document.querySelectorAll("[data-t]"), function (e) { e.textContent = T[e.getAttribute("data-t")]; });
  var play = document.querySelector("[data-badge=play]"), apple = document.querySelector("[data-badge=apple]");
  if (play) play.src = "/images/badges/google-play-" + lang + ".png";
  if (apple) apple.src = "/images/badges/app-store-" + lang + ".svg";

  // 17-dic (Claudio): el enlace ya no lleva un nombre que se pueda adivinar, sino un código aleatorio de 16
  // letras y números que genera la app. Los enlaces viejos con nombre (/u/clabhf) dan «ya no es público».
  // 18-dic: el enlace nuevo es /u/#código (la página /u/ existe y da vista previa en WhatsApp). Siguen valiendo
  // /u/{código} (vía 404.html) y /u/?n=código.
  function handle() {
    var m = location.pathname.match(/^\/u\/([a-z0-9]{16})\/?$/);
    var hm = location.hash.match(/^#([a-z0-9]{16})$/);
    var h = hm ? hm[1] : m ? m[1] : new URLSearchParams(location.search).get("n");
    return h && /^[a-z0-9]{16}$/.test(h) ? h : null;
  }
  var TITLE = { es: "Armario de perfumes", en: "Perfume wardrobe", pt: "Armário de perfumes", fr: "Garde-robe de parfums", de: "Parfümgarderobe", it: "Guardaroba di profumi", ar: "خزانة عطور", tr: "Parfüm dolabı", pl: "Szafa perfum", ro: "Garderobă de parfumuri", el: "Γκαρνταρόμπα αρωμάτων", hu: "Parfümgyűjtemény", cs: "Šatník parfémů", nl: "Parfumgarderobe" };
  // Comprar (Claudio 18-dic): búsqueda en Amazon con su etiqueta de afiliado, como las guías. La app no cambia.
  var AMAZON_TAG = "aromarioapp-20";
  var PLAY = "https://play.google.com/store/apps/details?id=com.aromario.app", STORE = "https://apps.apple.com/app/id6833511843";
  var UA = navigator.userAgent || "", ANDROID = /Android/i.test(UA), IOS = /iPhone|iPad|iPod/i.test(UA);
  function buyUrl(marca, nombre) {
    return "https://www.amazon.com/s?k=" + encodeURIComponent(marca + " " + nombre + " perfume").replace(/%20/g, "+") + "&tag=" + AMAZON_TAG;
  }
  // A mis deseos: abre la app en aromario://wish/{id} y la app lo guarda en Deseos. Sin la app: Android cae a
  // Play (browser_fallback_url del intent); iPhone espera 2,5 s y, si la página sigue a la vista y con foco, va a la App
  // Store; en el ordenador va directo a Play (no hay app que abrir).
  function wishTap(id, e) {
    var deep = "aromario://wish/" + encodeURIComponent(id);
    if (ANDROID) {
      e.preventDefault();
      location.href = "intent://wish/" + encodeURIComponent(id) + "#Intent;scheme=aromario;package=com.aromario.app;S.browser_fallback_url=" + encodeURIComponent(PLAY) + ";end";
    } else if (IOS) {
      e.preventDefault();
      // 18-dic: Safari pregunta «¿Abrir en Aromario?» y, mientras la pregunta está a la vista, la página no se oculta:
      // con 1,5 s fijos saltaba a la App Store y tapaba la pregunta. Ahora la pregunta (blur), abrir la app
      // (visibilitychange/pagehide) o cualquier salida de la página cancelan la ida a la tienda.
      var t = setTimeout(function () { if (!document.hidden && document.hasFocus()) location.href = STORE; }, 2500);
      var stop = function () { clearTimeout(t); };
      window.addEventListener("blur", stop, { once: true });
      window.addEventListener("pagehide", stop, { once: true });
      document.addEventListener("visibilitychange", function () { if (document.hidden) stop(); }, { once: true });
      location.href = deep;
    }
  }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function msg(t) { root.removeAttribute("aria-busy"); root.textContent = ""; root.appendChild(el("li", "arm-msg", t)); }
  // 21-dic (Claudio): esqueleto que se revela. Mientras carga, filas fantasma con la forma de la lista (frasco,
  // marca, nombre, enlaces) y un brillo de cristal que las recorre; el texto «Cargando…» queda para lectores.
  function skeleton(t) {
    root.textContent = ""; root.setAttribute("aria-busy", "true");
    var sr = el("li", "sk-sr", t); root.appendChild(sr);
    [62, 48, 70, 55, 44, 66].forEach(function (w, i) {
      var li = el("li", "sk"); li.setAttribute("aria-hidden", "true"); li.style.setProperty("--i", i);
      var pic = el("span", "bt"); pic.appendChild(el("i", "sk-b")); li.appendChild(pic);
      var tx = el("span", "tx"), b = el("i", "sk-l sk-br"), n = el("i", "sk-l sk-nm");
      b.style.width = (w * .55) + "%"; n.style.width = w + "%"; tx.appendChild(b); tx.appendChild(n); li.appendChild(tx);
      var ac = el("span", "ac"); ac.appendChild(el("i", "sk-l sk-a1")); ac.appendChild(el("i", "sk-l sk-a2")); li.appendChild(ac);
      root.appendChild(li);
    });
  }
  // Frasco recortado a su contorno: null si la foto no es transparente (esquinas opacas) o no carga.
  function bottle(u) {
    return new Promise(function (ok) {
      var im = new Image(); im.crossOrigin = "anonymous"; im.decoding = "async";
      im.onerror = function () { ok(null); };
      im.onload = function () {
        try {
          var W = 160, H = Math.max(1, Math.round(im.naturalHeight * W / im.naturalWidth)), t = document.createElement("canvas");
          t.width = W; t.height = H; var g = t.getContext("2d"); g.drawImage(im, 0, 0, W, H);
          var a = g.getImageData(0, 0, W, H).data, x0 = W, y0 = H, x1 = -1, y1 = -1, x, y;
          if (a[3] > 8 || a[(W - 1) * 4 + 3] > 8 || a[((H - 1) * W) * 4 + 3] > 8 || a[((H - 1) * W + W - 1) * 4 + 3] > 8) return ok(null);
          for (y = 0; y < H; y++) for (x = 0; x < W; x++) if (a[(y * W + x) * 4 + 3] > 24) {
            if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
          }
          if (x1 < 0) return ok(null);
          var k = im.naturalWidth / W, sx = x0 * k, sy = y0 * k, sw = (x1 - x0 + 1) * k, sh = (y1 - y0 + 1) * k;
          var c = document.createElement("canvas"), ch = 480, cw = Math.round(ch * sw / sh);
          c.width = cw; c.height = ch; c.style.setProperty("--ar", (sw / sh).toFixed(3));
          c.getContext("2d").drawImage(im, sx, sy, sw, sh, 0, 0, cw, ch);
          ok(c);
        } catch (e) { ok(null); }
      };
      im.src = u;
    });
  }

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
  // Firestore REST: { fields: { ids: { arrayValue: { values: [{stringValue}] } },
  //   manuals: { arrayValue: { values: [{ mapValue: { fields: { id: {stringValue}, nombre: {stringValue},
  //     marca: {stringValue}, salida: { arrayValue: { values: [{stringValue}] } }, ... } } }] } } } }
  function strField(fields, k, max) {
    var v = ((fields || {})[k] || {}).stringValue;
    return typeof v === "string" ? v.trim().slice(0, max) : "";
  }
  function readWardrobe(h) {
    // arm2_: la caché vieja (arm_) solo guardaba ids; con manuals hay que invalidarla.
    var ck = "arm2_" + h;
    try { var c = JSON.parse(sessionStorage.getItem(ck) || "null"); if (c && Date.now() - c.t < 600000) return Promise.resolve(c.data); } catch (e) {}
    var url = "https://firestore.googleapis.com/v1/projects/" + PROJECT + "/databases/(default)/documents/public_wardrobes/" + encodeURIComponent(h);
    return fetch(url).then(function (r) {
      if (r.status === 404 || r.status === 403) return null;
      if (!r.ok) throw 0;
      return r.json();
    }).then(function (doc) {
      if (!doc) return null;
      var fields = doc.fields || {};
      var vals = ((fields.ids || {}).arrayValue || {}).values || [];
      var ids = vals.map(function (v) { return v.stringValue || ""; }).filter(function (s) { return /^[A-Za-z0-9._-]{1,160}$/.test(s); });
      var mvals = ((fields.manuals || {}).arrayValue || {}).values || [];
      var manuals = mvals.slice(0, 500).map(function (v) {
        var f = ((v || {}).mapValue || {}).fields || {};
        return { id: strField(f, "id", 160), n: strField(f, "nombre", 120), b: strField(f, "marca", 120) };
      }).filter(function (m) { return /^manual-[A-Za-z0-9._-]{1,150}$/.test(m.id) && (m.n || m.b); });
      var data = { ids: ids, manuals: manuals };
      try { sessionStorage.setItem(ck, JSON.stringify({ t: Date.now(), data: data })); } catch (e) {}
      return data;
    });
  }

  var h = handle();
  // El código no se enseña: etiqueta fija «Armario de perfumes».
  document.getElementById("arm-kicker").textContent = TITLE[lang];
  document.title = TITLE[lang] + " · Aromario";
  if (IOS) document.getElementById("arm-dl").href = STORE;
  if (!h) { msg(T.gone); return; }
  skeleton(T.loading);
  Promise.all([readWardrobe(h), fetch("/data/perfumes-ligero.json").then(function (r) { if (!r.ok) throw 0; return r.json(); })])
    .then(function (res) {
      var data = res[0], cat = res[1];
      if (data === null) { msg(T.gone); return; }
      var seen = {}, items = [];
      data.ids.forEach(function (id) { var c = cat[id]; if (c && !seen[id]) { seen[id] = 1; items.push({ id: id, n: c[0], b: c[1], manual: false }); } });
      // 20-dic (punto 39): manuales mezclados con los de catálogo, ordenados igual por marca+nombre.
      data.manuals.forEach(function (m) { if (!seen[m.id]) { seen[m.id] = 1; items.push({ id: m.id, n: m.n, b: m.b, manual: true }); } });
      items.sort(function (a, b) { return (a.b + a.n).localeCompare(b.b + b.n); });
      document.getElementById("arm-count").textContent = T.count(items.length);
      root.textContent = ""; root.removeAttribute("aria-busy");
      var ad = document.getElementById("arm-ad"); if (ad && items.length) { ad.textContent = T.ad; ad.hidden = false; }
      // Lista (Claudio 18-dic: ocupa menos): frasco pequeño, marca, nombre y dos enlaces de texto.
      var slots = items.map(function (it) {
        var li = el("li", "rv"), pic = el("span", "bt"), mono = el("span", "mono", (it.b || it.n).charAt(0).toUpperCase());
        pic.appendChild(mono); li.appendChild(pic);
        var tx = el("span", "tx"); tx.appendChild(el("span", "br", it.b)); tx.appendChild(el("h3", "nm", it.n)); li.appendChild(tx);
        var acts = el("span", "ac"), buy = el("a", "lnk buy", T.buy);
        buy.href = buyUrl(it.b, it.n); buy.target = "_blank"; buy.rel = "sponsored noopener";
        acts.appendChild(buy);
        // Manual (punto 39): sin «A mis deseos», no hay id de catálogo que guardar en la app.
        if (!it.manual) {
          var wish = el("a", "lnk", T.wish);
          wish.href = PLAY; wish.addEventListener("click", function (e) { wishTap(it.id, e); });
          acts.appendChild(wish);
        }
        li.appendChild(acts);
        li.style.setProperty("--i", Math.min(root.children.length, 12));
        root.appendChild(li);
        return { id: it.id, n: it.n, pic: pic, mono: mono, manual: it.manual };
      });
      fetch("/verified_photos.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
        .then(function (photos) {
          // Repisa de arriba (18-dic, Claudio «mala»): solo frascos con fondo TRANSPARENTE original (regla de la web:
          // nada de recortes por código). Se mide el contorno real (alfa) para que todos tengan la misma altura y
          // apoyen justo sobre la repisa. Fotos con fondo blanco se quedan solo en la lista. Sin frascos: sin repisa.
          var shelf = document.getElementById("arm-shelf"), sc = document.querySelector(".ah"), MAXB = 5, cand = [];
          slots.forEach(function (s) { if (s.manual) return; var u = photoUrl(photos, s.id); if (u && cand.length < 12) cand.push(u); });
          Promise.all(cand.map(bottle)).then(function (cs) {
            var got = cs.filter(Boolean).slice(0, MAXB);
            got.forEach(function (c) { var b = el("span", "hb"); b.appendChild(c); shelf.appendChild(b); });
            if (sc) { if (!got.length) sc.classList.add("bare"); requestAnimationFrame(function () { sc.classList.add("lit"); }); }
          });
          slots.forEach(function (s) {
            if (s.manual) return; // sin foto: se queda el monograma
            var u = photoUrl(photos, s.id); if (!u) return;
            var img = new Image(); img.alt = s.n; img.decoding = "async"; img.loading = "lazy";
            img.onload = function () { s.mono.remove(); s.pic.classList.add("on"); };
            img.onerror = function () { img.remove(); };
            s.pic.appendChild(img); img.src = u;
          });
        });
    })
    .catch(function () { msg(T.error); });
})();
