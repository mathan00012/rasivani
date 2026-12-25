// Sevvai / Kuja / Mangal dosham explainer. Added 25 Dec 2026: marriage-matching searches are among the biggest
// astrology searches in Tamil, Telugu and Hindi, and the site had no page that explains this dosham.
// Rules match js/report.js (the paid marriage report): Mars in houses 2, 4, 7, 8, 12 counted from lagna, Moon
// and Venus; cancellations: Mars in own/exalted sign, Jupiter with or aspecting Mars, Moon with Mars, and the
// house-sign exceptions table HOUSE_EX (2: Mithunam/Kanni, 4: Mesham/Viruchigam, 7: Kadagam/Makaram,
// 8: Dhanusu/Meenam, 12: Rishabam/Thulam).
const EX = {
  ta: [['2', 'மிதுனம், கன்னி'], ['4', 'மேஷம், விருச்சிகம்'], ['7', 'கடகம், மகரம்'], ['8', 'தனுசு, மீனம்'], ['12', 'ரிஷபம், துலாம்']],
  te: [['2', 'మిథునం, కన్య'], ['4', 'మేషం, వృశ్చికం'], ['7', 'కర్కాటకం, మకరం'], ['8', 'ధనుస్సు, మీనం'], ['12', 'వృషభం, తుల']],
  hi: [['2', 'मिथुन, कन्या'], ['4', 'मेष, वृश्चिक'], ['7', 'कर्क, मकर'], ['8', 'धनु, मीन'], ['12', 'वृषभ, तुला']],
  en: [['2', 'Gemini (Mithuna), Virgo (Kanya)'], ['4', 'Aries (Mesha), Scorpio (Vrischika)'], ['7', 'Cancer (Kataka), Capricorn (Makara)'], ['8', 'Sagittarius (Dhanus), Pisces (Meena)'], ['12', 'Taurus (Vrishabha), Libra (Tula)']]
};
const HEAD = { ta: ['செவ்வாய் இருக்கும் இடம்', 'இந்த ராசியில் இருந்தால் தோஷம் இல்லை'], te: ['కుజుడు ఉన్న స్థానం', 'ఈ రాశిలో ఉంటే దోషం లేదు'], hi: ['मंगल किस भाव में', 'इस राशि में हो तो दोष नहीं'], en: ['Mars in house', 'No dosha if that house is the sign of'] };
const table = (l) => `<div class="table-wrap"><table><thead><tr>${HEAD[l].map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${EX[l].map(([h, s]) => `<tr><th scope="row">${h}</th><td>${s}</td></tr>`).join('')}</tbody></table></div>`;

export default {
  slug: 'sevvai-dosham', publish: '2026-12-25', tool: 'chart', video: { ta: '', te: '', en: '' },
  text: {
    ta: {
      title: 'செவ்வாய் தோஷம் என்றால் என்ன? கணக்கு, விதிவிலக்குகள், திருமணப் பொருத்தம் (Sevvai Dosham)',
      h1: 'செவ்வாய் தோஷம்: எப்படிப் பார்ப்பது, எப்போது இல்லை',
      desc: 'Sevvai dosham in Tamil: லக்னம், சந்திரன், சுக்கிரன் மூன்றிலிருந்தும் 2, 4, 7, 8, 12-ல் செவ்வாய் இருந்தால் தோஷம். தோஷம் நீங்கும் விதிவிலக்குகள், ராசி அட்டவணை, தோஷம் உள்ளவருக்கு ஏற்ற ஜாதகம், மரபு பரிகாரம்.',
      lede: '"பெண்ணுக்கு செவ்வாய் தோஷம்" என்று கேட்டவுடன் பல குடும்பங்கள் கலங்குகின்றன. ஆனால் 12 வீடுகளில் 5 வீடுகள் தோஷ வீடுகள் என்பதால், லக்னத்திலிருந்து மட்டும் பார்த்தாலே சுமார் 12-ல் 5 பேருக்கு (42%) இது வரும். பல ஜாதகங்களில் விதிவிலக்கால் தோஷம் நீங்கியும் விடுகிறது.',
      keywords: 'செவ்வாய் தோஷம், செவ்வாய் தோஷம் என்றால் என்ன, sevvai dosham, chevvai dosham, செவ்வாய் தோஷம் பரிகாரம், செவ்வாய் தோஷம் விதிவிலக்கு, செவ்வாய் தோஷம் பொருத்தம்',
      key: ['ஜாதகத்தில் லக்னம், சந்திரன், சுக்கிரன் மூன்றிலிருந்தும் எண்ணுங்கள்: செவ்வாய் 2, 4, 7, 8, 12-ல் இருந்தால் செவ்வாய் தோஷம்.', 'லக்னத்திலிருந்து வரும் தோஷமே வலிமையானது; சந்திரன், சுக்கிரனிலிருந்து வருவது குறைவு.', 'செவ்வாய் சொந்த வீடு (மேஷம், விருச்சிகம்) அல்லது உச்சம் (மகரம்), குரு பார்வை, சந்திரன் சேர்க்கை இருந்தால் தோஷம் நீங்கும் என்பது மரபு.', 'மரபுப் பொருத்தம்: தோஷம் உள்ளவருக்கு தோஷம் உள்ள ஜாதகம் (தோஷ சாம்யம்).'],
      sections: [
        { h: 'செவ்வாய் தோஷம் எப்படிப் பார்ப்பது?', html: '<p>ஜாதகக் கட்டத்தில் லக்னம் (ல) இருக்கும் கட்டத்தை 1 என்று எண்ணி, கடிகாரச் சுற்றில் செவ்வாய் இருக்கும் கட்டம் வரை எண்ணுங்கள். அந்த எண் 2, 4, 7, 8, 12 ஆக இருந்தால் லக்னத்திலிருந்து செவ்வாய் தோஷம். இதையே சந்திரன் இருக்கும் கட்டத்திலிருந்தும் (ராசி), சுக்கிரன் இருக்கும் கட்டத்திலிருந்தும் செய்யுங்கள்.</p><ul><li><strong>2-ஆம் வீடு:</strong> குடும்பம், பேச்சு</li><li><strong>4-ஆம் வீடு:</strong> வீடு, மன அமைதி</li><li><strong>7-ஆம் வீடு:</strong> கணவன் / மனைவி</li><li><strong>8-ஆம் வீடு:</strong> ஆயுள், மாங்கல்யம்</li><li><strong>12-ஆம் வீடு:</strong> படுக்கை சுகம், செலவு</li></ul><p>தமிழ்நாட்டில் பொதுவாக இந்த ஐந்து வீடுகள்தான். வட இந்தியாவில் 1-ஆம் வீட்டையும் சேர்த்து "மாங்கலிக்" என்கிறார்கள்; அதனால் ஒரே ஜாதகத்துக்கு இரண்டு ஜோதிடர்கள் வேறு பதில் சொல்லலாம்.</p>' },
        { h: 'தோஷம் நீங்கும் விதிவிலக்குகள்', html: `<p>செவ்வாய் தோஷ வீட்டில் இருந்தாலும் கீழே உள்ள நிலைகளில் தோஷம் இல்லை என்று பாரம்பரிய நூல்கள் சொல்கின்றன:</p><ul><li>செவ்வாய் தன் சொந்த ராசியில் (மேஷம், விருச்சிகம்) அல்லது உச்ச ராசியில் (மகரம்) இருந்தால்.</li><li>குரு செவ்வாயுடன் சேர்ந்திருந்தால் அல்லது செவ்வாயைப் பார்த்தால் (குரு பார்வை: 5, 7, 9).</li><li>சந்திரன் செவ்வாயுடன் ஒரே ராசியில் இருந்தால் (சந்திர மங்கள யோகம்).</li><li>தோஷ வீடு கீழே உள்ள ராசியாக இருந்தால்:</li></ul>${table('ta')}<p class="note">RasiVani திருமண அறிக்கையும் இதே விதிகளைப் பயன்படுத்துகிறது: மூன்று இடங்களிலிருந்தும் எண்ணி, விதிவிலக்கு இருந்தால் "நீங்கியது", இரண்டுக்கு மேல் இருந்தால் "உள்ளது", ஒன்று மட்டும் என்றால் "லேசானது".</p>` },
        { h: 'திருமணப் பொருத்தத்தில் செவ்வாய் தோஷம்', html: '<p>மரபு ஆலோசனை எளிது: ஒருவருக்கு தோஷம் இருந்தால், மற்றவருக்கும் அதே அளவு தோஷம் இருக்க வேண்டும் (தோஷ சாம்யம்). இருவருக்கும் இல்லை என்றால் பிரச்சினையே இல்லை. ஒருவருக்கு வலுவான தோஷம், மற்றவருக்கு இல்லை என்றால் மட்டுமே பெரியவர்கள் யோசிக்கிறார்கள்.</p><p>செவ்வாய் தோஷம் 10 பொருத்தங்களில் ஒன்று அல்ல; அது தனியாகப் பார்க்கப்படுகிறது. நட்சத்திரப் பொருத்தம் பற்றி: <a href="blog/ta/ten-poruthams/">10 பொருத்தங்கள்</a> · <a href="blog/ta/rajju-vedha/">ரஜ்ஜு, வேதை</a>. இருவரின் நட்சத்திரம் வைத்து இலவசப் பொருத்தம்: <a href="ta/porutham">திருமணப் பொருத்தம்</a>.</p>' },
        { h: 'பரிகாரம் (மரபு)', html: '<p>தமிழ்நாட்டில் செவ்வாய்க் கிழமை முருகன் வழிபாடு, வைத்தீஸ்வரன் கோயில் (அங்காரகன் தலம்) தரிசனம், செவ்வாய்க் கிழமை துவரை தானம் ஆகியவை வழக்கமான பரிகாரங்கள். செவ்வாயின் வேகம் 28 வயதுக்குப் பிறகு குறையும் என்றும் மரபு சொல்கிறது.</p><p><strong>நேர்மையாகச் சொன்னால்:</strong> செவ்வாயின் இடம் திருமண வாழ்க்கையைப் பாதிக்கிறது என்பதற்கு அறிவியல் ஆதாரம் இல்லை. இது நம்பிக்கை. செவ்வாய் தோஷம் உள்ள பலர் மகிழ்ச்சியாக வாழ்கிறார்கள். ஒரு நல்ல வரனை இந்த ஒரு காரணத்துக்காக மட்டும் விட வேண்டாம்; இருவரின் குணம், புரிதல், குடும்பம் இவையே முக்கியம்.</p>' }
      ],
      faq: [
        ['எனக்கு செவ்வாய் தோஷம் உள்ளதா என்று எப்படித் தெரியும்?', 'பிறந்த தேதி, நேரம், ஊர் கொடுத்து RasiVani-ல் இலவச ஜாதகம் பாருங்கள். கட்டத்தில் லக்னம், சந்திரன், சுக்கிரனிலிருந்து செவ்வாய் எந்த வீட்டில் என்று எண்ணுங்கள். ₹49 திருமண அறிக்கை விதிவிலக்குகளுடன் சேர்த்து இதைத் தானாகக் கணக்கிடுகிறது.'],
        ['செவ்வாய் தோஷம் உள்ள பெண்ணுக்கு எப்படிப்பட்ட ஜாதகம் பொருந்தும்?', 'மரபுப்படி செவ்வாய் தோஷம் உள்ள ஆணின் ஜாதகம், அல்லது தோஷ வீடுகளில் சனி, ராகு, கேது இருக்கும் ஜாதகம் சமமாகக் கருதப்படுகிறது.'],
        ['7-ல் செவ்வாய் இருந்தால் மட்டும் தோஷமா?', 'இல்லை. 2, 4, 7, 8, 12 ஐந்தும் தோஷ வீடுகள். 7, 8 வலுவானவை என்று பல ஜோதிடர்கள் கருதுகிறார்கள்.'],
        ['செவ்வாய் தோஷம் வயதுடன் போகுமா?', '28 வயதுக்குப் பிறகு அதன் பலம் குறையும் என்பது மரபு நம்பிக்கை. எல்லா ஜோதிடர்களும் இதை ஏற்பதில்லை.']
      ],
      sources: ['Brihat Parashara Hora Shastra (செவ்வாய் காரகத்துவம், 7, 8-ஆம் வீடுகள்)', 'Jataka Parijata மற்றும் தமிழ் பஞ்சாங்க திருமணப் பொருத்த விதிகள் (குஜ தோஷம், தோஷ சாம்யம்)', 'கணக்கு: 12 வீடுகளில் 5 = 41.7% (ஒரு குறிப்பிலிருந்து)'],
      cta: 'இலவச ஜாதகத்தில் செவ்வாய் எங்கே என்று பாருங்கள்'
    },
    te: {
      title: 'కుజ దోషం అంటే ఏమిటి? లెక్క, మినహాయింపులు, వివాహ పొంతన (Kuja Dosham)',
      h1: 'కుజ దోషం: ఎలా చూడాలి, ఎప్పుడు ఉండదు',
      desc: 'Kuja dosham in Telugu: లగ్నం, చంద్రుడు, శుక్రుడు మూడింటి నుండి 2, 4, 7, 8, 12 స్థానాల్లో కుజుడు ఉంటే దోషం. దోషం పోయే మినహాయింపులు, రాశి పట్టిక, కుజ దోషం ఉన్నవారికి సరిపోయే జాతకం, సంప్రదాయ పరిహారాలు.',
      lede: '"అమ్మాయికి కుజ దోషం" అని వినగానే చాలా కుటుంబాలు కంగారు పడతాయి. కానీ 12 స్థానాల్లో 5 దోష స్థానాలు కాబట్టి, లగ్నం నుండి మాత్రమే చూసినా సుమారు 12 మందిలో 5 మందికి (42%) ఇది వస్తుంది. చాలా జాతకాల్లో మినహాయింపుల వల్ల దోషం పోతుంది కూడా.',
      keywords: 'కుజ దోషం, కుజ దోషం అంటే ఏమిటి, kuja dosham telugu, కుజ దోష పరిహారం, కుజ దోషం మినహాయింపు, మంగళ దోషం',
      key: ['జాతకంలో లగ్నం, చంద్రుడు, శుక్రుడు మూడింటి నుండి లెక్కించండి: కుజుడు 2, 4, 7, 8, 12లో ఉంటే కుజ దోషం.', 'లగ్నం నుండి వచ్చే దోషమే బలమైనది; చంద్ర, శుక్రుల నుండి వచ్చేది తక్కువ.', 'కుజుడు స్వక్షేత్రం (మేషం, వృశ్చికం) లేదా ఉచ్చ (మకరం), గురు దృష్టి, చంద్రుడితో కలయిక ఉంటే దోషం పోతుందని సంప్రదాయం.', 'సంప్రదాయ పొంతన: దోషం ఉన్నవారికి దోషం ఉన్న జాతకం (దోష సామ్యం).'],
      sections: [
        { h: 'కుజ దోషం ఎలా చూడాలి?', html: '<p>జాతక చక్రంలో లగ్నం ఉన్న గడిని 1గా లెక్కించి, సవ్య దిశలో కుజుడు ఉన్న గడి వరకు లెక్కించండి. ఆ సంఖ్య 2, 4, 7, 8, 12 అయితే లగ్నం నుండి కుజ దోషం. ఇదే లెక్క చంద్రుడు ఉన్న గడి (రాశి) నుండి, శుక్రుడు ఉన్న గడి నుండి కూడా చేయండి.</p><ul><li><strong>2వ స్థానం:</strong> కుటుంబం, మాట</li><li><strong>4వ స్థానం:</strong> ఇల్లు, మనశ్శాంతి</li><li><strong>7వ స్థానం:</strong> జీవిత భాగస్వామి</li><li><strong>8వ స్థానం:</strong> ఆయుష్షు, మాంగల్యం</li><li><strong>12వ స్థానం:</strong> శయన సుఖం, ఖర్చు</li></ul><p>దక్షిణాదిలో సాధారణంగా ఈ ఐదు స్థానాలే. ఉత్తరాదిలో 1వ స్థానాన్ని కూడా కలిపి "మాంగ్లిక్" అంటారు; అందుకే ఒకే జాతకానికి ఇద్దరు జ్యోతిష్యులు వేర్వేరు జవాబు చెప్పవచ్చు.</p>' },
        { h: 'దోషం పోయే మినహాయింపులు', html: `<p>కుజుడు దోష స్థానంలో ఉన్నా కింది సందర్భాల్లో దోషం లేదని సంప్రదాయ గ్రంథాలు చెబుతాయి:</p><ul><li>కుజుడు స్వక్షేత్రంలో (మేషం, వృశ్చికం) లేదా ఉచ్చలో (మకరం) ఉంటే.</li><li>గురుడు కుజుడితో కలిసి ఉంటే లేదా కుజుడిని చూస్తే (గురు దృష్టి: 5, 7, 9).</li><li>చంద్రుడు కుజుడితో ఒకే రాశిలో ఉంటే (చంద్ర మంగళ యోగం).</li><li>దోష స్థానం కింది రాశి అయితే:</li></ul>${table('te')}<p class="note">RasiVani వివాహ నివేదిక కూడా ఇవే నియమాలు వాడుతుంది: మూడు చోట్ల నుండి లెక్కించి, మినహాయింపు ఉంటే "పోయింది", రెండు లేదా ఎక్కువ చోట్ల ఉంటే "ఉంది", ఒక్క చోటే అయితే "స్వల్పం".</p>` },
        { h: 'వివాహ పొంతనలో కుజ దోషం', html: '<p>సంప్రదాయ సలహా సులభం: ఒకరికి దోషం ఉంటే, మరొకరికీ అంతే దోషం ఉండాలి (దోష సామ్యం). ఇద్దరికీ లేకపోతే సమస్యే లేదు. ఒకరికి బలమైన దోషం, మరొకరికి లేనప్పుడే పెద్దలు ఆలోచిస్తారు.</p><p>కుజ దోషం అష్టకూట గుణాల్లో భాగం కాదు; దాన్ని విడిగా చూస్తారు. నక్షత్ర పొంతన గురించి: <a href="blog/te/ten-poruthams/">పొంతనలు</a> · <a href="blog/te/rajju-vedha/">రజ్జు, వేధ</a>. ఇద్దరి నక్షత్రాలతో ఉచిత పొంతన: <a href="te/porutham">వివాహ పొంతన</a>.</p>' },
        { h: 'పరిహారాలు (సంప్రదాయం)', html: '<p>తెలుగు నాట మంగళవారం సుబ్రహ్మణ్య స్వామి పూజ, ఆంజనేయ స్వామి దర్శనం, మంగళవారం కందులు దానం సాధారణ పరిహారాలు. 28 ఏళ్ల తర్వాత కుజుడి ప్రభావం తగ్గుతుందని కూడా సంప్రదాయం చెబుతుంది.</p><p><strong>నిజాయితీగా చెప్పాలంటే:</strong> కుజుడి స్థానం వైవాహిక జీవితాన్ని ప్రభావితం చేస్తుందనడానికి శాస్త్రీయ ఆధారం లేదు. ఇది నమ్మకం. కుజ దోషం ఉన్న చాలా మంది సంతోషంగా ఉన్నారు. మంచి సంబంధాన్ని ఈ ఒక్క కారణంతో వదులుకోకండి; ఇద్దరి స్వభావం, అవగాహన, కుటుంబమే ముఖ్యం.</p>' }
      ],
      faq: [
        ['నాకు కుజ దోషం ఉందో ఎలా తెలుస్తుంది?', 'పుట్టిన తేదీ, సమయం, ఊరు ఇచ్చి RasiVaniలో ఉచిత జాతకం చూడండి. చక్రంలో లగ్నం, చంద్రుడు, శుక్రుడి నుండి కుజుడు ఏ స్థానంలో ఉన్నాడో లెక్కించండి. ₹49 వివాహ నివేదిక మినహాయింపులతో సహా దీన్ని స్వయంగా లెక్కిస్తుంది.'],
        ['కుజ దోషం ఉన్న అమ్మాయికి ఎలాంటి జాతకం సరిపోతుంది?', 'సంప్రదాయం ప్రకారం కుజ దోషం ఉన్న అబ్బాయి జాతకం, లేదా దోష స్థానాల్లో శని, రాహు, కేతువులు ఉన్న జాతకం సమానంగా భావిస్తారు.'],
        ['7లో కుజుడు ఉంటేనే దోషమా?', 'కాదు. 2, 4, 7, 8, 12 ఐదూ దోష స్థానాలు. 7, 8 బలమైనవని చాలా మంది జ్యోతిష్యులు భావిస్తారు.'],
        ['కుజ దోషం వయసుతో పోతుందా?', '28 ఏళ్ల తర్వాత దాని బలం తగ్గుతుందని సంప్రదాయ నమ్మకం. అందరు జ్యోతిష్యులు దీన్ని ఒప్పుకోరు.']
      ],
      sources: ['Brihat Parashara Hora Shastra (కుజ కారకత్వం, 7, 8 స్థానాలు)', 'Jataka Parijata మరియు సంప్రదాయ వివాహ పొంతన నియమాలు (కుజ దోషం, దోష సామ్యం)', 'లెక్క: 12 స్థానాల్లో 5 = 41.7% (ఒక బిందువు నుండి)'],
      cta: 'ఉచిత జాతకంలో కుజుడు ఎక్కడ ఉన్నాడో చూడండి'
    },
    hi: {
      title: 'मंगल दोष क्या है? कैसे देखें, कब नहीं लगता, विवाह मिलान (Mangal Dosh / Manglik)',
      h1: 'मंगल दोष: कैसे देखें और कब यह नहीं लगता',
      desc: 'Mangal dosh in Hindi: लग्न, चंद्र और शुक्र तीनों से 1 (उत्तर भारत), 2, 4, 7, 8, 12 भाव में मंगल हो तो मांगलिक दोष। दोष भंग के नियम, राशि तालिका, मांगलिक के लिए कैसी कुंडली मिलाएँ, पारंपरिक उपाय।',
      lede: '"लड़की मांगलिक है" सुनते ही कई परिवार घबरा जाते हैं। पर 12 में से 5 या 6 भाव दोष वाले हैं, इसलिए केवल लग्न से देखने पर ही लगभग 40 से 50 प्रतिशत लोग मांगलिक निकलते हैं। बहुत सी कुंडलियों में दोष भंग भी हो जाता है।',
      keywords: 'मंगल दोष, मांगलिक दोष, mangal dosh, manglik dosh kya hai, मंगल दोष के उपाय, मंगल दोष भंग, मांगलिक कुंडली मिलान',
      key: ['लग्न, चंद्र और शुक्र तीनों से गिनें: मंगल 2, 4, 7, 8, 12 भाव में हो तो मंगल दोष। उत्तर भारत में 1ला भाव भी जोड़ा जाता है।', 'लग्न से बना दोष सबसे बलवान; चंद्र और शुक्र से बना हल्का।', 'मंगल स्वराशि (मेष, वृश्चिक) या उच्च (मकर) में हो, गुरु की दृष्टि हो, या चंद्र साथ हो तो दोष भंग माना जाता है।', 'पारंपरिक मिलान: मांगलिक का विवाह मांगलिक से।'],
      sections: [
        { h: 'मंगल दोष कैसे देखें?', html: '<p>कुंडली में लग्न वाले घर को 1 मानकर आगे गिनें जहाँ तक मंगल बैठा है। वह संख्या 2, 4, 7, 8 या 12 हो तो लग्न से मंगल दोष है। यही गिनती चंद्र वाले घर (चंद्र राशि) से और शुक्र वाले घर से भी करें।</p><ul><li><strong>1ला भाव:</strong> स्वभाव, क्रोध (उत्तर भारत में गिना जाता है)</li><li><strong>2रा भाव:</strong> परिवार, वाणी</li><li><strong>4था भाव:</strong> घर, मन की शांति</li><li><strong>7वाँ भाव:</strong> पति / पत्नी</li><li><strong>8वाँ भाव:</strong> आयु, सौभाग्य</li><li><strong>12वाँ भाव:</strong> शय्या सुख, खर्च</li></ul><p>दक्षिण भारत में आमतौर पर 1ला भाव नहीं गिना जाता। इसी कारण एक ही कुंडली पर दो ज्योतिषी अलग उत्तर दे सकते हैं।</p>' },
        { h: 'मंगल दोष भंग: कब दोष नहीं लगता', html: `<p>मंगल दोष वाले भाव में हो, फिर भी इन स्थितियों में दोष नहीं माना जाता:</p><ul><li>मंगल अपनी राशि (मेष, वृश्चिक) या उच्च राशि (मकर) में हो।</li><li>गुरु मंगल के साथ हो या मंगल को देखे (गुरु की 5, 7, 9 दृष्टि)।</li><li>चंद्र और मंगल एक ही राशि में हों (चंद्र-मंगल योग)।</li><li>दोष वाला भाव नीचे दी गई राशि हो:</li></ul>${table('hi')}<p class="note">RasiVani की विवाह रिपोर्ट यही नियम लगाती है: तीनों जगह से गिनती, भंग का नियम लगे तो "भंग", दो या अधिक जगह से हो तो "है", एक जगह से हो तो "हल्का"।</p>` },
        { h: 'कुंडली मिलान में मंगल दोष', html: '<p>पारंपरिक सलाह सीधी है: एक मांगलिक हो तो दूसरा भी उतना ही मांगलिक हो (दोष साम्य)। दोनों में न हो तो कोई बात नहीं। केवल जब एक में तेज़ दोष हो और दूसरे में बिल्कुल न हो, तब बड़े सोचते हैं।</p><p>मंगल दोष 36 गुणों का हिस्सा नहीं है; इसे अलग से देखा जाता है। नक्षत्र मिलान के बारे में: <a href="blog/hi/ten-poruthams/">कुंडली मिलान के कूट</a> · <a href="blog/hi/rajju-vedha/">रज्जु और वेध</a>। दोनों के नक्षत्र से मुफ्त मिलान: <a href="hi/porutham">विवाह मिलान</a>।</p>' },
        { h: 'उपाय (परंपरा)', html: '<p>मंगलवार को हनुमान जी की पूजा, हनुमान चालीसा, मंगलवार को मसूर दाल का दान, और उज्जैन के मंगलनाथ मंदिर में पूजा प्रचलित उपाय हैं। परंपरा यह भी कहती है कि 28 वर्ष की आयु के बाद मंगल दोष का बल घटता है।</p><p><strong>सच कहें तो:</strong> मंगल की स्थिति वैवाहिक जीवन बदलती है, इसका कोई वैज्ञानिक प्रमाण नहीं है। यह आस्था है। बहुत से मांगलिक लोग खुशहाल जीवन जी रहे हैं। केवल इस एक कारण से अच्छा रिश्ता न छोड़ें; स्वभाव, समझ और परिवार ही असली मिलान है।</p>' }
      ],
      faq: [
        ['कैसे जानें कि मैं मांगलिक हूँ?', 'जन्म तिथि, समय और स्थान डालकर RasiVani पर मुफ्त कुंडली देखें। फिर लग्न, चंद्र और शुक्र से मंगल किस भाव में है गिनें। ₹49 की विवाह रिपोर्ट भंग के नियमों सहित यह अपने आप निकालती है।'],
        ['मांगलिक लड़की के लिए कैसी कुंडली सही है?', 'परंपरा के अनुसार मांगलिक लड़के की कुंडली, या जिसकी कुंडली में दोष वाले भावों में शनि, राहु या केतु हों, उसे बराबर माना जाता है।'],
        ['क्या केवल 7वें भाव का मंगल ही दोष है?', 'नहीं। 2, 4, 7, 8, 12 (और उत्तर भारत में 1) सभी दोष वाले भाव हैं। 7 और 8 को अधिक बलवान माना जाता है।'],
        ['क्या मंगल दोष उम्र के साथ खत्म होता है?', 'पारंपरिक मान्यता है कि 28 वर्ष के बाद इसका असर कम होता है। सभी ज्योतिषी यह नहीं मानते।']
      ],
      sources: ['Brihat Parashara Hora Shastra (मंगल के कारकत्व, 7वाँ और 8वाँ भाव)', 'Jataka Parijata और पारंपरिक विवाह मिलान नियम (कुज दोष, दोष साम्य)', 'गणित: 12 में 5 भाव = 41.7%, 12 में 6 = 50% (एक बिंदु से)'],
      cta: 'मुफ्त कुंडली में देखें मंगल कहाँ है'
    },
    en: {
      title: 'What is Mangal Dosha (Sevvai / Kuja Dosham)? Houses, exceptions and matching',
      h1: 'Mangal dosha: how to check it, and when it does not apply',
      desc: 'Mangal (Sevvai, Kuja) dosha: Mars in houses 2, 4, 7, 8 or 12 (and 1 in North India) counted from the lagna, Moon and Venus. The cancellation rules, a sign table, how families match a manglik chart, and what tradition suggests.',
      lede: 'The word "manglik" worries many families. Yet 5 of the 12 houses count as dosha houses, so about 5 in 12 people (42%) have it from the lagna alone. And in many charts one of the classic exceptions cancels it.',
      keywords: 'mangal dosha, sevvai dosham, kuja dosham, manglik meaning, mangal dosha cancellation, manglik matching',
      key: ['Count from the lagna, the Moon and Venus: Mars in house 2, 4, 7, 8 or 12 from any of them gives the dosha. North India adds house 1.', 'The dosha from the lagna is the strongest; from the Moon or Venus it is milder.', 'Tradition cancels it when Mars is in its own sign (Aries, Scorpio) or exalted (Capricorn), when Jupiter joins or aspects Mars, or when the Moon is with Mars.', 'The classic matching advice: a manglik chart with a manglik chart.'],
      sections: [
        { h: 'How to check for Mangal dosha', html: '<p>In the birth chart, call the lagna box 1 and count onward to the box that holds Mars. If the count is 2, 4, 7, 8 or 12, there is dosha from the lagna. Repeat the count from the Moon\'s box (the rasi) and from Venus.</p><ul><li><strong>House 2:</strong> family, speech</li><li><strong>House 4:</strong> home, peace of mind</li><li><strong>House 7:</strong> spouse</li><li><strong>House 8:</strong> longevity, the marriage bond</li><li><strong>House 12:</strong> bed comforts, expenses</li></ul><p>South Indian astrologers usually use these five houses; North Indian practice also counts house 1. That is why two astrologers can give different answers for the same chart.</p>' },
        { h: 'When the dosha is cancelled', html: `<p>Classic texts say there is no dosha, even with Mars in a dosha house, when:</p><ul><li>Mars is in its own sign (Aries, Scorpio) or exalted (Capricorn).</li><li>Jupiter sits with Mars or aspects it (Jupiter aspects the 5th, 7th and 9th from itself).</li><li>The Moon is in the same sign as Mars (Chandra-Mangala yoga).</li><li>The dosha house is one of these signs:</li></ul>${table('en')}<p class="note">The RasiVani marriage report uses these same rules: it counts from all three points, marks the dosha "cancelled" if an exception applies, "present" if it comes from two or more points and "mild" if from one.</p>` },
        { h: 'Mangal dosha in marriage matching', html: '<p>The traditional advice is simple: if one partner has the dosha, the other should have it too (dosha samya). If neither has it, there is nothing to check. Elders only hesitate when one chart has a strong dosha and the other has none.</p><p>Mangal dosha is not one of the star-matching points; it is checked on its own. Read about <a href="blog/en/ten-poruthams/">the ten poruthams</a> and <a href="blog/en/rajju-vedha/">rajju and vedha</a>, or try the free <a href="porutham">marriage matching</a> with both birth stars.</p>' },
        { h: 'Remedies, and an honest note', html: '<p>Common traditional remedies are Tuesday worship of Murugan or Hanuman, a visit to Vaitheeswaran Koil in Tamil Nadu or Mangalnath temple in Ujjain, and giving red lentils on Tuesdays. Tradition also says the effect weakens after age 28.</p><p><strong>Honestly:</strong> there is no scientific evidence that the position of Mars affects married life. It is a belief, and many manglik couples live happily. Please don\'t turn down a good match for this reason alone; character, understanding and family matter far more.</p>' }
      ],
      faq: [
        ['How do I know if I am manglik?', 'Make a free birth chart on RasiVani with your date, time and place of birth, then count the house of Mars from the lagna, Moon and Venus. The ₹49 marriage report works it out with the exceptions.'],
        ['What chart suits a manglik girl?', 'By tradition, a manglik boy\'s chart, or one with Saturn, Rahu or Ketu in the dosha houses, is treated as a balance.'],
        ['Is it dosha only when Mars is in the 7th?', 'No. Houses 2, 4, 7, 8 and 12 (and 1 in North India) all count. Many astrologers treat 7 and 8 as the strongest.'],
        ['Does Mangal dosha end with age?', 'A traditional belief says its strength falls after 28. Not every astrologer accepts this.']
      ],
      sources: ['Brihat Parashara Hora Shastra (significations of Mars, 7th and 8th houses)', 'Jataka Parijata and traditional South Indian matching rules (kuja dosha, dosha samya)', 'Arithmetic: 5 of 12 houses = 41.7% from one reference point'],
      cta: 'See where Mars sits in your free chart'
    }
  }
};
