// Hora (Horai / planetary hours) explainer with a full day table. Added 25 Dec 2026: "horai" / "hora timings
// today" are common Tamil and Telugu searches and the site had no page on them.
// Maths: the first hora at sunrise belongs to the lord of the weekday; then the planets follow in the order
// Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars (slowest to fastest, read backwards). 24 horas later the
// cycle has moved 3 places (24 mod 7), which gives the next weekday's lord: this is where the weekday order comes from.
const CYCLE = ['sun', 'venus', 'mercury', 'moon', 'saturn', 'jupiter', 'mars'];
const START = [0, 3, 6, 2, 5, 1, 4]; // index in CYCLE of the weekday lord, Sunday first
const PL = {
  ta: { sun: 'சூரியன்', venus: 'சுக்கிரன்', mercury: 'புதன்', moon: 'சந்திரன்', saturn: 'சனி', jupiter: 'குரு', mars: 'செவ்வாய்' },
  te: { sun: 'సూర్య', venus: 'శుక్ర', mercury: 'బుధ', moon: 'చంద్ర', saturn: 'శని', jupiter: 'గురు', mars: 'కుజ' },
  hi: { sun: 'सूर्य', venus: 'शुक्र', mercury: 'बुध', moon: 'चंद्र', saturn: 'शनि', jupiter: 'गुरु', mars: 'मंगल' },
  en: { sun: 'Sun', venus: 'Venus', mercury: 'Mercury', moon: 'Moon', saturn: 'Saturn', jupiter: 'Jupiter', mars: 'Mars' }
};
const DAYS = {
  ta: ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'],
  te: ['ఆది', 'సోమ', 'మంగళ', 'బుధ', 'గురు', 'శుక్ర', 'శని'],
  hi: ['रवि', 'सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि'],
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
};
const TIME = { ta: 'நேரம்*', te: 'సమయం*', hi: 'समय*', en: 'Time*' };
const GOOD = ['jupiter', 'venus', 'mercury', 'moon'];
const p2 = (n) => String(n).padStart(2, '0');
const grid = (l) => {
  const rows = [];
  for (let h = 0; h < 12; h++) {
    const cells = START.map((s) => { const k = CYCLE[(s + h) % 7]; const t = PL[l][k]; return GOOD.includes(k) ? `<td><strong>${t}</strong></td>` : `<td>${t}</td>`; });
    rows.push(`<tr><th scope="row">${p2(6 + h)}–${p2(7 + h)}</th>${cells.join('')}</tr>`);
  }
  return `<div class="table-wrap grid7"><table><thead><tr><th scope="col">${TIME[l]}</th>${DAYS[l].map((d) => `<th scope="col">${d}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
};

export default {
  slug: 'hora', publish: '2026-12-25', tool: 'kalam', video: { ta: '', te: '', en: '' },
  text: {
    ta: {
      title: 'ஓரை (ஹோரை) என்றால் என்ன? இன்றைய ஓரை நேரம், கிழமை வாரியான அட்டவணை (Horai Timings)',
      h1: 'ஓரை நேரம்: ஒவ்வொரு மணி நேரத்துக்கும் ஒரு கிரகம்',
      desc: 'Horai timings in Tamil: உதயம் முதல் ஒவ்வொரு ஓரையும் சுமார் 1 மணி நேரம். முதல் ஓரை அன்றைய கிழமையின் கிரகம். 7 கிழமைக்கும் காலை 6 முதல் மாலை 6 வரை முழு ஓரை அட்டவணை, சுப ஓரை, எதற்கு எந்த ஓரை.',
      lede: 'ஞாயிற்றுக்கிழமை ஏன் "சூரியன்" நாள், திங்கள் ஏன் "சந்திரன்" நாள்? விடை ஓரையில் இருக்கிறது. நாள் முழுவதும் ஒவ்வொரு மணி நேரமும் ஒரு கிரகத்துக்குச் சொந்தம்; அதைத்தான் ஓரை என்கிறோம்.',
      keywords: 'ஓரை, ஹோரை, இன்றைய ஓரை நேரம், horai timings today tamil, சுப ஓரை, குரு ஓரை, சுக்கிர ஓரை, ஓரை அட்டவணை',
      key: ['பகல் 12 ஓரை, இரவு 12 ஓரை: ஒரு நாளில் 24 ஓரைகள்.', 'உதயத்தில் முதல் ஓரை அன்றைய கிழமையின் கிரகம் (ஞாயிறு சூரியன், திங்கள் சந்திரன்...).', 'பிறகு வரிசை: சூரியன், சுக்கிரன், புதன், சந்திரன், சனி, குரு, செவ்வாய், மீண்டும் சூரியன்.', 'சுப ஓரை என மரபு சொல்வது: குரு, சுக்கிரன், புதன், சந்திரன்.'],
      sections: [
        { h: 'கிழமை வாரியாக ஓரை அட்டவணை (பகல்)', html: `${grid('ta')}<p class="note">* உதயம் 6:00 என்று வைத்து, ஒவ்வொரு ஓரையும் 1 மணி நேரம் என்று கணக்கிட்டது; தமிழ்ப் பஞ்சாங்கங்கள் பலவும் இப்படியே தருகின்றன. தடித்த எழுத்து = மரபில் சுப ஓரை. உங்கள் ஊரின் உதயம் 6:30 என்றால் எல்லா நேரங்களும் அரை மணி தள்ளிப் போகும்.</p>` },
        { h: 'ஓரை எப்படிக் கணக்கிடப்படுகிறது?', html: '<p>பழைய வானியலாளர்கள் கிரகங்களை வேகத்தின்படி வரிசைப்படுத்தினார்கள்: சனி (மெதுவானது), குரு, செவ்வாய், சூரியன், சுக்கிரன், புதன், சந்திரன் (வேகமானது). ஓரைகள் இந்த வரிசையில் ஒன்றன்பின் ஒன்றாக வருகின்றன.</p><p>ஞாயிறு உதயம் சூரிய ஓரை. 24 ஓரைகளுக்குப் பிறகு (24 ÷ 7 மீதி 3) வரிசையில் 3 இடம் தாண்டி மறுநாள் உதயம் சந்திர ஓரையாகிறது; அதனால் திங்கள். அடுத்து செவ்வாய், புதன், குரு (வியாழன்), சுக்கிரன் (வெள்ளி), சனி. ஏழு கிழமைகளின் பெயர்களும் இந்தக் கணக்கிலிருந்தே வந்தவை. ஆங்கில Sunday, Monday, Saturday பெயர்களும் அதே கதைதான்.</p><p>சரியான கணக்கில் ஒரு ஓரை = (உதயம் முதல் அஸ்தமனம் வரை உள்ள நேரம்) ÷ 12. மார்கழியில் பகல் சுருங்குவதால் பகல் ஓரை 1 மணி நேரத்தை விடச் சற்றுக் குறைவு.</p>' },
        { h: 'எந்த ஓரையில் என்ன செய்யலாம்? (மரபு)', html: '<ul><li><strong>குரு ஓரை:</strong> திருமணப் பேச்சு, புதிய முயற்சி, ஆசிரியரைச் சந்தித்தல்; எல்லா நல்ல காரியத்துக்கும் சிறந்தது என்பது நம்பிக்கை.</li><li><strong>சுக்கிர ஓரை:</strong> நகை, புடவை, வாகனம் வாங்குதல், கலை, அழகு சார்ந்த வேலை.</li><li><strong>புதன் ஓரை:</strong> படிப்பு, தேர்வுக்குப் பதிவு, எழுத்து, வியாபார ஒப்பந்தம்.</li><li><strong>சந்திர ஓரை:</strong> பயணம், மனிதர்களைச் சந்தித்தல், புதிய தொடக்கம் (வளர்பிறையில் கூடுதல் நல்லது என்பர்).</li><li><strong>சூரிய ஓரை:</strong> அரசு அலுவலக வேலை, உயர் அதிகாரிகளைச் சந்தித்தல்.</li><li><strong>செவ்வாய் ஓரை:</strong> நிலம், சொத்து வழக்கு, உடற்பயிற்சி; வாக்குவாதம் தவிர்க்கச் சொல்கிறார்கள்.</li><li><strong>சனி ஓரை:</strong> புதிய தொடக்கத்துக்குப் பொதுவாகத் தவிர்க்கப்படுகிறது; உழைப்பு, இரும்பு, எண்ணெய் சார்ந்த வேலைகளுக்கு ஏற்றது என்பர்.</li></ul><p>ஓரை கணக்கு வானியலும் கணிதமும்; அதன் பலன்கள் மரபு நம்பிக்கை. ராகு காலம், எமகண்டம் நடக்கும் நேரத்தில் சுப ஓரை வந்தாலும் பலர் அதைத் தவிர்க்கிறார்கள்: <a href="blog/ta/rahu-kalam/">ராகு காலம்</a> · <a href="learn/ta/yamagandam/">எமகண்டம்</a> · <a href="learn/ta/gulikai-kalam/">குளிகை</a>.</p>' }
      ],
      faq: [
        ['இன்று இப்போது எந்த ஓரை?', 'மேலே உள்ள அட்டவணையில் இன்றைய கிழமைக் கட்டத்தில், இப்போதைய மணி நேர வரிசையைப் பாருங்கள். உங்கள் ஊரின் சரியான உதய நேரம் RasiVani ராகு காலம் பக்கத்தில் கிடைக்கும்.'],
        ['சுப ஓரை எவை?', 'மரபுப்படி குரு, சுக்கிரன், புதன், சந்திரன் ஓரைகள் சுபம். சூரியன், செவ்வாய், சனி ஓரைகள் புதிய தொடக்கத்துக்குக் குறைவாகக் கருதப்படுகின்றன.'],
        ['இரவு ஓரை எப்படி?', 'அஸ்தமனம் முதல் அதே வரிசை தொடர்கிறது. ஞாயிறு இரவு முதல் ஓரை குரு. விதி: அன்றைய கிழமையிலிருந்து 5-ஆம் கிழமையின் கிரகம் (ஞாயிறு → வியாழன் → குரு).'],
        ['ஓரையும் லக்னமும் ஒன்றா?', 'இல்லை. லக்னம் கிழக்கில் உதிக்கும் ராசி (சுமார் 2 மணி நேரத்துக்கு ஒன்று); ஓரை கிரக வரிசை கொண்ட மணி நேரம்.']
      ],
      sources: ['Brihat Parashara Hora Shastra; Surya Siddhanta (கிழமை கிரக வரிசை)', 'தமிழ்ப் பஞ்சாங்க ஓரை அட்டவணைகள் (6 மணி உதய முறை)', 'கணக்கு: 24 mod 7 = 3, அதனால் கிழமை வரிசை'],
      cta: 'உங்கள் ஊரின் இன்றைய உதய நேரம்'
    },
    te: {
      title: 'హోర అంటే ఏమిటి? ఈ రోజు హోర సమయాలు, వారాల వారీ హోర పట్టిక (Hora Timings)',
      h1: 'హోర సమయాలు: ప్రతి గంటకు ఒక గ్రహం',
      desc: 'Hora timings in Telugu: సూర్యోదయం నుండి ప్రతి హోర సుమారు 1 గంట. మొదటి హోర ఆ రోజు వారాధిపతిది. 7 వారాలకూ ఉదయం 6 నుండి సాయంత్రం 6 వరకు పూర్తి హోర పట్టిక, శుభ హోరలు, ఏ పనికి ఏ హోర.',
      lede: 'ఆదివారం "సూర్యుడి" రోజు, సోమవారం "చంద్రుడి" రోజు ఎందుకు? జవాబు హోరలో ఉంది. రోజంతా ప్రతి గంటా ఒక గ్రహానిది; దాన్నే హోర అంటారు.',
      keywords: 'హోర, ఈ రోజు హోర, hora timings today telugu, శుభ హోర, గురు హోర, శుక్ర హోర, హోర చక్రం',
      key: ['పగలు 12 హోరలు, రాత్రి 12 హోరలు: రోజుకు 24 హోరలు.', 'సూర్యోదయంలో మొదటి హోర వారాధిపతిది (ఆది సూర్య, సోమ చంద్ర...).', 'తర్వాత క్రమం: సూర్య, శుక్ర, బుధ, చంద్ర, శని, గురు, కుజ, మళ్లీ సూర్య.', 'శుభ హోరలుగా సంప్రదాయం చెప్పేవి: గురు, శుక్ర, బుధ, చంద్ర.'],
      sections: [
        { h: 'వారాల వారీగా హోర పట్టిక (పగలు)', html: `${grid('te')}<p class="note">* సూర్యోదయం 6:00 అనుకుని, ప్రతి హోర 1 గంట అని లెక్కించినది. బోల్డ్ = సంప్రదాయ శుభ హోర. మీ ఊరి సూర్యోదయం 6:30 అయితే అన్ని సమయాలూ అరగంట జరుగుతాయి.</p>` },
        { h: 'హోర ఎలా లెక్కిస్తారు?', html: '<p>ప్రాచీన ఖగోళశాస్త్రజ్ఞులు గ్రహాలను వేగం ప్రకారం వరుసపెట్టారు: శని (నెమ్మది), గురు, కుజ, సూర్య, శుక్ర, బుధ, చంద్ర (వేగం). హోరలు ఈ క్రమంలోనే ఒకదాని తర్వాత ఒకటి వస్తాయి.</p><p>ఆదివారం సూర్యోదయం సూర్య హోర. 24 హోరల తర్వాత (24 ÷ 7 శేషం 3) క్రమంలో 3 స్థానాలు దాటి మరుసటి ఉదయం చంద్ర హోర అవుతుంది; అందుకే సోమవారం. తర్వాత మంగళ, బుధ, గురు, శుక్ర, శని. ఏడు వారాల పేర్లూ ఈ లెక్క నుండే వచ్చాయి. ఆంగ్ల Sunday, Monday, Saturday పేర్ల కథ కూడా ఇదే.</p><p>ఖచ్చితమైన లెక్కలో ఒక హోర = (సూర్యోదయం నుండి అస్తమయం వరకు సమయం) ÷ 12. శీతాకాలంలో పగలు తక్కువ కాబట్టి పగటి హోర 1 గంట కంటే కొంచెం తక్కువ.</p>' },
        { h: 'ఏ హోరలో ఏం చేయవచ్చు? (సంప్రదాయం)', html: '<ul><li><strong>గురు హోర:</strong> పెళ్లి మాటలు, కొత్త ప్రయత్నం, గురువులను కలవడం; అన్ని శుభ కార్యాలకు ఉత్తమం అని నమ్మకం.</li><li><strong>శుక్ర హోర:</strong> నగలు, వస్త్రాలు, వాహనం కొనడం, కళలు.</li><li><strong>బుధ హోర:</strong> చదువు, పరీక్ష దరఖాస్తు, రచన, వ్యాపార ఒప్పందాలు.</li><li><strong>చంద్ర హోర:</strong> ప్రయాణం, మనుషులను కలవడం, కొత్త మొదలు.</li><li><strong>సూర్య హోర:</strong> ప్రభుత్వ పనులు, అధికారులను కలవడం.</li><li><strong>కుజ హోర:</strong> భూమి, ఆస్తి వ్యవహారాలు, వ్యాయామం; వాదనలు మానమంటారు.</li><li><strong>శని హోర:</strong> కొత్త మొదలుకు సాధారణంగా మానతారు; శ్రమ, ఇనుము, నూనె సంబంధ పనులకు సరిపోతుందంటారు.</li></ul><p>హోర లెక్క ఖగోళం, గణితం; దాని ఫలితాలు సంప్రదాయ నమ్మకం. రాహు కాలం, యమగండం సమయంలో శుభ హోర వచ్చినా చాలా మంది మానుకుంటారు: <a href="blog/te/rahu-kalam/">రాహు కాలం</a> · <a href="learn/te/yamagandam/">యమగండం</a> · <a href="learn/te/gulikai-kalam/">గుళిక</a>.</p>' }
      ],
      faq: [
        ['ఇప్పుడు ఏ హోర నడుస్తోంది?', 'పై పట్టికలో ఈ రోజు వారం నిలువు వరుసలో ఇప్పటి గంట వరుస చూడండి. మీ ఊరి ఖచ్చితమైన సూర్యోదయం RasiVani రాహు కాలం పేజీలో దొరుకుతుంది.'],
        ['శుభ హోరలు ఏవి?', 'సంప్రదాయం ప్రకారం గురు, శుక్ర, బుధ, చంద్ర హోరలు శుభం. సూర్య, కుజ, శని హోరలు కొత్త మొదలుకు తక్కువగా భావిస్తారు.'],
        ['రాత్రి హోర ఎలా?', 'సూర్యాస్తమయం నుండి అదే క్రమం కొనసాగుతుంది. ఆదివారం రాత్రి మొదటి హోర గురు. నియమం: ఆ రోజు నుండి 5వ వారం అధిపతి (ఆది → గురు వారం → గురు).'],
        ['హోర, లగ్నం ఒకటేనా?', 'కాదు. లగ్నం తూర్పున ఉదయించే రాశి (సుమారు 2 గంటలకు ఒకటి); హోర గ్రహ క్రమం ఉన్న గంట.']
      ],
      sources: ['Brihat Parashara Hora Shastra; Surya Siddhanta (వారాల గ్రహ క్రమం)', 'తెలుగు పంచాంగ హోర చక్రాలు (6 గంటల సూర్యోదయ పద్ధతి)', 'లెక్క: 24 mod 7 = 3, అందుకే వారాల క్రమం'],
      cta: 'మీ ఊరి ఈ రోజు సూర్యోదయ సమయం'
    },
    hi: {
      title: 'होरा क्या है? आज की होरा, वार अनुसार होरा चक्र तालिका (Hora Timings)',
      h1: 'होरा: हर घंटे का अपना ग्रह',
      desc: 'Hora in Hindi: सूर्योदय से हर होरा लगभग 1 घंटे की। पहली होरा उस दिन के वार के स्वामी की। सातों वारों की सुबह 6 से शाम 6 तक पूरी होरा तालिका, शुभ होरा और किस काम के लिए कौन सी होरा।',
      lede: 'रविवार "सूर्य" का दिन और सोमवार "चंद्र" का दिन क्यों है? जवाब होरा में है। दिन का हर घंटा किसी एक ग्रह का होता है; उसे होरा कहते हैं।',
      keywords: 'होरा, आज की होरा, hora chakra, hora timings today hindi, शुभ होरा, गुरु होरा, शुक्र होरा, होरा तालिका',
      key: ['दिन में 12 और रात में 12: कुल 24 होरा।', 'सूर्योदय पर पहली होरा वार के स्वामी की (रविवार सूर्य, सोमवार चंद्र...)।', 'फिर क्रम: सूर्य, शुक्र, बुध, चंद्र, शनि, गुरु, मंगल, फिर सूर्य।', 'परंपरा में शुभ होरा: गुरु, शुक्र, बुध, चंद्र।'],
      sections: [
        { h: 'वार अनुसार होरा तालिका (दिन)', html: `${grid('hi')}<p class="note">* सूर्योदय 6:00 और हर होरा 1 घंटा मानकर। मोटे अक्षर = पारंपरिक शुभ होरा। आपके शहर में सूर्योदय 6:30 हो तो सभी समय आधा घंटा आगे होंगे।</p>` },
        { h: 'होरा कैसे निकाली जाती है?', html: '<p>प्राचीन खगोलविदों ने ग्रहों को गति के क्रम में रखा: शनि (सबसे धीमा), गुरु, मंगल, सूर्य, शुक्र, बुध, चंद्र (सबसे तेज़)। होरा इसी क्रम में एक के बाद एक आती हैं।</p><p>रविवार का सूर्योदय सूर्य की होरा है। 24 होरा के बाद (24 ÷ 7 का शेष 3) क्रम में 3 स्थान आगे, अगले सूर्योदय पर चंद्र की होरा आती है; इसलिए सोमवार। फिर मंगल, बुध, गुरु, शुक्र, शनि। सातों वारों के नाम इसी गणित से बने हैं। अंग्रेज़ी Sunday, Monday, Saturday की कहानी भी यही है।</p><p>सटीक गणना में एक होरा = (सूर्योदय से सूर्यास्त तक का समय) ÷ 12। सर्दियों में दिन छोटा होने से दिन की होरा 1 घंटे से थोड़ी कम होती है।</p>' },
        { h: 'किस होरा में क्या करें? (परंपरा)', html: '<ul><li><strong>गुरु होरा:</strong> विवाह की बात, नया काम, गुरु से मिलना; हर शुभ काम के लिए श्रेष्ठ मानी जाती है।</li><li><strong>शुक्र होरा:</strong> गहने, कपड़े, वाहन खरीदना, कला और सौंदर्य के काम।</li><li><strong>बुध होरा:</strong> पढ़ाई, परीक्षा फॉर्म, लेखन, व्यापार सौदे।</li><li><strong>चंद्र होरा:</strong> यात्रा, लोगों से मिलना, नई शुरुआत।</li><li><strong>सूर्य होरा:</strong> सरकारी काम, अधिकारियों से मिलना।</li><li><strong>मंगल होरा:</strong> ज़मीन, संपत्ति, व्यायाम; विवाद से बचने की सलाह दी जाती है।</li><li><strong>शनि होरा:</strong> नई शुरुआत के लिए प्रायः टाली जाती है; मेहनत, लोहा, तेल से जुड़े काम के लिए ठीक मानी जाती है।</li></ul><p>होरा की गणना खगोल और गणित है; इसके फल पारंपरिक आस्था हैं। राहु काल में शुभ होरा आए तब भी बहुत लोग उसे टालते हैं: <a href="blog/hi/rahu-kalam/">राहु काल</a> · <a href="learn/hi/gulikai-kalam/">गुलिक काल</a>।</p>' }
      ],
      faq: [
        ['अभी कौन सी होरा चल रही है?', 'ऊपर की तालिका में आज के वार वाले कॉलम में अभी के घंटे की पंक्ति देखें। अपने शहर का सही सूर्योदय RasiVani के राहु काल पेज पर मिलेगा।'],
        ['शुभ होरा कौन सी हैं?', 'परंपरा के अनुसार गुरु, शुक्र, बुध और चंद्र की होरा शुभ हैं। सूर्य, मंगल और शनि की होरा नई शुरुआत के लिए कम अच्छी मानी जाती हैं।'],
        ['रात की होरा कैसे निकालें?', 'सूर्यास्त से वही क्रम चलता रहता है। रविवार रात की पहली होरा गुरु की होती है। नियम: आज के वार से 5वें वार का स्वामी (रवि → गुरुवार → गुरु)।'],
        ['क्या होरा और लग्न एक हैं?', 'नहीं। लग्न पूर्व में उगती राशि है (लगभग 2 घंटे में एक); होरा ग्रह क्रम वाला घंटा है।']
      ],
      sources: ['Brihat Parashara Hora Shastra; Surya Siddhanta (वारों का ग्रह क्रम)', 'पारंपरिक पंचांग होरा चक्र (6 बजे सूर्योदय पद्धति)', 'गणित: 24 mod 7 = 3, इसी से वारों का क्रम'],
      cta: 'अपने शहर का आज का सूर्योदय'
    },
    en: {
      title: 'What is Hora (Horai)? Planetary hours today and the full weekday table',
      h1: 'Hora: every hour has its planet',
      desc: 'Hora timings explained: from sunrise each hora lasts about an hour, and the first one belongs to the lord of the weekday. A full 6 AM to 6 PM hora table for all 7 days, which horas tradition calls good, and what each is used for.',
      lede: 'Why is Sunday the Sun\'s day and Monday the Moon\'s? The answer is the hora. Every hour of the day belongs to one planet, and the planet of the sunrise hour names the day.',
      keywords: 'hora timings today, horai, planetary hours, shubh hora, guru hora, shukra hora, hora chart',
      key: ['12 horas by day and 12 by night: 24 in all.', 'The first hora at sunrise belongs to the weekday lord (Sunday Sun, Monday Moon and so on).', 'Then the order runs Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars, and back to the Sun.', 'Tradition counts the Jupiter, Venus, Mercury and Moon horas as good.'],
      sections: [
        { h: 'Hora table by weekday (daytime)', html: `${grid('en')}<p class="note">* Assumes sunrise at 6:00 and one-hour horas, as many Tamil panchangams print it. Bold = a hora tradition calls good. If sunrise in your city is 6:30, shift every time by half an hour.</p>` },
        { h: 'How the hora is worked out', html: '<p>Ancient astronomers ranked the planets by speed: Saturn (slowest), Jupiter, Mars, Sun, Venus, Mercury, Moon (fastest). The horas follow that order one after another.</p><p>Sunrise on Sunday is the Sun\'s hora. After 24 horas (24 divided by 7 leaves 3), the cycle has moved three places, so the next sunrise is the Moon\'s hora: Monday. Then come Mars, Mercury, Jupiter, Venus and Saturn. That is how the seven weekday names came about, in India and in English alike.</p><p>Strictly, one hora is the time from sunrise to sunset divided by 12, so winter day horas are a little shorter than an hour.</p>' },
        { h: 'What each hora is used for (tradition)', html: '<ul><li><strong>Jupiter:</strong> marriage talks, new ventures, meeting teachers; seen as best for any good work.</li><li><strong>Venus:</strong> buying jewellery, clothes or a vehicle, arts.</li><li><strong>Mercury:</strong> study, exam forms, writing, business deals.</li><li><strong>Moon:</strong> travel, meeting people, fresh starts.</li><li><strong>Sun:</strong> government work, meeting officials.</li><li><strong>Mars:</strong> land and property matters, exercise; avoid arguments.</li><li><strong>Saturn:</strong> usually avoided for beginnings; fine for hard labour, iron and oil work.</li></ul><p>The timing is astronomy and arithmetic; the meanings are tradition. Many people still skip a good hora that falls in Rahu kalam: <a href="blog/en/rahu-kalam/">Rahu kalam</a> · <a href="learn/en/yamagandam/">Yamagandam</a> · <a href="learn/en/gulikai-kalam/">Gulika</a>.</p>' }
      ],
      faq: [
        ['Which hora is running now?', 'Find today\'s weekday column in the table and read the row for the current hour. The exact sunrise for your city is on the RasiVani Rahu kalam page.'],
        ['Which horas are good?', 'By tradition, the Jupiter, Venus, Mercury and Moon horas. Sun, Mars and Saturn horas are thought less suited to new starts.'],
        ['How do night horas work?', 'The same order carries on from sunset. On Sunday night the first hora is Jupiter\'s. The rule: the lord of the 5th weekday counting from today (Sunday → Thursday → Jupiter).'],
        ['Is hora the same as lagna?', 'No. The lagna is the sign rising in the east (about one every two hours); a hora is an hour ruled by a planet in the fixed order.']
      ],
      sources: ['Brihat Parashara Hora Shastra; Surya Siddhanta (order of weekday lords)', 'Traditional panchangam hora tables (6 AM sunrise convention)', 'Arithmetic: 24 mod 7 = 3, which gives the weekday order'],
      cta: 'Today\'s sunrise in your city'
    }
  }
};
