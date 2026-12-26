// The free-first funnel pieces shared by the yearly, peyarchi, rasi and nakshatra pages:
//   topicPicker(lang)  "What would you like to know?" chips. Nothing is shown until the visitor picks a topic;
//                      then ONE matching report card appears (free preview first), with the ₹99 pack as an optional
//                      alternative. "Only the free reading" keeps a free-only journey. Works without JavaScript
//                      (radio buttons + CSS); js/funnel.js only adds analytics and the video-topic hint.
//   feedbackBox(lang)  "Was this explanation useful?" 👍 / 👎 + optional note, sent to /api/feedback (no personal data).
// Prices come from lib/rv-pay.js (what the server charges), so a card can never show a different price.
import { PRICES } from '../lib/rv-pay.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const rupees = (k) => `₹${PRICES[k] / 100}`;

// Topic → report (V8 §13: the visitor's own choice decides; the page never picks for them)
export const TOPICS = ['jobs', 'career', 'marriage', 'couple', 'naming', 'muhurtham', 'abroad', 'star', 'complete'];

const T = {
  ta: {
    ask: 'இந்த ஆண்டு எதைப் பற்றி அதிகம் யோசிக்கிறீர்கள்?', sub: 'ஒன்றைத் தேர்வு செய்தால், அதற்குப் பொருத்தமான ஒரே ஒரு அறிக்கையைக் காட்டுவோம். தேர்வு செய்ய வேண்டிய கட்டாயமில்லை.',
    none: 'இலவசப் பலன் மட்டும் போதும்', free_note: 'சரி! மேலே உள்ள இலவசப் பலனும், இலவச ஜாதகமும் உங்களுக்கே.',
    topic: { jobs: 'வேலை, தேர்வு', career: 'தொழில், பணம்', marriage: 'திருமணம்', couple: 'ஜோடிப் பொருத்தம்', naming: 'குழந்தைப் பெயர்', muhurtham: 'நல்ல நாள்', abroad: 'வெளிநாடு', star: 'என் நட்சத்திரம்', complete: 'முழு வாழ்க்கை' },
    name: { jobs: 'வேலை & தேர்வு நேரம்', career: 'தொழில் & பணம்', marriage: 'திருமணம் & செவ்வாய் தோஷம்', couple: 'ஜோடிப் பொருத்த அறிக்கை', naming: 'குழந்தைப் பெயர் வழிகாட்டி', muhurtham: 'முகூர்த்த திட்டமிடல்', abroad: 'வெளிநாடு & NRI', star: 'பிறந்த நட்சத்திர ரகசியங்கள்', complete: 'முழு வாழ்க்கைத் தொகுப்பு' },
    what: {
      jobs: 'உங்கள் ஜாதகப்படி வேலை தேடல், தேர்வு, பதவி மாற்றத்துக்கு மரபில் சொல்லப்படும் சாதகமான காலங்கள்.',
      career: 'உங்களுக்குப் பொருந்தும் தொழில் வகைகள், பண வரவு, சேமிப்புப் பழக்கம் பற்றி உங்கள் ஜாதகம் சொல்வது.',
      marriage: 'திருமண வயது, 7-ஆம் இடம், செவ்வாய் தோஷம் உண்டா இல்லையா என்பதற்கான கணக்கு, விளக்கத்துடன்.',
      couple: 'இருவரின் ஜாதகமும்: 10 பொருத்தங்கள் ஒவ்வொன்றும் ஏன் பொருந்துகிறது, ஏன் இல்லை என்ற காரணத்துடன்.',
      naming: 'குழந்தையின் நட்சத்திரம், பாதத்துக்கான தொடக்க எழுத்துகள், பொருளுடன் பெயர்கள்.',
      muhurtham: 'திருமணம், கிரகப்பிரவேசம் உள்ளிட்ட 9 நிகழ்வுகளுக்கு, உங்கள் நட்சத்திரப்படி அடுத்த 6 மாத நல்ல நாட்கள்.',
      abroad: 'வெளிநாட்டுப் பயணம், படிப்பு, வேலை பற்றி உங்கள் ஜாதகத்தின் 9, 12-ஆம் இடங்கள் சொல்வது.',
      star: 'உங்கள் நட்சத்திர தெய்வம், பிறந்த நாளின் பஞ்சாங்கம், நட்சத்திரப் பிறந்தநாள் தேதிகள்.',
      complete: 'பிறப்பு, தொழில், திருமணம் மூன்றும் சேர்த்து, 12 மாத வழிகாட்டி, மாதம் ஒரு மின்னஞ்சல்.'
    },
    inside: 'உள்ளே என்ன இருக்கும், கருத்துகள்',
    sample: 'மாதிரி அறிக்கை (கற்பனை நபர்)',
    preview: 'இலவச முன்னோட்டம் பார்க்க', once: 'ஒரு முறை மட்டும் கட்டணம் · முதலில் இலவச முன்னோட்டம்', pack: 'எல்லாம் சேர்த்து வேண்டுமா? முழு வாழ்க்கைத் தொகுப்பு', sample: 'மாதிரி அறிக்கை (கற்பனை நபர்)',
    fb_q: 'இந்த விளக்கம் உங்களுக்கு பயனுள்ளதாக இருந்ததா?', yes: 'ஆம்', no: 'இல்லை', fb_more: 'எதைச் சேர்க்கலாம் அல்லது மாற்றலாம்? (விருப்பம்; பெயர், பிறந்த விவரம் வேண்டாம்)', fb_send: 'அனுப்பு', fb_thanks: 'நன்றி! உங்கள் கருத்து எங்களுக்கு உதவும்.'
  },
  te: {
    ask: 'ఈ సంవత్సరం దేని గురించి ఎక్కువగా ఆలోచిస్తున్నారు?', sub: 'ఒకటి ఎంచుకుంటే, దానికి సరిపోయే ఒకే ఒక నివేదిక చూపిస్తాం. ఎంచుకోవడం తప్పనిసరి కాదు.',
    none: 'ఉచిత ఫలితం చాలు', free_note: 'సరే! పైన ఉన్న ఉచిత ఫలితం, ఉచిత జాతకం మీ కోసమే.',
    topic: { jobs: 'ఉద్యోగం, పరీక్షలు', career: 'వృత్తి, డబ్బు', marriage: 'వివాహం', couple: 'జంట పొంతన', naming: 'పిల్లల పేరు', muhurtham: 'మంచి రోజు', abroad: 'విదేశం', star: 'నా నక్షత్రం', complete: 'పూర్తి జీవితం' },
    name: { jobs: 'ఉద్యోగం & పరీక్షల సమయం', career: 'వృత్తి & డబ్బు', marriage: 'వివాహం & కుజ దోషం', couple: 'జంట పొంతన నివేదిక', naming: 'పిల్లల పేరు గైడ్', muhurtham: 'ముహూర్త ప్లానర్', abroad: 'విదేశం & NRI', star: 'జన్మ నక్షత్ర రహస్యాలు', complete: 'పూర్తి జీవిత ప్యాక్' },
    what: {
      jobs: 'మీ జాతకం ప్రకారం ఉద్యోగ వెతుకులాట, పరీక్షలు, పదోన్నతికి సంప్రదాయంగా చెప్పే అనుకూల కాలాలు.',
      career: 'మీకు సరిపోయే వృత్తులు, ఆదాయం, పొదుపు అలవాట్ల గురించి మీ జాతకం చెప్పేది.',
      marriage: 'వివాహ వయస్సు, 7వ స్థానం, కుజ దోషం ఉందా లేదా అనే లెక్క, వివరణతో.',
      couple: 'ఇద్దరి జాతకాలు: 10 పొంతనలు ఒక్కొక్కటి ఎందుకు కుదురుతుంది, ఎందుకు కుదరదు అనే కారణంతో.',
      naming: 'పిల్లల నక్షత్రం, పాదానికి తగిన మొదటి అక్షరాలు, అర్థంతో పేర్లు.',
      muhurtham: 'వివాహం, గృహప్రవేశం సహా 9 కార్యాలకు మీ నక్షత్రం ప్రకారం రాబోయే 6 నెలల మంచి రోజులు.',
      abroad: 'విదేశీ ప్రయాణం, చదువు, ఉద్యోగం గురించి మీ జాతకంలోని 9, 12 స్థానాలు చెప్పేది.',
      star: 'మీ నక్షత్ర దేవత, పుట్టిన రోజు పంచాంగం, నక్షత్ర జన్మదిన తేదీలు.',
      complete: 'జననం, వృత్తి, వివాహం మూడూ కలిపి, 12 నెలల గైడ్, నెలకు ఒక ఇమెయిల్.'
    },
    inside: 'లోపల ఏముంటుంది, సమీక్షలు',
    sample: 'నమూనా నివేదిక (కల్పిత వ్యక్తి)',
    preview: 'ఉచిత ప్రివ్యూ చూడండి', once: 'ఒకేసారి చెల్లింపు · ముందు ఉచిత ప్రివ్యూ', pack: 'అన్నీ కలిపి కావాలా? పూర్తి జీవిత ప్యాక్', sample: 'నమూనా నివేదిక (కల్పిత వ్యక్తి)',
    fb_q: 'ఈ వివరణ మీకు ఉపయోగపడిందా?', yes: 'అవును', no: 'లేదు', fb_more: 'ఏమి చేర్చాలి లేదా మార్చాలి? (ఐచ్ఛికం; పేరు, జనన వివరాలు వద్దు)', fb_send: 'పంపండి', fb_thanks: 'ధన్యవాదాలు! మీ అభిప్రాయం మాకు సహాయపడుతుంది.'
  },
  hi: {
    ask: 'इस साल आप किस बारे में सबसे ज़्यादा सोच रहे हैं?', sub: 'एक चुनें, तो हम उससे मेल खाती सिर्फ़ एक रिपोर्ट दिखाएंगे। चुनना ज़रूरी नहीं है।',
    none: 'मुफ़्त फल ही काफ़ी है', free_note: 'ठीक है! ऊपर का मुफ़्त फल और मुफ़्त कुंडली आपके लिए ही हैं।',
    topic: { jobs: 'नौकरी, परीक्षा', career: 'करियर, पैसा', marriage: 'विवाह', couple: 'जोड़ी मिलान', naming: 'बच्चे का नाम', muhurtham: 'शुभ दिन', abroad: 'विदेश', star: 'मेरा नक्षत्र', complete: 'पूरा जीवन' },
    name: { jobs: 'नौकरी और परीक्षा का समय', career: 'करियर और पैसा', marriage: 'विवाह और मंगल दोष', couple: 'जोड़ी मिलान रिपोर्ट', naming: 'बच्चे के नाम की गाइड', muhurtham: 'मुहूर्त प्लानर', abroad: 'विदेश और NRI', star: 'जन्म नक्षत्र के रहस्य', complete: 'फुल लाइफ पैक' },
    what: {
      jobs: 'आपकी कुंडली के अनुसार नौकरी, परीक्षा और पदोन्नति के लिए परंपरा में बताए गए अनुकूल समय।',
      career: 'आपके लिए उपयुक्त काम, आय और बचत की आदतों के बारे में आपकी कुंडली क्या कहती है।',
      marriage: 'विवाह की उम्र, सातवां भाव, मंगल दोष है या नहीं इसकी गणना, समझाकर।',
      couple: 'दोनों की कुंडली: हर मिलान क्यों बैठता है या नहीं, कारण के साथ।',
      naming: 'बच्चे के नक्षत्र और पद के अनुसार पहले अक्षर, अर्थ सहित नाम।',
      muhurtham: 'विवाह, गृहप्रवेश समेत 9 कामों के लिए आपके नक्षत्र के अनुसार अगले 6 महीने के शुभ दिन।',
      abroad: 'विदेश यात्रा, पढ़ाई और नौकरी पर आपकी कुंडली के 9वें और 12वें भाव क्या कहते हैं।',
      star: 'आपके नक्षत्र के देवता, जन्म के दिन का पंचांग, नक्षत्र जन्मदिन की तारीख़ें।',
      complete: 'जन्म, करियर, विवाह तीनों एक साथ, 12 महीने की गाइड और हर महीने एक ईमेल।'
    },
    inside: 'रिपोर्ट में क्या है, समीक्षाएं',
    sample: 'नमूना रिपोर्ट (काल्पनिक व्यक्ति)',
    preview: 'मुफ़्त झलक देखें', once: 'सिर्फ़ एक बार भुगतान · पहले मुफ़्त झलक', pack: 'सब कुछ एक साथ चाहिए? फुल लाइफ पैक', sample: 'नमूना रिपोर्ट (काल्पनिक व्यक्ति)',
    fb_q: 'क्या यह जानकारी आपके काम की थी?', yes: 'हाँ', no: 'नहीं', fb_more: 'क्या जोड़ें या बदलें? (वैकल्पिक; नाम या जन्म विवरण न लिखें)', fb_send: 'भेजें', fb_thanks: 'धन्यवाद! आपकी राय हमारी मदद करेगी।'
  },
  en: {
    ask: 'What are you thinking about most this year?', sub: 'Pick one and we will show the one report that fits it. You do not have to pick anything.',
    none: 'Just the free reading', free_note: 'Sure! The free reading above and the free birth chart are all yours.',
    topic: { jobs: 'Job, exams', career: 'Career, money', marriage: 'Marriage', couple: 'Couple match', naming: 'Baby name', muhurtham: 'Good dates', abroad: 'Abroad', star: 'My birth star', complete: 'Whole life' },
    name: { jobs: 'Job & Exam Timing', career: 'Career & Money', marriage: 'Marriage & Chevvai Dosham', couple: 'Couple Match Report', naming: 'Baby Name Guide', muhurtham: 'Muhurtham Planner', abroad: 'Abroad & NRI', star: 'Birth Star Secrets', complete: 'Full Life Pack' },
    what: {
      jobs: 'The periods tradition links with job search, exams and promotion, worked out from your own chart.',
      career: 'What your chart says about suitable work, income and saving habits.',
      marriage: 'Marriage timing, the 7th house, and whether Chevvai dosham applies, with the working shown.',
      couple: 'Both charts: each of the 10 poruthams with the reason it matches or not.',
      naming: 'Starting letters for the baby\'s star and padam, and names with meanings.',
      muhurtham: 'Good dates for 9 events (wedding, housewarming and more) over the next 6 months, from your star.',
      abroad: 'What the 9th and 12th houses of your chart say about travel, study and work abroad.',
      star: 'Your star\'s deity, the panchangam of the day you were born, and your star birthdays.',
      complete: 'Birth, career and marriage together, a 12-month guide and one email a month.'
    },
    inside: 'What is inside, and reviews',
    preview: 'See the free preview', once: 'One-time payment · free preview first', pack: 'Want everything together? Full Life Pack', sample: 'Sample report (fictional person)',
    fb_q: 'Was this explanation useful?', yes: 'Yes', no: 'No', fb_more: 'What should we add or change? (optional; please no names or birth details)', fb_send: 'Send', fb_thanks: 'Thank you! Your feedback helps us.'
  }
};
// Feedback wording for the other site languages (pages in these languages get only the feedback box)
const FB = {
  kn: ['ಈ ವಿವರಣೆ ನಿಮಗೆ ಉಪಯುಕ್ತವಾಗಿತ್ತೇ?', 'ಹೌದು', 'ಇಲ್ಲ', 'ಏನು ಸೇರಿಸಬೇಕು ಅಥವಾ ಬದಲಿಸಬೇಕು? (ಐಚ್ಛಿಕ; ಹೆಸರು, ಜನ್ಮ ವಿವರ ಬೇಡ)', 'ಕಳುಹಿಸಿ', 'ಧನ್ಯವಾದ! ನಿಮ್ಮ ಅಭಿಪ್ರಾಯ ನಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತದೆ.'],
  ml: ['ഈ വിശദീകരണം നിങ്ങൾക്ക് ഉപകാരപ്പെട്ടോ?', 'അതെ', 'ഇല്ല', 'എന്ത് ചേർക്കണം, മാറ്റണം? (ഐച്ഛികം; പേര്, ജനന വിവരങ്ങൾ വേണ്ട)', 'അയയ്ക്കുക', 'നന്ദി! നിങ്ങളുടെ അഭിപ്രായം ഞങ്ങളെ സഹായിക്കും.'],
  mr: ['ही माहिती तुम्हाला उपयोगी वाटली का?', 'हो', 'नाही', 'काय जोडावे किंवा बदलावे? (ऐच्छिक; नाव, जन्म तपशील नको)', 'पाठवा', 'धन्यवाद! तुमचा अभिप्राय आम्हाला मदत करतो.'],
  bn: ['এই ব্যাখ্যাটি কি আপনার কাজে লেগেছে?', 'হ্যাঁ', 'না', 'কী যোগ বা বদল করা উচিত? (ঐচ্ছিক; নাম বা জন্মের তথ্য দেবেন না)', 'পাঠান', 'ধন্যবাদ! আপনার মতামত আমাদের সাহায্য করে।'],
  gu: ['શું આ સમજૂતી તમને ઉપયોગી લાગી?', 'હા', 'ના', 'શું ઉમેરવું કે બદલવું? (વૈકલ્પિક; નામ કે જન્મ વિગતો નહીં)', 'મોકલો', 'આભાર! તમારો અભિપ્રાય અમને મદદ કરે છે.'],
  or: ['ଏହି ବ୍ୟାଖ୍ୟା ଆପଣଙ୍କୁ ଉପଯୋଗୀ ଲାଗିଲା କି?', 'ହଁ', 'ନା', 'କଣ ଯୋଡ଼ିବା ବା ବଦଳାଇବା ଉଚିତ? (ଇଚ୍ଛାଧୀନ; ନାମ ବା ଜନ୍ମ ବିବରଣୀ ନୁହେଁ)', 'ପଠାନ୍ତୁ', 'ଧନ୍ୟବାଦ! ଆପଣଙ୍କ ମତାମତ ଆମକୁ ସାହାଯ୍ୟ କରେ।']
};
const fbText = (lang) => (T[lang] ? T[lang] : FB[lang] ? Object.fromEntries(['fb_q', 'yes', 'no', 'fb_more', 'fb_send', 'fb_thanks'].map((k, i) => [k, FB[lang][i]])) : T.en);

let uid = 0;
// topics: which chips to show (default all). suggest: a topic the page/episode is about (only highlighted, never picked).
export function topicPicker(lang, { topics = TOPICS, suggest = '', context = '' } = {}) {
  const t = T[lang];
  if (!t) return '';
  const id = `tp${++uid}`;
  const chips = topics.map((k) => `<input type="radio" name="${id}" id="${id}-${k}" value="${k}"><label for="${id}-${k}"${k === suggest ? ' class="tp-hint"' : ''}>${esc(t.topic[k])}</label>`).join('')
    + `<input type="radio" name="${id}" id="${id}-none" value="none"><label for="${id}-none" class="tp-none">${esc(t.none)}</label>`;
  const card = (k) => `<div class="tp-card" data-topic="${k}"><h3>${esc(t.name[k])}</h3><p>${esc(t.what[k])}</p>
      <p class="cta-row"><a class="btn" href="reports?report=${k}&amp;lang=${lang}&amp;from=${encodeURIComponent(context || 'topic')}" data-funnel="${k}">${esc(t.preview)} →</a></p>
      <p class="price"><b>${rupees(k)}</b> · ${esc(t.once)} · <a href="reports?sample=${k}&amp;lang=${lang}" data-funnel-sample="${k}">${esc(t.sample)}</a></p>
      ${k === 'complete' ? '' : `<p class="price"><a href="reports?report=complete&amp;lang=${lang}&amp;from=${encodeURIComponent(context || 'topic')}" data-funnel="complete">${esc(t.pack)} · ${rupees('complete')} →</a></p>`}</div>`;
  return `<section class="tp" data-paid data-tp="${id}"><h2 class="h3">${esc(t.ask)}</h2><p class="muted">${esc(t.sub)}</p>
  <div class="tp-chips" role="radiogroup" aria-label="${esc(t.ask)}">${chips}
  <div class="tp-cards">${topics.map(card).join('')}<div class="tp-card" data-topic="none"><p>${esc(t.free_note)}</p></div></div></div></section>`;
}

// Report names and one-line descriptions, for the reviews page
export const productText = (lang) => T[lang] || T.en;

export function feedbackBox(lang, page) {
  const t = fbText(lang);
  return `<section class="fb" data-fb="${esc(page)}"><p class="fb-q">${esc(t.fb_q)}</p>
  <p class="fb-row"><button type="button" class="btn btn-ghost" data-v="1">👍 ${esc(t.yes)}</button> <button type="button" class="btn btn-ghost" data-v="0">👎 ${esc(t.no)}</button></p>
  <form class="fb-more" hidden><label for="fb-${esc(page)}">${esc(t.fb_more)}</label><textarea id="fb-${esc(page)}" maxlength="500" rows="3"></textarea><button type="submit" class="btn">${esc(t.fb_send)}</button></form>
  <p class="fb-thanks" hidden>${esc(t.fb_thanks)}</p></section>`;
}
