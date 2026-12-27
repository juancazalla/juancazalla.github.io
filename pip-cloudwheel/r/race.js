'use strict';

// The fragment is interpreted locally. No accounts, cookies, analytics or
// network requests for a particular course, time, sender or recipient.
const phrases = {
  en: ['Open in Pip', 'You need a beta build with challenges. On an earlier build, choose this level on the map and try to beat the time.', 'Invalid challenge', 'Ask your friend for the complete link or scan the QR code on the card.'],
  es: ['Abrir en Pip', 'Necesitas una beta con retos. Si aún tienes una versión anterior, elige este nivel en el mapa e intenta superar el tiempo.', 'Reto no válido', 'Pide el enlace completo a quien te retó o escanea el QR de la tarjeta.'],
  'es-419': ['Abrir en Pip', 'Necesitas una beta con retos. Si aún tienes una versión anterior, elige este nivel en el mapa e intenta superar el tiempo.', 'Reto no válido', 'Pide el enlace completo a quien te retó o escanea el QR de la tarjeta.'],
  'pt-BR': ['Abrir no Pip', 'Você precisa de uma beta com desafios. Na versão anterior, escolha esta fase no mapa e tente bater o tempo.', 'Desafio inválido', 'Peça o link completo ou leia o código QR do cartão.'],
  'pt-PT': ['Abrir no Pip', 'Precisas de uma beta com desafios. Na versão anterior, escolhe este nível no mapa e tenta bater o tempo.', 'Desafio inválido', 'Pede a ligação completa ou lê o código QR do cartão.'],
  de: ['In Pip öffnen', 'Du brauchst eine Beta mit Herausforderungen. In älteren Versionen kannst du das Level auf der Karte wählen und die Zeit unterbieten.', 'Ungültige Herausforderung', 'Bitte um den vollständigen Link oder scanne den QR-Code auf der Karte.'],
  ar: ['افتح اللعبة', 'تحتاج إلى نسخة تجريبية تدعم التحديات. في النسخة السابقة يمكنك اختيار هذه المرحلة من الخريطة ومحاولة التفوق على الوقت.', 'التحدي غير صالح', 'اطلب الرابط الكامل أو امسح رمز الاستجابة السريعة على البطاقة.'],
  fr: ['Ouvrir dans Pip', 'Il te faut une bêta avec les défis. Si tu as une ancienne version, choisis ce niveau sur la carte et essaie de battre le temps.', 'Défi non valide', 'Demande le lien complet ou scanne le code QR de la carte.'],
  id: ['Buka di Pip', 'Gunakan versi beta dengan fitur tantangan. Jika versimu lebih lama, pilih level ini di peta dan coba kalahkan waktunya.', 'Tantangan tidak valid', 'Minta tautan lengkap atau pindai kode QR pada kartu.'],
  it: ['Apri in Pip', 'Ti serve una beta con le sfide. Se hai una versione precedente, scegli questo livello sulla mappa e prova a battere il tempo.', 'Sfida non valida', 'Chiedi il link completo o scansiona il codice QR sulla cartolina.'],
  nl: ['Open in Pip', 'Je hebt een bèta met uitdagingen nodig. Kies in een oudere versie dit level op de kaart en probeer de tijd te verslaan.', 'Ongeldige uitdaging', 'Vraag om de volledige link of scan de QR-code op de kaart.'],
  tr: ['Pip ile aç', 'Meydan okumaları destekleyen bir beta gerekiyor. Eski sürümde haritadan bu bölümü seçip süreyi geçmeyi dene.', 'Geçersiz bağlantı', 'Tam bağlantıyı iste veya karttaki QR kodunu tara.']
};

const byId = id => document.getElementById(id);
const language = byId('language');
function preferred(tags) {
  for (const tag of tags) {
    const [base] = tag.split('-');
    if (base === 'pt') return /^pt(-BR)?$/i.test(tag) ? 'pt-BR' : 'pt-PT';
    if (base === 'es') return /^es(-ES|-GQ)?$/i.test(tag) ? 'es' : 'es-419';
    if (Object.hasOwn(phrases, base)) return base;
  }
  return 'en';
}

function render() {
  const lang = language.value;
  const [button, hint, invalid, retry] = phrases[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  const match = /^#1-([1-9][0-9]{0,2})-([1-9][0-9]{0,6})$/.exec(location.hash);
  const number = Number(match?.[1]), ticks = Number(match?.[2]);
  const course = courses[lang];
  const valid = !!match && number <= course.names.length && ticks <= 8640000;
  for (const el of [byId('landscape'), byId('level'), byId('action'), byId('time').parentNode]) {
    el.hidden = !valid;
  }
  byId('title').textContent = valid ? course.names[number-1] : invalid;
  byId('question').textContent = valid ? course.result : retry;
  byId('help').textContent = valid ? hint : '';
  byId('open').removeAttribute('href');
  if (!valid) return;

  const region = lang === 'es-419' && /^es-/i.test(navigator.language) ? navigator.language : lang;
  const two = new Intl.NumberFormat(region, {minimumIntegerDigits: 2, useGrouping: false});
  const decimal = new Intl.NumberFormat(region).formatToParts(1.5).find(p => p.type === 'decimal').value;
  byId('time').textContent = two.format(Math.floor(ticks/6000)) + ':' +
    two.format(Math.floor(ticks/100)%60) + decimal + two.format(ticks%100);
  byId('level').textContent = course.level.replace('{0}', number.toLocaleString(lang));
  const position = number - 1;
  byId('landscape').style.backgroundPosition = (position%10 * 100/9) + '% ' + (Math.floor(position/10) * 100/9) + '%';
  byId('button').textContent = button;
  byId('open').href = 'pipcloudwheel://race/1-' + number + '-' + ticks;
}

language.value = preferred(navigator.languages);
language.addEventListener('change', render);
window.addEventListener('hashchange', render);
render();
