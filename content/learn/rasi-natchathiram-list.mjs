// 12 rasis and their 27 nakshatras with padams, in one table. Added 25 Dec 2026: "<rasi> rasi natchathiram"
// searches were 22K of the site's 62K Google impressions in the 28 days to 21 Dec 2026 (Search Console).
// The table is built from the fixed zodiac maths (each rasi = 9 padams), not typed by hand.
const RASI = {
  ta: ['மேஷம்', 'ரிஷபம்', 'மிதுனம்', 'கடகம்', 'சிம்மம்', 'கன்னி', 'துலாம்', 'விருச்சிகம்', 'தனுசு', 'மகரம்', 'கும்பம்', 'மீனம்'],
  te: ['మేషం', 'వృషభం', 'మిథునం', 'కర్కాటకం', 'సింహం', 'కన్య', 'తుల', 'వృశ్చికం', 'ధనుస్సు', 'మకరం', 'కుంభం', 'మీనం'],
  hi: ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'],
  en: ['Mesha (Aries)', 'Vrishabha (Taurus)', 'Mithuna (Gemini)', 'Karka (Cancer)', 'Simha (Leo)', 'Kanya (Virgo)', 'Tula (Libra)', 'Vrischika (Scorpio)', 'Dhanu (Sagittarius)', 'Makara (Capricorn)', 'Kumbha (Aquarius)', 'Meena (Pisces)']
};
const RASI_EN = {
  ta: ['Mesham', 'Rishabam', 'Mithunam', 'Kadagam', 'Simmam', 'Kanni', 'Thulam', 'Viruchigam', 'Dhanusu', 'Magaram', 'Kumbam', 'Meenam'],
  te: ['Mesham', 'Vrushabham', 'Mithunam', 'Karkatakam', 'Simham', 'Kanya', 'Tula', 'Vruschikam', 'Dhanussu', 'Makaram', 'Kumbham', 'Meenam'],
  hi: ['Mesh', 'Vrishabh', 'Mithun', 'Kark', 'Singh', 'Kanya', 'Tula', 'Vrishchik', 'Dhanu', 'Makar', 'Kumbh', 'Meen']
};
const NAK = {
  ta: ['அஸ்வினி', 'பரணி', 'கார்த்திகை', 'ரோகிணி', 'மிருகசீரிடம்', 'திருவாதிரை', 'புனர்பூசம்', 'பூசம்', 'ஆயில்யம்', 'மகம்', 'பூரம்', 'உத்திரம்', 'அஸ்தம்', 'சித்திரை', 'சுவாதி', 'விசாகம்', 'அனுஷம்', 'கேட்டை', 'மூலம்', 'பூராடம்', 'உத்திராடம்', 'திருவோணம்', 'அவிட்டம்', 'சதயம்', 'பூரட்டாதி', 'உத்திரட்டாதி', 'ரேவதி'],
  te: ['అశ్విని', 'భరణి', 'కృత్తిక', 'రోహిణి', 'మృగశిర', 'ఆరుద్ర', 'పునర్వసు', 'పుష్యమి', 'ఆశ్లేష', 'మఖ', 'పుబ్బ', 'ఉత్తర', 'హస్త', 'చిత్త', 'స్వాతి', 'విశాఖ', 'అనూరాధ', 'జ్యేష్ఠ', 'మూల', 'పూర్వాషాఢ', 'ఉత్తరాషాఢ', 'శ్రవణం', 'ధనిష్ఠ', 'శతభిషం', 'పూర్వాభాద్ర', 'ఉత్తరాభాద్ర', 'రేవతి'],
  hi: ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाति', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती'],
  en: ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati']
};
const SLUG = ['mesha', 'vrishabha', 'mithuna', 'karka', 'simha', 'kanya', 'tula', 'vrischika', 'dhanu', 'makara', 'kumbha', 'meena'];
const NSLUG = ['ashwini', 'bharani', 'krittika', 'rohini', 'mrigashira', 'ardra', 'punarvasu', 'pushya', 'ashlesha', 'magha', 'purva-phalguni', 'uttara-phalguni', 'hasta', 'chitra', 'swati', 'vishakha', 'anuradha', 'jyeshtha', 'mula', 'purva-ashadha', 'uttara-ashadha', 'shravana', 'dhanishta', 'shatabhisha', 'purva-bhadrapada', 'uttara-bhadrapada', 'revati'];
const PADA = { ta: ['பாதம்', '1–4 பாதங்கள்'], te: ['పాదం', '1–4 పాదాలు'], hi: ['चरण', 'चारों चरण'], en: ['pada', 'all 4 padas'] };
const HEAD = { ta: ['ராசி', 'நட்சத்திரங்கள் (பாதம்)'], te: ['రాశి', 'నక్షత్రాలు (పాదం)'], hi: ['राशि', 'नक्षत्र (चरण)'], en: ['Rasi', 'Nakshatras (padas)'] };
const PAGES = ['ta', 'hi']; // languages that have rasi + nakshatra pages

function starsOf(r) {
  const out = [];
  for (let q = 9 * r; q < 9 * r + 9; q++) { const star = Math.floor(q / 4), last = out[out.length - 1]; if (last && last.star === star) last.padas.push((q % 4) + 1); else out.push({ star, padas: [(q % 4) + 1] }); }
  return out;
}
const padaText = (l, p) => (p.length === 4 ? PADA[l][1] : `${p.join(', ')} ${PADA[l][0]}`);
function table(l) {
  const own = PAGES.includes(l);
  const rows = SLUG.map((s, r) => {
    const rasi = own ? `<a href="rasi/${l}/${s}/">${RASI[l][r]}</a>` : `<a href="rasi-palan/${l}/${s}/">${RASI[l][r]}</a>`;
    const en = RASI_EN[l] ? `<br><small>${RASI_EN[l][r]}</small>` : '';
    const stars = starsOf(r).map((n) => `${own ? `<a href="nakshatra/${l}/${NSLUG[n.star]}/">${NAK[l][n.star]}</a>` : NAK[l][n.star]} (${padaText(l, n.padas)})`).join(', ');
    return `<tr><th scope="row">${rasi}${en}</th><td>${stars}</td></tr>`;
  }).join('');
  return `<div class="table-wrap"><table><thead><tr><th scope="col">${HEAD[l][0]}</th><th scope="col">${HEAD[l][1]}</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}
// the 9 stars that are split between two rasis
function splitList(l, joiner) {
  const out = [];
  for (let n = 0; n < 27; n++) {
    const a = Math.floor((4 * n) / 9), b = Math.floor((4 * n + 3) / 9);
    if (a !== b) {
      const first = []; for (let p = 1; p <= 4; p++) if (Math.floor((4 * n + p - 1) / 9) === a) first.push(p);
      const second = [1, 2, 3, 4].filter((p) => !first.includes(p));
      out.push(`<li><strong>${NAK[l][n]}</strong>: ${padaText(l, first)} → ${RASI[l][a]}${joiner}${padaText(l, second)} → ${RASI[l][b]}</li>`);
    }
  }
  return `<ul>${out.join('')}</ul>`;
}

export default {
  slug: 'rasi-natchathiram-list', publish: '2026-12-25', tool: 'chart', video: { ta: '', te: '', en: '' },
  text: {
    ta: {
      title: '12 ராசி நட்சத்திரங்கள் பட்டியல், பாதங்களுடன் (Rasi Natchathiram List in Tamil)',
      h1: '12 ராசிகளும் 27 நட்சத்திரங்களும்: முழுப் பட்டியல்',
      desc: 'Rasi natchathiram list in Tamil: மேஷம் முதல் மீனம் வரை ஒவ்வொரு ராசியிலும் உள்ள நட்சத்திரங்கள், பாதங்களுடன். இரண்டு ராசிகளில் பிரியும் 9 நட்சத்திரங்கள், உங்கள் ராசியைக் கண்டுபிடிக்கும் வழி.',
      lede: 'எந்த நட்சத்திரம் எந்த ராசியில் வரும்? கார்த்திகை மேஷமா, ரிஷபமா? ஒரே அட்டவணையில் 12 ராசிகளும் அவற்றின் நட்சத்திர பாதங்களும்.',
      keywords: 'rasi natchathiram list in tamil, ராசி நட்சத்திரங்கள் பட்டியல், 12 ராசி 27 நட்சத்திரம், நட்சத்திர பாதம் ராசி, kadagam rasi natchathiram list, meena rasi natchathiram list',
      key: ['ஒவ்வொரு ராசியிலும் சரியாக 9 நட்சத்திர பாதங்கள் (2¼ நட்சத்திரம்) உள்ளன.', '27 நட்சத்திரம் × 4 பாதம் = 108 பாதம்; 108 ÷ 12 ராசி = 9.', 'ஒரு பாதம் = 3° 20′; ஒரு ராசி = 30°.', '9 நட்சத்திரங்கள் இரண்டு ராசிகளில் பிரிகின்றன: அங்கே பாதமே ராசியைத் தீர்மானிக்கும்.'],
      sections: [
        { h: '12 ராசி நட்சத்திரங்கள் அட்டவணை', html: `<p>ராசி அல்லது நட்சத்திரத்தைத் தொட்டால் அதன் முழுப் பக்கம் திறக்கும் (குணங்கள், இன்றைய பலன், பொருத்தம்).</p>${table('ta')}` },
        { h: 'இரண்டு ராசிகளில் பிரியும் நட்சத்திரங்கள்', html: `<p>இந்த 9 நட்சத்திரங்களில் பிறந்தவர்களுக்கு நட்சத்திரம் மட்டும் போதாது; பாதம் தெரிந்தால்தான் ராசி தெரியும்:</p>${splitList('ta', '; ')}` },
        { h: 'உங்கள் ராசி, நட்சத்திரம் எப்படித் தெரியும்?', html: '<p>நீங்கள் பிறந்த நேரத்தில் சந்திரன் இருந்த இடமே உங்கள் ஜன்ம ராசியும் நட்சத்திரமும். சந்திரன் ஒரு நட்சத்திரத்தை சுமார் ஒரு நாளில் கடப்பதால், பிறந்த தேதியுடன் நேரமும் ஊரும் தேவை. RasiVani இலவச ஜாதகத்தில் இவற்றைக் கொடுத்தால் ராசி, நட்சத்திரம், பாதம் மூன்றும் வரும்.</p><p>கவனிக்க: இது சந்திர ராசி. ஆங்கில மாதத்தை வைத்துச் சொல்லும் "சன் சைன்" வேறு; அது இந்திய ஜோதிட ராசி பலனுக்குப் பயன்படாது.</p>' }
      ],
      faq: [
        ['ஒரு ராசியில் எத்தனை நட்சத்திரங்கள்?', 'ஒவ்வொரு ராசியிலும் 9 பாதங்கள், அதாவது இரண்டே கால் நட்சத்திரம். அதனால் சில ராசிகளில் 3 நட்சத்திரப் பெயர்கள் வரும், ஆனால் முழுமையாக இருப்பது இரண்டு மட்டுமே.'],
        ['கார்த்திகை நட்சத்திரம் எந்த ராசி?', 'கார்த்திகை 1-ஆம் பாதம் மேஷம்; 2, 3, 4-ஆம் பாதங்கள் ரிஷபம்.'],
        ['உத்திரம் நட்சத்திரம் எந்த ராசி?', 'உத்திரம் 1-ஆம் பாதம் சிம்மம்; 2, 3, 4-ஆம் பாதங்கள் கன்னி.'],
        ['ராசி பலன் பார்க்க எதைப் பயன்படுத்த வேண்டும்?', 'சந்திர ராசியை (ஜன்ம ராசி). லக்னம் வேறு; அது ஜாதக ஆய்வுக்குப் பயன்படும்.']
      ],
      sources: ['சூர்ய சித்தாந்தம் மற்றும் பாரம்பரிய பஞ்சாங்கங்களில் உள்ள நட்சத்திர-பாத-ராசி பிரிவு (27 × 4 = 108, 12 × 9)', 'Brihat Parashara Hora Shastra, ராசி மற்றும் நட்சத்திர அத்தியாயங்கள்'],
      cta: 'உங்கள் ராசி, நட்சத்திரம், பாதம் அறிய'
    },
    te: {
      title: '12 రాశులు, 27 నక్షత్రాల జాబితా పాదాలతో (Rasi Nakshatralu List)',
      h1: '12 రాశులు, 27 నక్షత్రాలు: పూర్తి జాబితా',
      desc: 'Rasi nakshatralu list in Telugu: మేషం నుండి మీనం వరకు ప్రతి రాశిలో ఉన్న నక్షత్రాలు, పాదాలతో. రెండు రాశుల్లో విడిపోయే 9 నక్షత్రాలు, మీ రాశిని కనుగొనే విధానం.',
      lede: 'ఏ నక్షత్రం ఏ రాశిలో వస్తుంది? కృత్తిక మేషమా, వృషభమా? ఒకే పట్టికలో 12 రాశులు, వాటి నక్షత్ర పాదాలు.',
      keywords: 'rasi nakshatralu list telugu, రాశి నక్షత్రాలు, 12 రాశులు 27 నక్షత్రాలు, నక్షత్ర పాదం రాశి, ఏ నక్షత్రం ఏ రాశి',
      key: ['ప్రతి రాశిలో సరిగ్గా 9 నక్షత్ర పాదాలు (2¼ నక్షత్రాలు) ఉంటాయి.', '27 నక్షత్రాలు × 4 పాదాలు = 108; 108 ÷ 12 రాశులు = 9.', 'ఒక పాదం = 3° 20′; ఒక రాశి = 30°.', '9 నక్షత్రాలు రెండు రాశుల్లో విడిపోతాయి: అక్కడ పాదమే రాశిని నిర్ణయిస్తుంది.'],
      sections: [
        { h: '12 రాశుల నక్షత్రాల పట్టిక', html: `<p>రాశి పేరు నొక్కితే ఆ రాశికి ఈ రోజు ఫలాలు తెరుచుకుంటాయి.</p>${table('te')}` },
        { h: 'రెండు రాశుల్లో విడిపోయే నక్షత్రాలు', html: `<p>ఈ 9 నక్షత్రాల్లో పుట్టినవారికి నక్షత్రం మాత్రమే సరిపోదు; పాదం తెలిస్తేనే రాశి తెలుస్తుంది:</p>${splitList('te', '; ')}` },
        { h: 'మీ రాశి, నక్షత్రం ఎలా తెలుస్తుంది?', html: '<p>మీరు పుట్టిన సమయంలో చంద్రుడు ఉన్న స్థానమే మీ జన్మ రాశి, జన్మ నక్షత్రం. చంద్రుడు ఒక నక్షత్రాన్ని సుమారు ఒక రోజులో దాటుతాడు, అందుకే పుట్టిన తేదీతో పాటు సమయం, ఊరు కూడా కావాలి. RasiVani ఉచిత జాతకంలో ఇవి ఇస్తే రాశి, నక్షత్రం, పాదం మూడూ వస్తాయి.</p><p>గమనిక: ఇది చంద్ర రాశి. ఇంగ్లీష్ నెలను బట్టి చెప్పే "సన్ సైన్" వేరు; అది భారతీయ రాశి ఫలాలకు పనికిరాదు.</p>' }
      ],
      faq: [
        ['ఒక రాశిలో ఎన్ని నక్షత్రాలు?', 'ప్రతి రాశిలో 9 పాదాలు, అంటే రెండుంబావు నక్షత్రాలు. అందుకే కొన్ని రాశుల్లో 3 నక్షత్రాల పేర్లు కనిపిస్తాయి, కానీ పూర్తిగా ఉండేవి రెండే.'],
        ['కృత్తిక నక్షత్రం ఏ రాశి?', 'కృత్తిక 1వ పాదం మేషం; 2, 3, 4 పాదాలు వృషభం.'],
        ['ఉత్తర నక్షత్రం ఏ రాశి?', 'ఉత్తర 1వ పాదం సింహం; 2, 3, 4 పాదాలు కన్య.'],
        ['రాశి ఫలాలు చూడటానికి ఏది వాడాలి?', 'చంద్ర రాశిని (జన్మ రాశి). లగ్నం వేరు; అది జాతక విశ్లేషణకు ఉపయోగపడుతుంది.']
      ],
      sources: ['సూర్య సిద్ధాంతం, సాంప్రదాయ పంచాంగాల్లోని నక్షత్ర-పాద-రాశి విభజన (27 × 4 = 108, 12 × 9)', 'Brihat Parashara Hora Shastra, రాశి మరియు నక్షత్ర అధ్యాయాలు'],
      cta: 'మీ రాశి, నక్షత్రం, పాదం తెలుసుకోండి'
    },
    hi: {
      title: '12 राशियों के नक्षत्र और चरण: पूरी सूची (Rashi Nakshatra List)',
      h1: '12 राशियाँ और 27 नक्षत्र: पूरी सूची',
      desc: 'Rashi nakshatra list in Hindi: मेष से मीन तक हर राशि में कौन से नक्षत्र और चरण आते हैं। दो राशियों में बँटने वाले 9 नक्षत्र, और अपनी राशि जानने का तरीका।',
      lede: 'कौन सा नक्षत्र किस राशि में आता है? कृत्तिका मेष है या वृषभ? एक ही तालिका में 12 राशियाँ और उनके नक्षत्र-चरण।',
      keywords: 'rashi nakshatra list, राशि नक्षत्र सूची, 12 राशि 27 नक्षत्र, नक्षत्र चरण राशि, कौन सा नक्षत्र किस राशि में',
      key: ['हर राशि में ठीक 9 नक्षत्र-चरण (सवा दो नक्षत्र) होते हैं।', '27 नक्षत्र × 4 चरण = 108; 108 ÷ 12 राशि = 9।', 'एक चरण = 3° 20′; एक राशि = 30°।', '9 नक्षत्र दो राशियों में बँटते हैं: वहाँ चरण से ही राशि तय होती है।'],
      sections: [
        { h: '12 राशियों के नक्षत्र: तालिका', html: `<p>राशि या नक्षत्र पर टैप करें, उसका पूरा पेज खुलेगा (स्वभाव, आज का फल, मिलान)।</p>${table('hi')}` },
        { h: 'दो राशियों में बँटने वाले नक्षत्र', html: `<p>इन 9 नक्षत्रों में जन्मे लोगों के लिए नक्षत्र काफ़ी नहीं; चरण पता हो तभी राशि पता चलती है:</p>${splitList('hi', '; ')}` },
        { h: 'अपनी राशि और नक्षत्र कैसे जानें?', html: '<p>जन्म के समय चंद्रमा जहाँ था, वही आपकी जन्म राशि और जन्म नक्षत्र है। चंद्रमा लगभग एक दिन में एक नक्षत्र पार करता है, इसलिए जन्म तिथि के साथ समय और स्थान भी चाहिए। RasiVani की मुफ़्त कुंडली में ये डालें, राशि, नक्षत्र और चरण तीनों मिल जाएँगे।</p><p>ध्यान दें: यह चंद्र राशि है। अंग्रेज़ी महीने से बताई जाने वाली "सन साइन" अलग है; वह भारतीय राशिफल के लिए नहीं है।</p>' }
      ],
      faq: [
        ['एक राशि में कितने नक्षत्र होते हैं?', 'हर राशि में 9 चरण, यानी सवा दो नक्षत्र। इसलिए कुछ राशियों में 3 नक्षत्रों के नाम आते हैं, पर पूरे केवल दो होते हैं।'],
        ['कृत्तिका नक्षत्र किस राशि में है?', 'कृत्तिका का पहला चरण मेष में; दूसरा, तीसरा और चौथा चरण वृषभ में।'],
        ['उत्तरा फाल्गुनी किस राशि में है?', 'पहला चरण सिंह में; दूसरा, तीसरा और चौथा चरण कन्या में।'],
        ['राशिफल के लिए कौन सी राशि देखें?', 'चंद्र राशि (जन्म राशि)। लग्न अलग है; वह कुंडली विश्लेषण में काम आता है।']
      ],
      sources: ['सूर्य सिद्धांत और पारंपरिक पंचांगों में नक्षत्र-चरण-राशि विभाजन (27 × 4 = 108, 12 × 9)', 'Brihat Parashara Hora Shastra, राशि और नक्षत्र अध्याय'],
      cta: 'अपनी राशि, नक्षत्र और चरण जानें'
    },
    en: {
      title: 'Rasi and Nakshatra List: which star is in which rasi (with padas)',
      h1: 'The 12 rasis and their 27 nakshatras: full list',
      desc: 'Which nakshatra belongs to which rasi? Full table of the 12 rasis with their nakshatras and padas, the 9 stars split between two rasis, and how to find your own.',
      lede: 'Is Krittika in Mesha or Vrishabha? One table with all 12 rasis and the nakshatra padas inside each.',
      keywords: 'rasi nakshatra list, nakshatra rasi table, which nakshatra in which rasi, nakshatra pada rasi, 27 nakshatras 12 rasis',
      key: ['Every rasi holds exactly 9 nakshatra padas (2¼ stars).', '27 stars × 4 padas = 108; 108 ÷ 12 rasis = 9.', 'One pada = 3° 20′; one rasi = 30°.', '9 stars are split between two rasis: there the pada decides the rasi.'],
      sections: [
        { h: 'Table: the nakshatras in each rasi', html: `<p>Tap a rasi to see today's rasi palan for it.</p>${table('en')}` },
        { h: 'Stars split between two rasis', html: `<p>For these 9 stars the star alone is not enough; you need the pada to know the rasi:</p>${splitList('en', '; ')}` },
        { h: 'How to find your rasi and star', html: '<p>Your birth rasi and star are where the Moon was when you were born. The Moon crosses one star in about a day, so you need the birth time and place as well as the date. Enter them in the free RasiVani birth chart to get rasi, star and pada.</p><p>Note: this is the Moon sign. The Western "sun sign" from your birth month is a different system and is not used for Indian rasi palan.</p>' }
      ],
      faq: [
        ['How many nakshatras are in one rasi?', 'Nine padas, which is two and a quarter stars. So some rasis list three star names, but only two are complete.'],
        ['Which rasi is Krittika?', 'Krittika pada 1 is Mesha; padas 2, 3 and 4 are Vrishabha.'],
        ['Which rasi should I use for rasi palan?', 'The Moon sign (janma rasi). The lagna is different and is used for reading the chart.']
      ],
      sources: ['Nakshatra–pada–rasi division in the Surya Siddhanta and traditional panchangams (27 × 4 = 108, 12 × 9)', 'Brihat Parashara Hora Shastra, chapters on rasis and nakshatras'],
      cta: 'find your rasi, star and pada'
    }
  }
};
