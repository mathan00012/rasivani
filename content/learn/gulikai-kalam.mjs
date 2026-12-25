// Gulikai / Gulika kalam explainer. Added 25 Dec 2026: Rahu kalam style searches had 362 Google impressions and
// 0 clicks in the 28 days to 21 Dec 2026, and the site had pages for Rahu kalam and Yamagandam but not Gulikai.
// Times: js/astro.js KALAM.gulika (0-based part of the day by weekday: Sun 6 … Sat 0). Example: Chennai, Sunday 27 Dec 2026.
const ROWS = {
  ta: [['ஞாயிறு', '7-ஆம் பங்கு', '15:00 – 16:30'], ['திங்கள்', '6-ஆம் பங்கு', '13:30 – 15:00'], ['செவ்வாய்', '5-ஆம் பங்கு', '12:00 – 13:30'], ['புதன்', '4-ஆம் பங்கு', '10:30 – 12:00'], ['வியாழன்', '3-ஆம் பங்கு', '09:00 – 10:30'], ['வெள்ளி', '2-ஆம் பங்கு', '07:30 – 09:00'], ['சனி', '1-ஆம் பங்கு', '06:00 – 07:30']],
  te: [['ఆదివారం', '7వ భాగం', '15:00 – 16:30'], ['సోమవారం', '6వ భాగం', '13:30 – 15:00'], ['మంగళవారం', '5వ భాగం', '12:00 – 13:30'], ['బుధవారం', '4వ భాగం', '10:30 – 12:00'], ['గురువారం', '3వ భాగం', '09:00 – 10:30'], ['శుక్రవారం', '2వ భాగం', '07:30 – 09:00'], ['శనివారం', '1వ భాగం', '06:00 – 07:30']],
  hi: [['रविवार', '7वाँ भाग', '15:00 – 16:30'], ['सोमवार', '6ठा भाग', '13:30 – 15:00'], ['मंगलवार', '5वाँ भाग', '12:00 – 13:30'], ['बुधवार', '4था भाग', '10:30 – 12:00'], ['गुरुवार', '3रा भाग', '09:00 – 10:30'], ['शुक्रवार', '2रा भाग', '07:30 – 09:00'], ['शनिवार', '1ला भाग', '06:00 – 07:30']],
  en: [['Sunday', '7th part', '15:00 – 16:30'], ['Monday', '6th part', '13:30 – 15:00'], ['Tuesday', '5th part', '12:00 – 13:30'], ['Wednesday', '4th part', '10:30 – 12:00'], ['Thursday', '3rd part', '09:00 – 10:30'], ['Friday', '2nd part', '07:30 – 09:00'], ['Saturday', '1st part', '06:00 – 07:30']]
};
const HEAD = { ta: ['கிழமை', 'பகலின் பங்கு', 'தோராய நேரம்*'], te: ['వారం', 'పగటి భాగం', 'సుమారు సమయం*'], hi: ['वार', 'दिन का भाग', 'अनुमानित समय*'], en: ['Weekday', 'Part of the day', 'Rough time*'] };
const table = (l) => `<div class="table-wrap"><table><thead><tr>${HEAD[l].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${ROWS[l].map(([d, p, t]) => `<tr><th scope="row">${d}</th><td>${p}</td><td>${t}</td></tr>`).join('')}</tbody></table></div>`;

export default {
  slug: 'gulikai-kalam', publish: '2026-12-25', tool: 'kalam', video: { ta: '', te: '', en: '' },
  text: {
    ta: {
      title: 'குளிகை நேரம் என்றால் என்ன? இன்று குளிகை நேரம், கிழமை அட்டவணை (Gulikai Neram)',
      h1: 'குளிகை நேரம்: செய்வது திரும்ப நடக்கும் நேரம்',
      desc: 'Gulikai neram in Tamil: குளிகை நேரம் பகலின் எட்டில் ஒரு பங்கு. ஞாயிறு 7, திங்கள் 6, செவ்வாய் 5, புதன் 4, வியாழன் 3, வெள்ளி 2, சனி 1-ஆம் பங்கு. எதற்கு நல்லது, எதைத் தவிர்க்கலாம், உங்கள் ஊருக்கு எப்படிக் கணக்கிடுவது.',
      lede: 'ராகு காலம், எமகண்டம் தெரியும்; குளிகை என்ன? "குளிகையில் செய்தது மீண்டும் நடக்கும்" என்பது மரபு. அதனால் சிலர் தங்கம் வாங்க இந்த நேரத்தைத் தேர்வு செய்கிறார்கள்.',
      keywords: 'குளிகை நேரம், இன்று குளிகை நேரம், gulikai neram, gulikai kalam today, குளிகை காலம் ஞாயிறு, குளிகை நேரம் என்றால் என்ன',
      key: ['பகல் (உதயம் முதல் அஸ்தமனம் வரை) 8 சம பங்குகளாகப் பிரிக்கப்படுகிறது.', 'குளிகை பங்கு: ஞாயிறு 7, திங்கள் 6, செவ்வாய் 5, புதன் 4, வியாழன் 3, வெள்ளி 2, சனி 1.', 'நீளம் சுமார் 1½ மணி நேரம்; ஊரும் தேதியும் மாறினால் நேரம் மாறும்.', 'மரபு: குளிகையில் செய்தது மீண்டும் நடக்கும்.'],
      sections: [
        { h: 'கிழமை வாரியாக குளிகை நேரம்', html: `${table('ta')}<p class="note">* உதயம் 6:00, அஸ்தமனம் 18:00 என்று வைத்துக் கணக்கிட்டது. உண்மையான நேரம் உங்கள் ஊரின் உதயத்தைப் பொறுத்து சில நிமிடங்கள் மாறும். உதாரணம்: சென்னை, ஞாயிறு 27 டிசம்பர் 2026: குளிகை 15:00 – 16:25.</p>` },
        { h: 'குளிகை எப்படிக் கணக்கிடப்படுகிறது?', html: '<p>அன்றைய உள்ளூர் உதயம், அஸ்தமனம் இரண்டையும் எடுத்து, பகல் நேரத்தை 8 சம பங்குகளாகப் பிரியுங்கள். சனிக்கிழமை முதல் பங்கு; அங்கிருந்து ஒவ்வொரு கிழமைக்கும் ஒரு பங்கு பின்னால் (வெள்ளி 2, வியாழன் 3 ... ஞாயிறு 7). 8-ஆம் பங்கு குளிகைக்கு வருவதில்லை. ராகு காலம், எமகண்டம் போலவே இதுவும் எளிய கணக்கு.</p>' },
        { h: 'குளிகையில் என்ன செய்யலாம், எதைத் தவிர்க்கலாம்?', html: '<p>குளிகன் (மாந்தி) சனியின் மகன் என்று புராணம் சொல்கிறது. "இந்த நேரத்தில் செய்தது மீண்டும் மீண்டும் நடக்கும்" என்பது மரபு நம்பிக்கை. அதனால்:</p><ul><li><strong>நல்லதாகக் கருதப்படுவது:</strong> தங்கம், நகை, சொத்து வாங்குதல், சேமிப்பு தொடங்குதல், கடனைத் திருப்பிச் செலுத்துதல்.</li><li><strong>தவிர்க்கப்படுவது:</strong> கடன் வாங்குதல், இறுதிச் சடங்கு, வீடு காலி செய்தல் போன்றவை, அவை மீண்டும் நடக்கக் கூடாது என்பதால்.</li></ul><p>இது நம்பிக்கை; அறிவியல் அளக்கும் விஷயம் அல்ல. நேரக் கணக்கு மட்டுமே வானியல்.</p>' },
        { h: 'ராகு காலம், எமகண்டம், குளிகை: வித்தியாசம்', html: '<p>மூன்றும் பகலின் அதே 8 பங்குப் பிரிவிலிருந்து வருகின்றன, ஆனால் கிழமை வரிசை வேறு. ராகு காலம், எமகண்டத்தில் புதிய காரியம் தொடங்குவதைத் தவிர்ப்பது வழக்கம்; குளிகை "திரும்ப நடக்கும்" நேரம் என்பதால் நல்ல காரியங்களுக்கு மட்டும் பயன்படுத்துகிறார்கள். <a href="learn/ta/yamagandam/">எமகண்டம் பற்றிய விளக்கம்</a> · <a href="blog/ta/rahu-kalam/">ராகு காலம் பற்றி</a></p>' }
      ],
      faq: [
        ['இன்று குளிகை நேரம் என்ன?', 'அது கிழமையும் உங்கள் ஊரின் உதயமும் பொறுத்தது. RasiVani ராகு காலம் பக்கத்தில் தேதி, ஊர் கொடுத்தால் ராகு காலம், எமகண்டம், குளிகை மூன்றும் நிமிடக் கணக்கில் வரும்.'],
        ['குளிகையில் தங்கம் வாங்கலாமா?', 'ஆம் என்பது மரபு: குளிகையில் வாங்கியது மீண்டும் சேரும் என்ற நம்பிக்கை.'],
        ['இரவு குளிகை உண்டா?', 'உண்டு. சில பஞ்சாங்கங்கள் அஸ்தமனம் முதல் மறுநாள் உதயம் வரை கணக்கிட்ட இரவுக் குளிகையையும் தருகின்றன. பெரும்பாலும் பகல் குளிகையே பார்க்கப்படுகிறது.']
      ],
      sources: ['ராகு, எமகண்டம், குளிகை கிழமை அட்டவணைகள் (பாரம்பரிய பஞ்சாங்கம்)', 'Brihat Parashara Hora Shastra, உபக்கிரகங்கள் (குளிகன்/மாந்தி) அத்தியாயம்', 'NOAA solar calculator method (Meeus, Astronomical Algorithms): உதயம், அஸ்தமனம்'],
      cta: 'உங்கள் ஊருக்கு இன்றைய குளிகை நேரம்'
    },
    te: {
      title: 'గుళిక కాలం అంటే ఏమిటి? ఈ రోజు గుళిక కాలం, వారాల పట్టిక (Gulika Kalam)',
      h1: 'గుళిక కాలం: చేసిన పని మళ్లీ జరిగే సమయం',
      desc: 'Gulika kalam in Telugu: గుళిక కాలం పగటిలో ఎనిమిదో భాగం. ఆదివారం 7, సోమవారం 6, మంగళవారం 5, బుధవారం 4, గురువారం 3, శుక్రవారం 2, శనివారం 1వ భాగం. దేనికి మంచిది, దేన్ని మానాలి, మీ ఊరికి ఎలా లెక్కించాలి.',
      lede: 'రాహు కాలం, యమగండం తెలుసు; గుళిక అంటే? "గుళికలో చేసినది మళ్లీ జరుగుతుంది" అని సంప్రదాయం. అందుకే కొందరు బంగారం కొనడానికి ఈ సమయాన్ని ఎంచుకుంటారు.',
      keywords: 'గుళిక కాలం, ఈ రోజు గుళిక కాలం, gulika kalam today telugu, గుళిక సమయం, గుళిక కాలం అంటే ఏమిటి',
      key: ['పగలు (ఉదయం నుండి అస్తమయం వరకు) 8 సమ భాగాలుగా విభజిస్తారు.', 'గుళిక భాగం: ఆది 7, సోమ 6, మంగళ 5, బుధ 4, గురు 3, శుక్ర 2, శని 1.', 'పొడవు సుమారు 1½ గంటలు; ఊరు, తేదీ మారితే సమయం మారుతుంది.', 'సంప్రదాయం: గుళికలో చేసినది మళ్లీ జరుగుతుంది.'],
      sections: [
        { h: 'వారాల వారీగా గుళిక కాలం', html: `${table('te')}<p class="note">* ఉదయం 6:00, అస్తమయం 18:00 అనుకుని లెక్కించినది. అసలు సమయం మీ ఊరి సూర్యోదయాన్ని బట్టి కొన్ని నిమిషాలు మారుతుంది.</p>` },
        { h: 'గుళిక ఎలా లెక్కిస్తారు?', html: '<p>ఆ రోజు స్థానిక సూర్యోదయం, సూర్యాస్తమయం తీసుకుని పగటిని 8 సమ భాగాలు చేయండి. శనివారం మొదటి భాగం; అక్కడి నుండి ప్రతి వారానికి ఒక భాగం వెనక్కి (శుక్ర 2, గురు 3 ... ఆది 7). 8వ భాగం గుళికకు రాదు. రాహు కాలం, యమగండం లాగే ఇది కూడా సాధారణ లెక్క.</p>' },
        { h: 'గుళికలో ఏం చేయవచ్చు, ఏం మానాలి?', html: '<p>గుళికుడు (మాంది) శని పుత్రుడని పురాణం. "ఈ సమయంలో చేసినది మళ్లీ మళ్లీ జరుగుతుంది" అనేది సంప్రదాయ నమ్మకం. అందుకే:</p><ul><li><strong>మంచిదిగా భావించేవి:</strong> బంగారం, నగలు, ఆస్తి కొనడం, పొదుపు మొదలుపెట్టడం, అప్పు తీర్చడం.</li><li><strong>మానేవి:</strong> అప్పు తీసుకోవడం, అంత్యక్రియలు, ఇల్లు ఖాళీ చేయడం లాంటివి, అవి మళ్లీ జరగకూడదని.</li></ul><p>ఇది నమ్మకం; శాస్త్రం కొలిచేది కాదు. సమయం లెక్క మాత్రమే ఖగోళశాస్త్రం.</p>' },
        { h: 'రాహు కాలం, యమగండం, గుళిక: తేడా', html: '<p>మూడూ పగటి అదే 8 భాగాల విభజన నుండి వస్తాయి, కానీ వారాల క్రమం వేరు. రాహు కాలం, యమగండంలో కొత్త పని మొదలుపెట్టరు; గుళిక "మళ్లీ జరిగే" సమయం కాబట్టి మంచి పనులకే వాడతారు. <a href="learn/te/yamagandam/">యమగండం గురించి</a> · <a href="blog/te/rahu-kalam/">రాహు కాలం గురించి</a></p>' }
      ],
      faq: [
        ['ఈ రోజు గుళిక కాలం ఎప్పుడు?', 'అది వారం, మీ ఊరి సూర్యోదయం మీద ఆధారపడుతుంది. RasiVani రాహు కాలం పేజీలో తేదీ, ఊరు ఇస్తే రాహు కాలం, యమగండం, గుళిక మూడూ నిమిషాల లెక్కలో వస్తాయి.'],
        ['గుళికలో బంగారం కొనవచ్చా?', 'అవును అని సంప్రదాయం: గుళికలో కొన్నది మళ్లీ చేరుతుందని నమ్మకం.'],
        ['రాత్రి గుళిక ఉంటుందా?', 'ఉంటుంది. కొన్ని పంచాంగాలు అస్తమయం నుండి మరుసటి ఉదయం వరకు లెక్కించిన రాత్రి గుళిక కూడా ఇస్తాయి. ఎక్కువగా పగటి గుళికనే చూస్తారు.']
      ],
      sources: ['రాహు, యమగండం, గుళిక వారాల పట్టికలు (సాంప్రదాయ పంచాంగం)', 'Brihat Parashara Hora Shastra, ఉపగ్రహాల (గుళిక/మాంది) అధ్యాయం', 'NOAA solar calculator method (Meeus, Astronomical Algorithms): సూర్యోదయం, అస్తమయం'],
      cta: 'మీ ఊరికి ఈ రోజు గుళిక కాలం'
    },
    hi: {
      title: 'गुलिक काल क्या है? आज का गुलिक काल, वार अनुसार तालिका (Gulika Kaal)',
      h1: 'गुलिक काल: जो किया, वह फिर होता है',
      desc: 'Gulika kaal in Hindi: गुलिक काल दिन का आठवाँ भाग है। रविवार 7, सोमवार 6, मंगलवार 5, बुधवार 4, गुरुवार 3, शुक्रवार 2, शनिवार 1ला भाग। किस काम के लिए शुभ, क्या टालें, अपने शहर के लिए कैसे निकालें।',
      lede: 'राहु काल और यमगंड तो पता हैं; गुलिक काल क्या है? परंपरा कहती है "गुलिक में किया काम दोबारा होता है"। इसलिए कुछ लोग सोना खरीदने के लिए यही समय चुनते हैं।',
      keywords: 'गुलिक काल, आज का गुलिक काल, gulika kaal today, गुलिक काल क्या है, गुलिक काल रविवार',
      key: ['दिन (सूर्योदय से सूर्यास्त) को 8 बराबर भागों में बाँटा जाता है।', 'गुलिक का भाग: रवि 7, सोम 6, मंगल 5, बुध 4, गुरु 3, शुक्र 2, शनि 1।', 'अवधि लगभग 1½ घंटा; शहर और तारीख बदलने से समय बदलता है।', 'परंपरा: गुलिक में किया काम दोबारा होता है।'],
      sections: [
        { h: 'वार अनुसार गुलिक काल', html: `${table('hi')}<p class="note">* सूर्योदय 6:00 और सूर्यास्त 18:00 मानकर। असली समय आपके शहर के सूर्योदय के अनुसार कुछ मिनट बदलता है।</p>` },
        { h: 'गुलिक काल कैसे निकाला जाता है?', html: '<p>उस दिन का स्थानीय सूर्योदय और सूर्यास्त लें और दिन को 8 बराबर भागों में बाँटें। शनिवार को पहला भाग; वहाँ से हर वार एक भाग पीछे (शुक्र 2, गुरु 3 ... रवि 7)। 8वाँ भाग गुलिक में नहीं आता। राहु काल और यमगंड की तरह यह भी सीधा गणित है।</p>' },
        { h: 'गुलिक काल में क्या करें, क्या न करें?', html: '<p>पुराणों के अनुसार गुलिक (मांदी) शनि का पुत्र है। परंपरागत मान्यता है कि इस समय किया काम बार-बार होता है। इसलिए:</p><ul><li><strong>शुभ माने जाते हैं:</strong> सोना, गहने, संपत्ति खरीदना, बचत शुरू करना, कर्ज़ चुकाना।</li><li><strong>टाले जाते हैं:</strong> कर्ज़ लेना, अंतिम संस्कार, घर खाली करना जैसे काम, ताकि वे दोबारा न हों।</li></ul><p>यह आस्था है, विज्ञान से मापी जाने वाली बात नहीं। केवल समय की गणना खगोल विज्ञान है।</p>' },
        { h: 'राहु काल, यमगंड और गुलिक: अंतर', html: '<p>तीनों दिन के उन्हीं 8 भागों से आते हैं, पर वार का क्रम अलग है। राहु काल और यमगंड में नया काम शुरू नहीं करते; गुलिक "दोबारा होने वाला" समय है, इसलिए इसे केवल शुभ कामों के लिए चुनते हैं।</p>' }
      ],
      faq: [
        ['आज गुलिक काल कब है?', 'यह वार और आपके शहर के सूर्योदय पर निर्भर है। RasiVani के राहु काल पेज पर तारीख और शहर डालें, राहु काल, यमगंड और गुलिक तीनों मिनट तक मिल जाएँगे।'],
        ['क्या गुलिक काल में सोना खरीद सकते हैं?', 'परंपरा के अनुसार हाँ: माना जाता है कि गुलिक में खरीदी चीज़ फिर से जुड़ती है।'],
        ['क्या रात का गुलिक काल भी होता है?', 'हाँ। कुछ पंचांग सूर्यास्त से अगले सूर्योदय तक का रात्रि गुलिक भी देते हैं। आमतौर पर दिन का गुलिक ही देखा जाता है।']
      ],
      sources: ['राहु, यमगंड, गुलिक की वार तालिकाएँ (पारंपरिक पंचांग)', 'Brihat Parashara Hora Shastra, उपग्रह (गुलिक/मांदी) अध्याय', 'NOAA solar calculator method (Meeus, Astronomical Algorithms): सूर्योदय, सूर्यास्त'],
      cta: 'अपने शहर का आज का गुलिक काल'
    },
    en: {
      title: 'What is Gulika Kalam (Gulikai)? Today\'s time and the weekday table',
      h1: 'Gulika kalam: the time when things repeat',
      desc: 'Gulika kalam (gulikai) is one eighth of the daytime: Sunday 7th part, Monday 6th, Tuesday 5th, Wednesday 4th, Thursday 3rd, Friday 2nd, Saturday 1st. What it is traditionally good for, what to avoid, and how to work it out for your city.',
      lede: 'You know Rahu kalam and Yamagandam; what is Gulika? Tradition says "whatever is done in Gulika happens again", which is why some families pick it to buy gold.',
      keywords: 'gulika kalam, gulikai kalam today, gulika kalam meaning, gulikai neram, gulika kalam sunday',
      key: ['Daytime (sunrise to sunset) is cut into 8 equal parts.', 'Gulika part by weekday: Sun 7, Mon 6, Tue 5, Wed 4, Thu 3, Fri 2, Sat 1.', 'About 1½ hours long; the clock time changes with city and date.', 'Tradition: what is done in Gulika repeats.'],
      sections: [
        { h: 'Gulika kalam by weekday', html: `${table('en')}<p class="note">* Worked out for sunrise 6:00 and sunset 18:00. The real time shifts by a few minutes with your city's sunrise. Example: Chennai, Sunday 27 December 2026: Gulika 15:00 – 16:25.</p>` },
        { h: 'How it is calculated', html: '<p>Take the local sunrise and sunset and split the daytime into 8 equal parts. Saturday gets the 1st part, and each weekday before it moves one part later (Fri 2, Thu 3 ... Sun 7). The 8th part is never Gulika. It is the same simple arithmetic as Rahu kalam and Yamagandam.</p>' },
        { h: 'What to do, and avoid, in Gulika', html: '<p>Gulika (Mandi) is described as a son of Saturn. The traditional belief is that anything done now will happen again. So:</p><ul><li><strong>Considered good:</strong> buying gold, jewellery or property, starting savings, repaying a loan.</li><li><strong>Avoided:</strong> taking a loan, funeral rites, vacating a house, things you do not want repeated.</li></ul><p>This is belief, not something science measures; only the timing is astronomy.</p>' },
        { h: 'Rahu kalam, Yamagandam and Gulika', html: '<p>All three come from the same 8-part split of the day, each with its own weekday order. People avoid starting new work in Rahu kalam and Yamagandam; Gulika, the "repeat" time, is used only for things you want more of. <a href="learn/en/yamagandam/">About Yamagandam</a> · <a href="blog/en/rahu-kalam/">About Rahu kalam</a></p>' }
      ],
      faq: [
        ['What is the Gulika time today?', 'It depends on the weekday and your city\'s sunrise. Enter the date and place on the RasiVani Rahu kalam page to get Rahu kalam, Yamagandam and Gulika to the minute.'],
        ['Can I buy gold in Gulika kalam?', 'Tradition says yes: what you buy in Gulika is believed to come back again.'],
        ['Is there a night Gulika?', 'Yes. Some almanacs give a night Gulika counted from sunset to the next sunrise; most people use the daytime one.']
      ],
      sources: ['Traditional panchangam weekday tables for Rahu, Yama and Gulika', 'Brihat Parashara Hora Shastra, chapter on upagrahas (Gulika/Mandi)', 'NOAA solar calculator method (Meeus, Astronomical Algorithms) for sunrise and sunset'],
      cta: 'find today\'s Gulika kalam for your city'
    }
  }
};
