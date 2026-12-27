// Kallanai (Grand Anicut) on the Kaveri. Goes with the RasiVani films published 26 Dec 2026 (all 4 channels).
// Written natively per language (Tamil: Karikalan and the Sangam poems; Telugu: Cotton and Dowleswaram;
// Hindi: ancient water engineering + trip; English: engineering + visitor guide).
// Fact rules: Karikala's authorship rests on tradition and later records (no inscription of his own time);
// "about 2,000 years" is the traditional age; size 329 x 20 x 5.4 m; the road and sluices on top are later work.
import { riverMap, sinkingStone } from './lib/diagrams.mjs';

const SRC = [
  'Pattinappalai (Kadiyalur Uruthirankannanar), Sangam poem on Karikala Chola: his early captivity "like a tiger cub in a cage"',
  'Purananuru 65 and 66: the battle of Venni and the Chera king\'s death (66 by Venni Kuyathiyar)',
  'K. A. Nilakanta Sastri, The Cōlas (University of Madras), on Karikala and later records crediting him with the Kaveri banks',
  'Public Works Department, Tamil Nadu / Water Resources Department: Grand Anicut (Kallanai) dimensions and command area',
  'A. T. Cotton, Public Works in India (1854) and Lady Hope, General Sir Arthur Cotton: His Life and Work (1900) on the Grand Anicut and the Godavari anicut',
  'Incredible India (Ministry of Tourism): Grand Anaicut, Tiruchirappalli',
  'Wikipedia: Kallanai Dam; Arthur Cotton (checked 27 Dec 2026, for cross-reference only)'
];

export default {
  slug: 'kallanai-grand-anicut', order: 2, publish: '2026-12-27', updated: '2026-12-27', checked: '2026-12-27',
  place: { type: 'LandmarksOrHistoricalBuildings', name: 'Kallanai (Grand Anicut)', address: 'Kallanai, Thanjavur district, Tamil Nadu, India', lat: 10.8306, lon: 78.8189 },
  video: { ta: { id: 'mpRwJ_TYngg', date: '2026-12-26' }, te: { id: 'jaMMWWS1WwI', date: '2026-12-26' }, hi: { id: 'g4wGTo_AXMI', date: '2026-12-26' }, en: { id: 'yKwakm4GwL0', date: '2026-12-26' } },
  text: {
    ta: {
      title: 'கல்லணை வரலாறு: கரிகால சோழன், மணலில் கட்டிய அணை, ஆர்தர் காட்டன் (Kallanai history in Tamil)',
      h1: 'கல்லணை: மணலின் மேல் கட்டி, இன்றும் வேலை செய்யும் கல் அணை',
      desc: 'Kallanai dam history in Tamil: கரிகால சோழன் கட்டியதாக மரபு சொல்லும் கல்லணை. சுமார் 329 மீ நீளம், மணலில் தானே புதைந்த கற்கள், காவிரி–கொள்ளிடம் பிரிவு, ஆர்தர் காட்டன் வைத்த பெயர் "கிராண்ட் அணைக்கட்டு", ஆடிப்பெருக்கு, போகும் வழி.',
      card: 'கரிகாலன் பெயரின் இரண்டு அர்த்தங்கள், மணலில் தானே புதைந்த கற்கள், மாணவனாகத் திரும்பிய பிரிட்டிஷ் பொறியாளர்.',
      keywords: 'கல்லணை வரலாறு, கல்லணை கட்டியவர், கரிகால சோழன், கல்லணை நீளம், kallanai dam history in tamil, grand anicut, கல்லணை எங்கே உள்ளது',
      place: 'கல்லணை (கிராண்ட் அணைக்கட்டு)',
      video_alt: 'கல்லணை வரலாறு வீடியோ',
      lede: 'ஓடும் ஆற்றின் குறுக்கே, அதுவும் நகரும் மணலின் மேல், சிமெண்ட் இல்லாமல் ஒரு சுவர் கட்ட முடியுமா? காவிரியில் கல்லணை அதைச் செய்தது. இன்றும் டெல்டா வயல்களுக்குத் தண்ணீர் அனுப்புகிறது. அதைக் கட்டியதாக மரபு சொல்லும் அரசன், தீயில் கால் கருகியவன்: கரிகால சோழன்.',
      key: [
        '<b>கட்டியவர்:</b> மரபுப்படி கரிகால சோழன், சுமார் கி.பி. 2-ஆம் நூற்றாண்டு. அவன் காலத்துக் கல்வெட்டு இல்லை; பின்னாளைய சோழர் பதிவுகளும் மரபும் அவனைச் சொல்கின்றன.',
        '<b>அளவு:</b> சுமார் 329 மீ நீளம், 20 மீ அகலம், 5.4 மீ உயரம். செதுக்காத பெரிய கற்கள்.',
        '<b>இடம்:</b> திருச்சியிலிருந்து சுமார் 15 கி.மீ., தஞ்சாவூரிலிருந்து சுமார் 45 கி.மீ.',
        '<b>வேலை:</b> தண்ணீரைத் தேக்குவது அல்ல; ஆற்றை உயர்த்தி டெல்டா கால்வாய்களுக்குத் திருப்புவது (diversion weir).',
        '<b>1829-க்குப் பின்:</b> பிரிட்டிஷ் பொறியாளர் ஆர்தர் காட்டன் ஆய்வு செய்து "Grand Anicut" என்று பெயர் வைத்தார்.'
      ],
      sections: [
        { h: 'கூண்டில் வளர்ந்த புலிக்குட்டி', html: `<p>சங்க இலக்கியமான <b>பட்டினப்பாலை</b>, இளம் கரிகாலன் பகைவர்களால் சிறையில் அடைக்கப்பட்டு, "கூண்டில் வளரும் புலிக்குட்டி போல" வளர்ந்தான் என்று பாடுகிறது. பின்னாளைய கதைகள் சொல்வது: ஒரு இரவு சிறைக்குத் தீ வைத்தார்கள். அவன் தீயைக் கடந்து தப்பினான், ஆனால் கால் கருகியது. <b>கரி + கால் = கரிகாலன்</b>.</p>
<p>இந்தப் பெயருக்கு இன்னொரு விளக்கமும் உண்டு: <b>கரி</b> என்றால் யானை, <b>காலன்</b> என்றால் எமன். "யானைகளுக்கு எமன்". இரண்டில் எது உண்மை என்று உறுதியாகச் சொல்ல முடியாது. இரண்டு விளக்கங்களும் பழைய உரையாசிரியர்களிடம் உள்ளன.</p>` },
        { h: 'வெண்ணிப் போரும் ஒரு பெண் புலவரின் கேள்வியும்', html: `<p>வெண்ணிப் போரில் (இன்றைய கோவில்வெண்ணி, தஞ்சை அருகே) கரிகாலன் சேர, பாண்டிய அரசர்களையும் பதினொரு வேளிர்களையும் வென்றான். சேர மன்னன் <b>பெருஞ்சேரலாதன்</b> முதுகில் காயம் பட்டான். அந்தக் கால வீரனுக்கு முதுகுக் காயம் அவமானம். அவன் வடக்கு நோக்கி அமர்ந்து உணவை மறுத்து உயிர் விட்டான் (வடக்கிருத்தல், புறநானூறு 65).</p>
<p>அப்போது பெண் புலவர் <b>வெண்ணிக் குயத்தியார்</b> வெற்றி பெற்ற கரிகாலனிடமே பாடினார்: "உன் வெற்றி பெரிதுதான், ஆனால் தோற்றவன் உன்னைவிட நல்லவன் அல்லவா?" (புறநானூறு 66). போரில் கிடைக்கும் புகழ் ஒரு பாடலில் முடிகிறது. ஆனால் சோறு காவிரியிலிருந்து வருகிறது.</p>` },
        { h: 'காவிரி எங்கே பிரிகிறது? ஒரு எளிய வரைபடம்', html: `<p>திருச்சிக்கு மேற்கே முக்கொம்பு அருகே காவிரி இரண்டாகப் பிரிகிறது. வடக்குக் கிளை <b>கொள்ளிடம்</b>; தெற்குக் கிளை காவிரியாகவே தொடர்கிறது. நடுவில் ஸ்ரீரங்கம் தீவு. வெள்ளத்தில் பெரும்பாலான நீர் கொள்ளிடம் வழியாகக் கடலுக்குப் போய்விடும். கல்லணை காவிரிக் கிளையின் குறுக்கே நின்று, நீரை உயர்த்தி, காவிரி, வெண்ணாறு, புது ஆறு (கிராண்ட் அணைக்கட்டுக் கால்வாய்) வழியாக டெல்டா வயல்களுக்கு அனுப்புகிறது. மிச்ச வெள்ளம் கொள்ளிடத்துக்குப் போகிறது.</p>
${riverMap({ kaveri: 'காவிரி', mukkombu: 'முக்கொம்பு', kollidam: 'கொள்ளிடம்', srirangam: 'ஸ்ரீரங்கம்', trichy: 'திருச்சி', kallanai: 'கல்லணை', sea: 'கடலுக்கு →', kaveri2: 'காவிரி', vennaru: 'வெண்ணாறு', canal: 'புது ஆறு (கால்வாய்)', delta: 'தஞ்சை டெல்டா →' }, 'காவிரி, கொள்ளிடம், கல்லணை: எளிய வரைபடம்', 'எங்கள் வரைபடம், அளவுக்கு ஏற்ப இல்லை')}` },
        { h: 'மணலின் மேல் சுவர்: ஆறே அடித்தளம் போட்டது', html: `<p>ஆற்றின் அடியில் பாறை இல்லை, நகரும் மணல் மட்டுமே. கட்டியவர்கள் செதுக்காத பெரிய பாறைகளை ஆற்றில் உருட்டினார்கள். நீரோட்டம் கல்லின் அடியிலிருந்த மணலை அரித்தது; கல் கொஞ்சம் கீழே இறங்கியது. அதன் மேல் இன்னொரு கல். மீண்டும் இறங்கியது. இப்படி கற்கள் ஆற்றுப் படுகையில் ஆழமாகப் புதைந்து, ஒன்றோடொன்று பிணைந்தன. ஆற்றையே அடித்தளம் தோண்ட வைத்தார்கள்.</p>
${sinkingStone({ s1: '1. கல் விழுகிறது', s2: '2. மணல் அரிக்கிறது', s3: '3. கற்கள் பிணைகின்றன', c1: 'நீர் ஓடுகிறது', c2: 'கல் கீழே இறங்குகிறது', c3: 'ஆழமான, உறுதியான அடித்தளம்' }, 'கல்லணையின் கற்கள் மணலில் தானே புதைந்த விதம்', 'எங்கள் விளக்கப் படம்')}
<p>இன்றைய கான்கிரீட் நீரோடு மோதுகிறது; கல்லணை நீரோடு சேர்ந்து வேலை செய்கிறது. இன்று நீங்கள் நடந்து போகும் மேல் பகுதி, சாலைப் பாலம், மதகுகள் எல்லாம் 19-20-ஆம் நூற்றாண்டு வேலை. பழைய கல் மையம் அதன் கீழே இருக்கிறது.</p>` },
        { h: 'சரி செய்ய வந்தவர் மாணவராகத் திரும்பினார்', html: `<p>1804-இல் பிரிட்டிஷ் பொறியாளர் கேப்டன் கால்டுவெல் அணையின் மேல் கற்களைச் சுமார் 69 செ.மீ. உயர்த்தினார். 1829-இல் இளம் பொறியாளர் <b>ஆர்தர் காட்டன்</b> காவிரிப் பணிகளுக்குப் பொறுப்பேற்றார். கால்வாய்களில் சேர்ந்த வண்டலை அகற்றினார், அணையைப் பார்த்து ஆய்வு செய்தார். தளர்ந்த மணலில் அடித்தளம் போடுவது எப்படி என்று இந்தப் பழைய அணையிடமிருந்துதான் கற்றுக்கொண்டோம் என்று அவர் பின்னர் நினைவுகூர்ந்தார். அவர் வைத்த பெயர்தான் <b>Grand Anicut</b>.</p>
<p>அந்தப் பாடத்தை அவர் மேல் அணைக்கட்டு (முக்கொம்பு), கீழ் அணைக்கட்டு (அணைக்கரை) கட்டப் பயன்படுத்தினார். பின்னர் 1847-1852-இல் ஆந்திராவில் ராஜமுந்திரி அருகே கோதாவரியில் <b>தவளேஸ்வரம் அணைக்கட்டு</b> கட்டினார். கோதாவரி மாவட்ட மக்கள் இன்றும் அவரை நன்றியுடன் நினைக்கிறார்கள். அந்த நன்றியின் வேர் காவிரியில் இருக்கிறது.</p>` },
        { h: 'இன்றும் வேலை செய்கிறது', html: `<p>ஒவ்வொரு ஆண்டும் (வழக்கமாக ஜூன் 12) மேட்டூர் அணை டெல்டா பாசனத்துக்குத் திறக்கப்படும்போது, அந்த நீர் தஞ்சை வயல்களுக்குப் போகும் முன் கல்லணையைக் கடக்கிறது. ஆரம்பத்தில் சுமார் 69,000 ஏக்கர் பாசனம்; 20-ஆம் நூற்றாண்டில் இந்த அமைப்பு சுமார் 10 லட்சம் ஏக்கர் வரை பெருகியது. அதனால்தான் தஞ்சை "தமிழ்நாட்டின் நெற்களஞ்சியம்".</p>
<p>ஆடி மாதம் 18-ஆம் நாள் <b>ஆடிப்பெருக்கு</b>: குடும்பங்கள் காவிரிக் கரையில் பூ, மஞ்சள், விளக்குடன் ஆற்றுக்கு நன்றி சொல்கின்றன. கல்லணையில் அன்று பெரும் கூட்டம்.</p>` },
        { h: 'முக்கிய ஆண்டுகள்', html: `<ul class="heritage-time">
<li><b>சுமார் கி.பி. 2-ஆம் நூற்றாண்டு</b>: மரபுப்படி கரிகாலன் கல்லணையைக் கட்டுகிறான்.</li>
<li><b>1804</b>: கேப்டன் கால்டுவெல் அணையை உயர்த்துகிறார்.</li>
<li><b>1829</b>: ஆர்தர் காட்டன் காவிரிப் பணிக்கு வருகிறார்; "Grand Anicut" என்ற பெயர்.</li>
<li><b>1836 அளவில்</b>: முக்கொம்பு மேல் அணைக்கட்டு.</li>
<li><b>1847-1852</b>: கோதாவரியில் தவளேஸ்வரம் அணைக்கட்டு.</li>
<li><b>இன்று</b>: சாலைப் பாலத்துக்குக் கீழே பழைய கற்கள் இன்னும் வேலை செய்கின்றன.</li>
</ul>` }
      ],
      visit: [
        ['நேரம்', 'அணையும் கரையும் பகலில் எப்போதும் பார்க்கலாம்; அருகிலுள்ள பூங்காவுக்குச் சிறு கட்டணம் இருக்கலாம்.'],
        ['எப்போது போகலாம்', 'ஜூலை – செப்டம்பர், ஆற்றில் நீர் நிறைந்து ஓடும்போது. ஆடிப்பெருக்கு அன்று கூட்டம் அதிகம். கோடையில் ஆறு பெரும்பாலும் வறண்டிருக்கும்.'],
        ['பாதுகாப்பு', 'நீர் திறந்திருக்கும்போது ஆற்றில் இறங்க வேண்டாம்; நீரோட்டம் மிக வேகமானது.'],
        ['போகும் வழி', 'திருச்சியிலிருந்து சுமார் 15 கி.மீ. (நகரப் பேருந்து, டாக்ஸி); தஞ்சாவூரிலிருந்து சுமார் 45 கி.மீ.'],
        ['சேர்த்துப் பாருங்கள்', 'ஸ்ரீரங்கம், திருச்சி மலைக்கோட்டை, முக்கொம்பு, தஞ்சை பெரிய கோயில்.']
      ],
      faq: [
        ['கல்லணையைக் கட்டியது யார்?', 'மரபுப்படி கரிகால சோழன், சுமார் கி.பி. 2-ஆம் நூற்றாண்டில். அவன் காலத்துக் கல்வெட்டு இல்லை; பின்னாளைய சோழர் பதிவுகளும் நீண்ட மரபும் அவனைச் சொல்கின்றன.'],
        ['கல்லணையின் நீளம் என்ன?', 'சுமார் 329 மீட்டர் நீளம், 20 மீட்டர் அகலம், 5.4 மீட்டர் உயரம்.'],
        ['கல்லணை எங்கே உள்ளது?', 'தஞ்சாவூர் மாவட்டத்தில் காவிரி ஆற்றில், திருச்சியிலிருந்து சுமார் 15 கி.மீ.'],
        ['"கிராண்ட் அணைக்கட்டு" பெயர் வைத்தது யார்?', 'பிரிட்டிஷ் பொறியாளர் ஆர்தர் காட்டன், 1829-க்குப் பிறகு அணையை ஆய்வு செய்தபோது.']
      ],
      related: [['blog/ta/thanksgiving-pongal-harvest-festivals/', 'உலக அறுவடைத் திருவிழாக்களும் பொங்கலும்'], ['festivals/ta/pongal/', 'பொங்கல் 2027']],
      sources: SRC
    },

    te: {
      title: 'కల్లణై (గ్రాండ్ ఆనకట్ట) చరిత్ర: కరికాల చోళుడు, ఆర్థర్ కాటన్, ధవళేశ్వరం బంధం (Kallanai in Telugu)',
      h1: 'కల్లణై: ధవళేశ్వరం ఆనకట్టకు గురువైన రెండు వేల ఏళ్ళ రాతి ఆనకట్ట',
      desc: 'Kallanai Grand Anicut history in Telugu: కావేరిపై కరికాల చోళుడు కట్టాడని సంప్రదాయం చెప్పే కల్లణై. సుమారు 329 మీ. పొడవు, ఇసుకలో తానే కూరుకుపోయిన రాళ్ళు, ఆర్థర్ కాటన్ నేర్చుకున్న పాఠం, ధవళేశ్వరం ఆనకట్ట (1847-1852), ఎలా వెళ్ళాలి.',
      card: 'గోదావరి జిల్లాలు కాటన్‌ను దేవుడిలా తలచుకుంటాయి. ఆయన ఆ పాఠం నేర్చుకున్నది కావేరిపై ఈ రాతి ఆనకట్ట దగ్గర.',
      keywords: 'కల్లణై, గ్రాండ్ ఆనకట్ట, కరికాల చోళుడు, ఆర్థర్ కాటన్, ధవళేశ్వరం ఆనకట్ట చరిత్ర, kallanai dam in telugu, grand anicut history',
      place: 'కల్లణై (గ్రాండ్ ఆనకట్ట)',
      video_alt: 'కల్లణై చరిత్ర వీడియో',
      lede: 'గోదావరి జిల్లాల్లో సర్ ఆర్థర్ కాటన్ విగ్రహాలు ఊరూరా కనిపిస్తాయి. కరువు నేలను పచ్చగా మార్చిన ధవళేశ్వరం ఆనకట్ట ఆయనదే. కానీ ఇసుకపై పునాది వేయడం ఆయన ఎక్కడ నేర్చుకున్నారు? తమిళనాడులో కావేరి నదిపై, రెండు వేల ఏళ్ళ నాటిదని చెప్పే ఒక రాతి ఆనకట్ట దగ్గర. దాని పేరు కల్లణై.',
      key: [
        '<b>కట్టించినవారు:</b> సంప్రదాయం ప్రకారం కరికాల చోళుడు, సుమారు క్రీ.శ. 2వ శతాబ్దం. ఆయన కాలం నాటి శాసనం లేదు; తర్వాతి చోళ రికార్డులు, సంప్రదాయం ఆయనకే ఆపాదిస్తాయి.',
        '<b>పరిమాణం:</b> సుమారు 329 మీ. పొడవు, 20 మీ. వెడల్పు, 5.4 మీ. ఎత్తు. చెక్కని పెద్ద బండరాళ్ళు.',
        '<b>ఎక్కడ:</b> తిరుచ్చి నుంచి సుమారు 15 కి.మీ., తంజావూరు నుంచి సుమారు 45 కి.మీ.',
        '<b>పని:</b> నీటిని నిల్వ చేయడం కాదు; నదిని కొంచెం పైకి లేపి డెల్టా కాలువల్లోకి మళ్ళించడం (diversion weir).',
        '<b>తెలుగు బంధం:</b> ఇక్కడ నేర్చుకున్న పాఠంతో కాటన్ 1847-1852లో రాజమహేంద్రవరం దగ్గర ధవళేశ్వరం ఆనకట్ట కట్టారు.'
      ],
      sections: [
        { h: 'కాలిన కాలు, ఒక పేరు', html: `<p>సంగం కాలపు తమిళ కావ్యం <b>పట్టినప్పాలై</b>, యువరాజు కరికాలుడు శత్రువుల చెరలో "బోనులో పెరిగే పులిపిల్లలా" పెరిగాడని చెబుతుంది. తర్వాతి కథల ప్రకారం ఒక రాత్రి చెరసాలకు నిప్పు పెట్టారు; ఆయన మంటల గుండా తప్పించుకున్నాడు, కానీ కాలు కాలిపోయింది. తమిళంలో <b>కరి + కాల్ = కాలిన కాలు</b>. మరో అర్థం: <b>కరి</b> = ఏనుగు, <b>కాలన్</b> = యముడు, "ఏనుగులకు యముడు". రెండు వివరణలూ పాత వ్యాఖ్యాతల దగ్గర ఉన్నాయి.</p>
<p>తెలుగు నేలపై కూడా ఈ పేరు కొత్త కాదు. తర్వాతి కాలంలో రేనాటి చోళులు, తెలుగు చోడులు తమను కరికాలుని వంశీకులమని శాసనాల్లో చెప్పుకున్నారు.</p>` },
        { h: 'కావేరి ఎక్కడ చీలుతుంది? ఒక సులభమైన పటం', html: `<p>తిరుచ్చికి పడమర ముక్కొంబు దగ్గర కావేరి రెండుగా చీలుతుంది. ఉత్తర పాయ <b>కొల్లిడం</b>; దక్షిణ పాయ కావేరిగానే సాగుతుంది. మధ్యలో శ్రీరంగం ద్వీపం. వరదల్లో ఎక్కువ నీరు కొల్లిడం గుండా సముద్రంలోకి పోయేది. కల్లణై కావేరి పాయకు అడ్డంగా నిలబడి నీటిని లేపి, కావేరి, వెణ్ణారు, పుదు ఆరు (గ్రాండ్ ఆనకట్ట కాలువ) ద్వారా తంజావూరు డెల్టా పొలాలకు పంపుతుంది. మిగిలిన వరద కొల్లిడానికి వెళ్తుంది.</p>
${riverMap({ kaveri: 'కావేరి', mukkombu: 'ముక్కొంబు', kollidam: 'కొల్లిడం', srirangam: 'శ్రీరంగం', trichy: 'తిరుచ్చి', kallanai: 'కల్లణై', sea: 'సముద్రానికి →', kaveri2: 'కావేరి', vennaru: 'వెణ్ణారు', canal: 'పుదు ఆరు (కాలువ)', delta: 'తంజావూరు డెల్టా →' }, 'కావేరి, కొల్లిడం, కల్లణై: సులభమైన పటం', 'మా పటం, కొలతల ప్రకారం కాదు')}` },
        { h: 'ఇసుకపై గోడ: నదే పునాది తవ్వింది', html: `<p>నది అడుగున బండరాయి లేదు, కదిలే ఇసుక మాత్రమే. కట్టినవాళ్ళు చెక్కని పెద్ద బండరాళ్ళను నదిలోకి దొర్లించారు. ప్రవాహం రాయి కింది ఇసుకను కోసేసింది; రాయి కొంచెం కిందికి దిగింది. దానిపై మరో రాయి. మళ్ళీ దిగింది. ఇలా రాళ్ళు నదీ గర్భంలో లోతుగా కూరుకుపోయి, ఒకదానితో ఒకటి బిగుసుకున్నాయి. నది చేతే పునాది తవ్వించారు.</p>
${sinkingStone({ s1: '1. రాయి పడుతుంది', s2: '2. ఇసుక కోసుకుపోతుంది', s3: '3. రాళ్ళు బిగుసుకుంటాయి', c1: 'నీరు ప్రవహిస్తుంది', c2: 'రాయి కిందికి దిగుతుంది', c3: 'లోతైన, గట్టి పునాది' }, 'కల్లణై రాళ్ళు ఇసుకలో తానే కూరుకుపోయిన విధానం', 'మా వివరణ చిత్రం')}
<p>ఈరోజు మీరు నడిచే పై భాగం, రోడ్డు వంతెన, తూములు 19-20 శతాబ్దాల పని. పాత రాతి కేంద్రం వాటి కిందే ఉంది.</p>` },
        { h: 'బాగు చేయడానికి వచ్చి, విద్యార్థిగా వెళ్ళారు', html: `<p>1804లో బ్రిటిష్ ఇంజనీర్ కెప్టెన్ కాల్డ్‌వెల్ ఆనకట్ట పై రాళ్ళను సుమారు 69 సెం.మీ. పెంచారు. 1829లో యువ ఇంజనీర్ <b>ఆర్థర్ కాటన్</b> కావేరి పనుల బాధ్యత తీసుకున్నారు. కాలువల్లో చేరిన పూడికను తీయించి, ఈ పాత నిర్మాణాన్ని శ్రద్ధగా పరిశీలించారు. వదులు ఇసుకలో పునాది ఎలా వేయాలో తాము ఈ ఆనకట్టను చూసే నేర్చుకున్నామని ఆయన తర్వాత గుర్తు చేసుకున్నారు. దానికి ఆయన పెట్టిన పేరే <b>Grand Anicut</b>.</p>
<p>ఆ పాఠంతో ఆయన ముక్కొంబు వద్ద ఎగువ ఆనకట్ట, అణైక్కరై వద్ద దిగువ ఆనకట్ట కట్టారు. తర్వాత గోదావరికి వచ్చారు.</p>` },
        { h: 'ధవళేశ్వరం: కావేరి నుంచి గోదావరికి', html: `<p>1840లలో గోదావరి డెల్టా తీవ్రమైన కరువులతో అల్లాడింది. కాటన్ 1847లో రాజమహేంద్రవరం దగ్గర <b>ధవళేశ్వరం ఆనకట్ట</b> పని మొదలుపెట్టారు. అనారోగ్యంతో మధ్యలో వెళ్ళిపోయి 1850లో తిరిగి వచ్చి, 1852లో పూర్తి చేశారు. కావేరిపై కల్లణై లాగే, ఇదీ నదిని లేపి కాలువల్లోకి మళ్ళించే ఆనకట్ట. కరువు నేల పచ్చని డెల్టాగా మారింది. 1982లో దాని ఎగువన కట్టిన కొత్త బ్యారేజీకి ఆయన పేరే పెట్టారు: సర్ ఆర్థర్ కాటన్ బ్యారేజీ.</p>
<p>గోదావరి జిల్లాల రైతులు ఈనాటికీ కాటన్‌ను కృతజ్ఞతతో తలచుకుంటారు. ఆ కృతజ్ఞతకు మూలం కావేరి ఒడ్డున, కాలిన కాలు ఉన్న ఒక చోళ రాజు పేరుతో ఉన్న రాళ్ళలో ఉంది.</p>` },
        { h: 'ముఖ్యమైన సంవత్సరాలు', html: `<ul class="heritage-time">
<li><b>సుమారు క్రీ.శ. 2వ శతాబ్దం</b>: సంప్రదాయం ప్రకారం కరికాలుడు కల్లణై కట్టిస్తాడు.</li>
<li><b>1804</b>: కెప్టెన్ కాల్డ్‌వెల్ ఆనకట్టను పెంచుతారు.</li>
<li><b>1829</b>: ఆర్థర్ కాటన్ కావేరి పనులకు; "Grand Anicut" అనే పేరు.</li>
<li><b>1847-1852</b>: గోదావరిపై ధవళేశ్వరం ఆనకట్ట.</li>
<li><b>1982</b>: సర్ ఆర్థర్ కాటన్ బ్యారేజీ ప్రారంభం.</li>
<li><b>ఈరోజు</b>: రోడ్డు వంతెన కింద పాత రాళ్ళు ఇంకా పని చేస్తున్నాయి.</li>
</ul>` }
      ],
      visit: [
        ['సమయం', 'ఆనకట్ట, ఒడ్డు పగటిపూట ఎప్పుడైనా చూడవచ్చు; పక్కనున్న పార్కుకు చిన్న రుసుము ఉండవచ్చు.'],
        ['ఎప్పుడు వెళ్ళాలి', 'జూలై – సెప్టెంబర్, నది నిండుగా పారేటప్పుడు. వేసవిలో నది చాలా వరకు ఎండిపోయి ఉంటుంది.'],
        ['జాగ్రత్త', 'నీరు వదిలినప్పుడు నదిలోకి దిగవద్దు; ప్రవాహం చాలా వేగంగా ఉంటుంది.'],
        ['ఎలా వెళ్ళాలి', 'హైదరాబాద్ / విజయవాడ నుంచి తిరుచ్చికి రైలు లేదా విమానం. తిరుచ్చి నుంచి సుమారు 15 కి.మీ. (సిటీ బస్సు, టాక్సీ).'],
        ['కలిపి చూడండి', 'శ్రీరంగం, తిరుచ్చి రాక్‌ఫోర్ట్, ముక్కొంబు, తంజావూరు బృహదీశ్వర ఆలయం (45 కి.మీ.).']
      ],
      faq: [
        ['కల్లణై ఎవరు కట్టించారు?', 'సంప్రదాయం ప్రకారం కరికాల చోళుడు, సుమారు క్రీ.శ. 2వ శతాబ్దంలో. ఆయన కాలం నాటి శాసనం లేదు.'],
        ['కల్లణైకి ధవళేశ్వరం ఆనకట్టకు సంబంధం ఏమిటి?', 'ఇసుకపై పునాది వేయడం ఆర్థర్ కాటన్ కల్లణైని చూసి నేర్చుకున్నారు. అదే పాఠంతో 1847-1852లో ధవళేశ్వరం ఆనకట్ట కట్టారు.'],
        ['కల్లణై పొడవు ఎంత?', 'సుమారు 329 మీ. పొడవు, 20 మీ. వెడల్పు, 5.4 మీ. ఎత్తు.'],
        ['కల్లణై ఎక్కడ ఉంది?', 'తమిళనాడులో కావేరి నదిపై, తిరుచ్చి నుంచి సుమారు 15 కి.మీ.']
      ],
      related: [['blog/te/thanksgiving-pongal-harvest-festivals/', 'ప్రపంచ పంటల పండుగలు, సంక్రాంతి'], ['sankranti-rasi-phalalu-2027/te/', 'సంక్రాంతి రాశి ఫలాలు 2027']],
      sources: [...SRC, 'Andhra Pradesh Water Resources Department: Sir Arthur Cotton Barrage, Dowleswaram']
    },

    hi: {
      title: 'कल्लणै (ग्रैंड एनीकट): 2000 साल पुराना बाँध जो आज भी काम करता है | Kallanai dam in Hindi',
      h1: 'कल्लणै: रेत पर बना 2000 साल पुराना बाँध, जो आज भी खेत सींचता है',
      desc: 'Kallanai dam history in Hindi: कावेरी नदी पर परंपरा के अनुसार करिकाल चोल का बनवाया बाँध। लगभग 329 मीटर लंबा, रेत में अपने आप धँसे पत्थर, आर्थर कॉटन ने जो सीखा, गोदावरी का धवलेश्वरम बाँध, कब और कैसे जाएँ।',
      card: 'नदी से ही नींव खुदवाई: रेत पर टिका 2000 साल पुराना पत्थर का बाँध, जिससे एक अंग्रेज़ इंजीनियर ने सबक लिया।',
      keywords: 'कल्लणै बाँध, ग्रैंड एनीकट, दुनिया का सबसे पुराना बाँध, करिकाल चोल, kallanai dam in hindi, grand anicut history, कावेरी नदी बाँध',
      place: 'कल्लणै (ग्रैंड एनीकट)',
      video_alt: 'कल्लणै बाँध वीडियो',
      lede: 'बहती नदी के बीच, खिसकती रेत पर, बिना सीमेंट और बिना सरिया के दीवार कैसे खड़ी करें कि बाढ़ उसे बहा न ले जाए? तमिलनाडु में कावेरी नदी पर कल्लणै ने यही किया, और आज भी डेल्टा के खेतों तक पानी पहुँचा रहा है। इसे दुनिया की सबसे पुरानी जल-संरचनाओं में गिना जाता है जो अब भी इस्तेमाल में हैं।',
      key: [
        '<b>किसने बनवाया:</b> परंपरा के अनुसार चोल राजा करिकाल, लगभग दूसरी सदी ईस्वी। उनके समय का कोई शिलालेख नहीं; बाद के चोल रिकॉर्ड और परंपरा उन्हीं का नाम लेते हैं।',
        '<b>आकार:</b> लगभग 329 मीटर लंबा, 20 मीटर चौड़ा, 5.4 मीटर ऊँचा, बिना तराशे बड़े पत्थरों का।',
        '<b>कहाँ:</b> तिरुचिरापल्ली (त्रिची) से लगभग 15 किमी, तंजावुर से लगभग 45 किमी।',
        '<b>काम:</b> पानी जमा करना नहीं, बल्कि नदी का स्तर उठाकर उसे नहरों में मोड़ना (diversion weir)।',
        '<b>1829 के बाद:</b> अंग्रेज़ इंजीनियर आर्थर कॉटन ने इसका अध्ययन किया और नाम दिया "ग्रैंड एनीकट"।'
      ],
      sections: [
        { h: 'जले हुए पैर वाला राजा', html: `<p>संगम काल की तमिल कविता <b>पट्टिनप्पालै</b> बताती है कि युवा करिकाल को दुश्मनों ने क़ैद में रखा और वह "पिंजरे में पलते बाघ के बच्चे" की तरह बड़ा हुआ। बाद की कथाओं के अनुसार एक रात क़ैदख़ाने में आग लगा दी गई; वह आग से निकल भागा, पर उसका पैर जल गया। तमिल में <b>करि + काल = जला हुआ पैर</b>। एक और अर्थ भी बताया जाता है: <b>करि</b> = हाथी, <b>कालन</b> = यम, यानी "हाथियों का काल"।</p>
<p>वेण्णि के युद्ध में करिकाल ने चेर और पांड्य राजाओं को हराया। हारे हुए चेर राजा की पीठ पर घाव लगा, जिसे उस ज़माने में शर्म माना जाता था; उसने अन्न त्याग कर प्राण दे दिए। कवयित्री वेण्णि कुयत्तियार ने विजेता करिकाल से ही पूछा: "तुम्हारी जीत बड़ी है, पर क्या हारने वाला तुमसे बड़ा नहीं था?" युद्ध की कीर्ति एक गीत में ख़त्म हो जाती है; अन्न नदी से आता है।</p>` },
        { h: 'कावेरी कहाँ बँटती है? एक आसान नक़्शा', html: `<p>त्रिची के पश्चिम में मुक्कोंबु के पास कावेरी दो धाराओं में बँट जाती है। उत्तरी धारा <b>कोल्लिडम</b> कहलाती है, दक्षिणी धारा कावेरी ही रहती है, बीच में श्रीरंगम का द्वीप है। बाढ़ में ज़्यादातर पानी कोल्लिडम से होकर समुद्र में चला जाता था। कल्लणै कावेरी धारा के आर-पार खड़ा होकर पानी का स्तर उठाता है और उसे कावेरी, वेण्णारु और पुदु आरु (ग्रैंड एनीकट नहर) में भेजता है। बाक़ी बाढ़ का पानी कोल्लिडम में चला जाता है।</p>
${riverMap({ kaveri: 'कावेरी', mukkombu: 'मुक्कोंबु', kollidam: 'कोल्लिडम', srirangam: 'श्रीरंगम', trichy: 'त्रिची', kallanai: 'कल्लणै', sea: 'समुद्र की ओर →', kaveri2: 'कावेरी', vennaru: 'वेण्णारु', canal: 'पुदु आरु (नहर)', delta: 'तंजावुर डेल्टा →' }, 'कावेरी, कोल्लिडम और कल्लणै: आसान नक़्शा', 'हमारा नक़्शा, पैमाने पर नहीं')}` },
        { h: 'रेत पर दीवार: नदी ने ख़ुद नींव खोदी', html: `<p>नदी के नीचे चट्टान नहीं थी, सिर्फ़ बहती रेत। बनाने वालों ने बिना तराशे बड़े पत्थर नदी में लुढ़का दिए। धारा ने पत्थर के नीचे की रेत काट दी, पत्थर थोड़ा नीचे धँस गया। उसके ऊपर एक और पत्थर, वह भी धँसा। ऐसे पत्थर नदी की तली में गहरे धँसकर एक-दूसरे में फँस गए। नदी से ही नींव खुदवा ली गई।</p>
${sinkingStone({ s1: '1. पत्थर गिराया', s2: '2. रेत कटती है', s3: '3. पत्थर जकड़ जाते हैं', c1: 'पानी बहता है', c2: 'पत्थर नीचे धँसता है', c3: 'गहरी, मज़बूत नींव' }, 'कल्लणै के पत्थर रेत में अपने आप कैसे धँसे', 'हमारा समझाने वाला चित्र')}
<p>आज का कंक्रीट पानी से लड़ता है; कल्लणै पानी के साथ काम करता है। आज ऊपर जो सड़क-पुल और फाटक दिखते हैं, वे 19वीं-20वीं सदी का काम हैं। पुराना पत्थर का ढाँचा उनके नीचे है।</p>` },
        { h: 'मरम्मत करने आया, शिष्य बनकर गया', html: `<p>1804 में अंग्रेज़ सैन्य इंजीनियर कैप्टन कॉल्डवेल ने बाँध के पत्थर लगभग 69 सेमी ऊँचे किए। 1829 में युवा इंजीनियर <b>आर्थर कॉटन</b> को कावेरी के काम सौंपे गए। उन्होंने नहरों से गाद हटवाई और इस पुराने ढाँचे को ध्यान से परखा। बाद में उन्होंने याद किया कि ढीली रेत पर नींव डालना उन्होंने इसी बाँध से सीखा। उन्होंने ही इसे नाम दिया: <b>Grand Anicut</b>।</p>
<p>यही सबक लेकर उन्होंने 1847 से 1852 के बीच आंध्र प्रदेश में राजमहेंद्रवरम के पास गोदावरी पर <b>धवलेश्वरम एनीकट</b> बनाया। अकाल से जूझता गोदावरी डेल्टा हरा-भरा हो गया।</p>` },
        { h: 'आज भी चालू', html: `<p>हर साल (आम तौर पर 12 जून) जब मेट्टूर बाँध डेल्टा की सिंचाई के लिए खोला जाता है, तो वह पानी तंजावुर के खेतों तक पहुँचने से पहले कल्लणै से होकर गुज़रता है। शुरू में इस व्यवस्था से लगभग 69,000 एकड़ सिंचित होते थे; 20वीं सदी तक यह लगभग 10 लाख एकड़ तक फैल गई। इसीलिए तंजावुर को "तमिलनाडु का धान का कटोरा" कहते हैं।</p>
<p>तमिल महीने आडि की 18 तारीख़ (अगस्त की शुरुआत) को <b>आडि पेरुक्कु</b> मनाया जाता है: परिवार कावेरी के किनारे फूल, हल्दी और दीये लेकर नदी को धन्यवाद देते हैं।</p>` },
        { h: 'ज़रूरी तारीख़ें', html: `<ul class="heritage-time">
<li><b>लगभग दूसरी सदी ईस्वी</b>: परंपरा के अनुसार करिकाल कल्लणै बनवाते हैं।</li>
<li><b>1804</b>: कैप्टन कॉल्डवेल बाँध ऊँचा करते हैं।</li>
<li><b>1829</b>: आर्थर कॉटन कावेरी के काम पर; नाम "Grand Anicut"।</li>
<li><b>1847-1852</b>: गोदावरी पर धवलेश्वरम एनीकट।</li>
<li><b>आज</b>: सड़क-पुल के नीचे पुराने पत्थर अब भी काम कर रहे हैं।</li>
</ul>` }
      ],
      visit: [
        ['समय', 'बाँध और किनारा दिन में कभी भी देख सकते हैं; पास के पार्क का छोटा शुल्क हो सकता है।'],
        ['कब जाएँ', 'जुलाई से सितंबर, जब नदी भरकर बहती है। गर्मियों में नदी अक्सर सूखी रहती है।'],
        ['सावधानी', 'पानी छोड़ा गया हो तो नदी में न उतरें; धारा बहुत तेज़ होती है।'],
        ['कैसे पहुँचें', 'दिल्ली / मुंबई से तिरुचिरापल्ली (त्रिची) तक उड़ान या ट्रेन। त्रिची से लगभग 15 किमी (सिटी बस, टैक्सी)।'],
        ['साथ में देखें', 'श्रीरंगम मंदिर, त्रिची का रॉकफ़ोर्ट, और 45 किमी दूर तंजावुर का बृहदेश्वर मंदिर।']
      ],
      faq: [
        ['कल्लणै बाँध किसने बनवाया?', 'परंपरा के अनुसार चोल राजा करिकाल ने, लगभग दूसरी सदी ईस्वी में। उनके समय का कोई शिलालेख नहीं है।'],
        ['क्या कल्लणै दुनिया का सबसे पुराना बाँध है?', 'इसे दुनिया की सबसे पुरानी उन जल-संरचनाओं में गिना जाता है जो आज भी इस्तेमाल में हैं। "सबसे पुराना" कहना मुश्किल है, क्योंकि तारीख़ परंपरा पर टिकी है।'],
        ['कल्लणै कितना लंबा है?', 'लगभग 329 मीटर लंबा, 20 मीटर चौड़ा और 5.4 मीटर ऊँचा।'],
        ['कल्लणै कहाँ है?', 'तमिलनाडु में कावेरी नदी पर, तिरुचिरापल्ली से लगभग 15 किमी।']
      ],
      related: [['makar-sankranti-rashifal-2027/hi/', 'मकर संक्रांति राशिफल 2027']],
      sources: SRC
    },

    en: {
      title: 'Kallanai (Grand Anicut): the 2,000-year-old dam built on sand that still works',
      h1: 'Kallanai: the stone dam that taught a British engineer to build on sand',
      desc: 'The Kallanai or Grand Anicut on the Kaveri, explained: credited by tradition to Karikala Chola (c. 2nd century CE), about 329 m long, boulders that sank into the riverbed to make their own foundation, Arthur Cotton and the Godavari, Aadi Perukku, and how to visit from Tiruchirappalli.',
      card: 'Boulders that dug their own foundation, a king named for a burnt leg, and the engineer who came to repair it and left as its student.',
      keywords: 'Kallanai, Grand Anicut, Kallanai dam history, Karikala Chola, oldest dam in India still in use, Arthur Cotton Grand Anicut, Kallanai how to reach',
      place: 'Kallanai (Grand Anicut)',
      video_alt: 'Kallanai film',
      lede: 'Imagine building a wall across a powerful river, on shifting sand, with no cement, no steel and no machines. On the Kaveri in Tamil Nadu someone did exactly that, and the structure still sends water to the fields of the delta today. Tradition credits it to a Chola king with a burnt leg. A British engineer who came to repair it in the 1800s left as its student.',
      key: [
        '<b>Built by:</b> by tradition, Karikala Chola, around the 2nd century CE. No inscription from his own time survives; later Chola-era records and long tradition credit him.',
        '<b>Size:</b> about 329 m long, 20 m wide and 5.4 m high, of large unhewn stones.',
        '<b>Where:</b> about 15 km from Tiruchirappalli and 45 km from Thanjavur.',
        '<b>What it does:</b> it does not store water; it is a diversion weir that raises the river just enough to send it into the delta canals.',
        '<b>After 1829:</b> engineer Arthur Cotton studied it, gave it the name "Grand Anicut", and used its lesson on the Godavari.'
      ],
      sections: [
        { h: 'A tiger cub in a cage', html: `<p>The Sangam-age Tamil poem <b>Pattinappalai</b> says the young Karikala was held captive by his enemies and grew up "like a tiger cub in a cage". Later stories add that one night the prison was set on fire and he escaped through the flames with a charred leg: <b>kari + kaal</b>, "charred leg", in Tamil. Another old reading takes <b>kari</b> as elephant and <b>kaalan</b> as death: "death to elephants". Both explanations have been offered for centuries.</p>
<p>At the battle of Venni, near Thanjavur, Karikala defeated the Chera and Pandya kings and their allies. The Chera king, wounded in the back, a disgrace for a warrior of that age, starved himself to death facing north. The woman poet <b>Venni Kuyathiyar</b> then sang to the victor himself: your victory is great, but was the man you defeated not greater? (Purananuru 66). Glory ends in a song. Rice comes from the river.</p>` },
        { h: 'Where the Kaveri splits: a simple map', html: `<p>West of Tiruchirappalli, at Mukkombu, the Kaveri splits in two. The northern branch is the <b>Kollidam</b> (Coleroon); the southern branch remains the Kaveri; between them lies the island of Srirangam. In floods most of the water used to rush down the Kollidam to the sea. The Kallanai stands across the Kaveri branch, raises the water and sends it into the Kaveri, Vennaru and Puthu Aru (Grand Anicut canal) to irrigate the delta, while surplus floodwater escapes to the Kollidam.</p>
${riverMap({ kaveri: 'Kaveri', mukkombu: 'Mukkombu', kollidam: 'Kollidam', srirangam: 'Srirangam', trichy: 'Tiruchirappalli', kallanai: 'Kallanai', sea: 'to the sea →', kaveri2: 'Kaveri', vennaru: 'Vennaru', canal: 'Puthu Aru (canal)', delta: 'Thanjavur delta →' }, 'The Kaveri, the Kollidam and the Kallanai: a simple map', 'our own schematic, not to scale')}` },
        { h: 'A wall on sand: the river dug its own foundation', html: `<p>There is no bedrock under the river here, only moving sand. The builders rolled large unhewn boulders into the stream. The current scoured the sand from under each stone and it sank a little; another stone went on top, and that sank too. Over time the stones worked their way deep into the riverbed and locked together. In effect the river dug its own foundation.</p>
${sinkingStone({ s1: '1. Boulder placed', s2: '2. Sand scoured', s3: '3. Stones lock', c1: 'Water flows over', c2: 'The stone sinks', c3: 'A deep, locked base' }, 'How the Kallanai boulders sank into the sand', 'our own explainer drawing')}
<p>Modern concrete fights the water; the Kallanai works with it. The road bridge, sluices and masonry you walk on today are largely 19th- and 20th-century work; the ancient stone core lies beneath.</p>` },
        { h: 'He came to repair it and left as its student', html: `<p>In 1804 Captain Caldwell, a British military engineer, raised the crest by about 69 cm. In 1829 a young engineer, <b>Arthur Cotton</b>, took charge of the Kaveri works, cleared the silt that was choking the canals and studied the old structure closely. He later recalled that it was from this ancient work that his team learned how to lay foundations in loose sand. He gave it the name the world uses today: the <b>Grand Anicut</b>.</p>
<p>He applied the lesson at the Upper Anicut at Mukkombu and the Lower Anicut at Anaikarai, and then on the Godavari, where his <b>Dowleswaram anicut</b> near Rajahmundry (1847–1852) turned a famine-struck delta green. People in the Godavari districts still honour him; the roots of that gratitude run back to the Kaveri.</p>` },
        { h: 'Still working', html: `<p>Every year, usually on 12 June, the Mettur dam is opened for delta irrigation, and before that water reaches the fields of Thanjavur it flows over the Kallanai. The ancient system irrigated about 69,000 acres; by the 20th century the network had grown to about a million acres, which is why Thanjavur is called the rice bowl of Tamil Nadu.</p>
<p>On the 18th day of the Tamil month of Aadi (early August) comes <b>Aadi Perukku</b>, the festival of the rising river, when families gather on the Kaveri's banks with flowers, turmeric and lamps to thank the river.</p>` },
        { h: 'Key dates', html: `<ul class="heritage-time">
<li><b>c. 2nd century CE</b>: by tradition, Karikala Chola builds the Kallanai.</li>
<li><b>1804</b>: Captain Caldwell raises the crest.</li>
<li><b>1829</b>: Arthur Cotton takes charge of the Kaveri works; the name "Grand Anicut".</li>
<li><b>1830s</b>: Upper Anicut (Mukkombu) and Lower Anicut (Anaikarai).</li>
<li><b>1847–1852</b>: Dowleswaram anicut on the Godavari.</li>
<li><b>Today</b>: the old stones still work beneath a road bridge.</li>
</ul>` }
      ],
      visit: [
        ['Hours', 'The dam and riverbank can be seen any time in daylight; the adjoining park may charge a small fee.'],
        ['Best time', 'July to September, when the river runs full. In summer the river is often nearly dry.'],
        ['Safety', 'Do not step into the river when water has been released; the current is very strong.'],
        ['Getting there', 'About 15 km from Tiruchirappalli (city buses and taxis); Tiruchirappalli has an international airport and a major railway junction.'],
        ['Combine with', 'Srirangam, the Rockfort Temple in Tiruchirappalli, Mukkombu, and the Thanjavur Big Temple (about 45 km).']
      ],
      faq: [
        ['Who built the Kallanai?', 'Tradition credits the Chola king Karikala, around the 2nd century CE. No inscription from his own time survives.'],
        ['Is the Kallanai the oldest dam in the world?', 'It is counted among the oldest water-diversion structures in the world that are still in use. Its exact age rests on tradition, so "oldest" is hard to prove.'],
        ['How long is the Kallanai?', 'About 329 m long, 20 m wide and 5.4 m high.'],
        ['Why is it called the Grand Anicut?', 'Arthur Cotton gave it that name after studying it from 1829; "anicut" comes from the Tamil anaikattu, a dam or weir.']
      ],
      related: [['blog/en/thanksgiving-pongal-harvest-festivals/', 'Thanksgiving, Pongal and the world\'s harvest festivals']],
      sources: SRC
    }
  }
};
