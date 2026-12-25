// Choghadiya explainer with full day and night tables. Added 25 Dec 2026: "aaj ka choghadiya" is one of the
// biggest Hindi panchang searches and the site only mentioned the word on its Rahu kalam pages.
// Maths: day (sunrise to sunset) and night (sunset to next sunrise) are each split into 8 equal parts. Each part
// carries a planet: Udveg = Sun, Char = Venus, Labh = Mercury, Amrit = Moon, Kaal = Saturn, Shubh = Jupiter,
// Rog = Mars. By day the first part is the weekday lord and the rest follow Sun, Venus, Mercury, Moon, Saturn,
// Jupiter, Mars (the hora order); the 8th part repeats the 1st. By night the first part is 5 places on in that
// order (Sunday night starts with Shubh) and the parts step back 2 places each time.
const CYCLE = ['udveg', 'char', 'labh', 'amrit', 'kaal', 'shubh', 'rog'];
const START = [0, 3, 6, 2, 5, 1, 4]; // weekday lord's place in CYCLE, Sunday first
const dayRow = (d) => Array.from({ length: 8 }, (_, i) => CYCLE[(START[d] + i) % 7]);
const nightRow = (d) => Array.from({ length: 8 }, (_, i) => CYCLE[(((START[d] + 5 - 2 * i) % 7) + 7) % 7]);
const NAME = {
  hi: { udveg: 'उद्वेग', char: 'चर', labh: 'लाभ', amrit: 'अमृत', kaal: 'काल', shubh: 'शुभ', rog: 'रोग' },
  en: { udveg: 'Udveg', char: 'Char', labh: 'Labh', amrit: 'Amrit', kaal: 'Kaal', shubh: 'Shubh', rog: 'Rog' }
};
const DAYS = { hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'], en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] };
const GOOD = ['amrit', 'shubh', 'labh'];
const DAY_T = ['06:00', '07:30', '09:00', '10:30', '12:00', '13:30', '15:00', '16:30'];
const NIGHT_T = ['18:00', '19:30', '21:00', '22:30', '00:00', '01:30', '03:00', '04:30'];
const cell = (l, k) => (GOOD.includes(k) ? `<td><strong>${NAME[l][k]}</strong></td>` : `<td>${NAME[l][k]}</td>`);
const grid = (l, night) => {
  const T = night ? NIGHT_T : DAY_T;
  const rows = T.map((t, i) => `<tr><th scope="row">${t}</th>${DAYS[l].map((_, d) => cell(l, (night ? nightRow(d) : dayRow(d))[i])).join('')}</tr>`);
  const head = l === 'hi' ? 'शुरू*' : 'Starts*';
  return `<div class="table-wrap grid7"><table><thead><tr><th scope="col">${head}</th>${DAYS[l].map((d) => `<th scope="col">${d.slice(0, l === 'hi' ? 10 : 3)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`;
};

export default {
  slug: 'choghadiya', publish: '2026-12-25', tool: 'kalam', video: { ta: '', te: '', en: '' },
  text: {
    hi: {
      title: 'चौघड़िया क्या है? आज का चौघड़िया, दिन और रात की पूरी तालिका (Choghadiya)',
      h1: 'चौघड़िया: दिन और रात के 8-8 मुहूर्त',
      desc: 'Choghadiya in Hindi: दिन और रात को 8-8 बराबर भागों में बाँटकर बना मुहूर्त। अमृत, शुभ, लाभ अच्छे; चर यात्रा के लिए; उद्वेग, रोग, काल टालें। सातों वारों की दिन और रात की पूरी चौघड़िया तालिका और गणना का तरीका।',
      lede: 'गुजरात और उत्तर भारत में दुकान खोलनी हो, गाड़ी लेनी हो या यात्रा पर निकलना हो, लोग पहले चौघड़िया देखते हैं। "चौ" यानी चार और "घड़ी" यानी 24 मिनट: हर चौघड़िया लगभग चार घड़ी, यानी करीब डेढ़ घंटे का होता है।',
      keywords: 'चौघड़िया, आज का चौघड़िया, choghadiya today, दिन का चौघड़िया, रात का चौघड़िया, अमृत चौघड़िया, शुभ चौघड़िया, लाभ चौघड़िया',
      key: ['दिन (सूर्योदय से सूर्यास्त) के 8 और रात (सूर्यास्त से अगले सूर्योदय) के 8 चौघड़िया।', 'अमृत, शुभ, लाभ: शुभ। चर: यात्रा और चलते कामों के लिए ठीक। उद्वेग, रोग, काल: टाले जाते हैं।', 'हर चौघड़िया एक ग्रह का: उद्वेग सूर्य, चर शुक्र, लाभ बुध, अमृत चंद्र, काल शनि, शुभ गुरु, रोग मंगल।', 'दिन का पहला चौघड़िया वार के स्वामी का होता है; 8वाँ फिर वही।'],
      sections: [
        { h: 'दिन का चौघड़िया (वार अनुसार)', html: `${grid('hi', false)}<p class="note">* सूर्योदय 6:00 और सूर्यास्त 18:00 मानकर, हर भाग डेढ़ घंटा। मोटे अक्षर = अमृत, शुभ, लाभ। असली समय आपके शहर के सूर्योदय और सूर्यास्त से बदलता है; सर्दियों में दिन के भाग डेढ़ घंटे से छोटे होते हैं।</p>` },
        { h: 'रात का चौघड़िया (वार अनुसार)', html: `${grid('hi', true)}<p class="note">* सूर्यास्त 18:00 से अगले सूर्योदय 6:00 तक। "रविवार" कॉलम यानी रविवार की शाम से सोमवार की सुबह तक।</p>` },
        { h: 'चौघड़िया कैसे निकालें?', html: '<p>उस दिन का स्थानीय सूर्योदय और सूर्यास्त लें। दिन की अवधि को 8 से भाग दें: यही एक चौघड़िया की लंबाई है। पहला चौघड़िया वार के स्वामी का है (रविवार सूर्य = उद्वेग, सोमवार चंद्र = अमृत, मंगलवार मंगल = रोग, बुधवार बुध = लाभ, गुरुवार गुरु = शुभ, शुक्रवार शुक्र = चर, शनिवार शनि = काल)। इसके बाद क्रम चलता है: उद्वेग, चर, लाभ, अमृत, काल, शुभ, रोग। यह वही ग्रह क्रम है जो <a href="learn/hi/hora/">होरा</a> में है।</p><p>रात के लिए सूर्यास्त से अगले सूर्योदय की अवधि को 8 से भाग दें। रात का पहला चौघड़िया दिन के पहले से 5 स्थान आगे होता है (रविवार की रात शुभ से शुरू), और फिर हर बार 2 स्थान पीछे जाता है: शुभ, अमृत, चर, रोग, काल, लाभ, उद्वेग।</p>' },
        { h: 'किस चौघड़िया में क्या करें? (परंपरा)', html: '<ul><li><strong>अमृत (चंद्र):</strong> हर शुभ काम के लिए सबसे अच्छा माना जाता है।</li><li><strong>शुभ (गुरु):</strong> विवाह, पूजा, गृह प्रवेश, पढ़ाई की शुरुआत।</li><li><strong>लाभ (बुध):</strong> व्यापार, खरीदारी, नई दुकान, पढ़ाई।</li><li><strong>चर (शुक्र):</strong> यात्रा, वाहन, घूमने-फिरने वाले काम।</li><li><strong>उद्वेग (सूर्य):</strong> सरकारी काम चल जाते हैं, बाकी नए काम टाले जाते हैं।</li><li><strong>रोग (मंगल):</strong> विवाद, बीमारी से जुड़ी परेशानी की आशंका; शुभ काम नहीं।</li><li><strong>काल (शनि):</strong> नए काम के लिए अशुभ; मेहनत वाले काम चल सकते हैं।</li></ul><p>चौघड़िया का समय गणित है; उसके फल परंपरागत आस्था हैं। बहुत लोग शुभ चौघड़िया को भी राहु काल के साथ मिलाकर देखते हैं: <a href="blog/hi/rahu-kalam/">राहु काल</a> · <a href="learn/hi/gulikai-kalam/">गुलिक काल</a>।</p>' }
      ],
      faq: [
        ['आज का चौघड़िया कैसे देखें?', 'ऊपर की तालिका में आज के वार वाला कॉलम देखें। सटीक समय के लिए RasiVani के राहु काल पेज से अपने शहर का सूर्योदय और सूर्यास्त लें और दिन को 8 भागों में बाँटें।'],
        ['सबसे शुभ चौघड़िया कौन सा है?', 'परंपरा में अमृत सबसे शुभ, फिर शुभ और लाभ। चर यात्रा के लिए अच्छा माना जाता है।'],
        ['चौघड़िया और होरा में क्या अंतर है?', 'होरा दिन को 12 भागों में बाँटती है (लगभग 1 घंटा), चौघड़िया 8 भागों में (लगभग डेढ़ घंटा)। दोनों में ग्रहों का क्रम एक ही है।'],
        ['क्या काल चौघड़िया में खरीदारी नहीं करनी चाहिए?', 'परंपरा में काल, रोग और उद्वेग में नए काम और बड़ी खरीदारी टाली जाती है। यह आस्था की बात है।']
      ],
      sources: ['पारंपरिक पंचांग चौघड़िया तालिकाएँ (गुजरात और उत्तर भारत)', 'ग्रह क्रम: Surya Siddhanta और होरा पद्धति', 'सूर्योदय-सूर्यास्त: NOAA solar calculator method (Meeus, Astronomical Algorithms)'],
      cta: 'अपने शहर का सूर्योदय और सूर्यास्त'
    },
    en: {
      title: 'What is Choghadiya? Today\'s choghadiya, full day and night tables',
      h1: 'Choghadiya: 8 time slots by day, 8 by night',
      desc: 'Choghadiya explained: day and night are each split into 8 equal parts. Amrit, Shubh and Labh are good, Char suits travel, and Udveg, Rog and Kaal are avoided. Full day and night choghadiya tables for all 7 weekdays and how to work them out.',
      lede: 'In Gujarat and North India, people check the choghadiya before opening a shop, buying a vehicle or setting out on a trip. "Chau" is four and a "ghadi" is 24 minutes, so each choghadiya is about four ghadis, roughly an hour and a half.',
      keywords: 'choghadiya today, choghadiya meaning, day choghadiya, night choghadiya, amrit choghadiya, shubh choghadiya, labh choghadiya',
      key: ['8 choghadiyas by day (sunrise to sunset) and 8 by night (sunset to next sunrise).', 'Amrit, Shubh, Labh: good. Char: fine for travel. Udveg, Rog, Kaal: avoided.', 'Each belongs to a planet: Udveg Sun, Char Venus, Labh Mercury, Amrit Moon, Kaal Saturn, Shubh Jupiter, Rog Mars.', 'The first one of the day belongs to the weekday lord, and the 8th repeats it.'],
      sections: [
        { h: 'Day choghadiya by weekday', html: `${grid('en', false)}<p class="note">* Assumes sunrise at 6:00 and sunset at 18:00, so each slot is 1½ hours. Bold = Amrit, Shubh, Labh. Real times move with your city\'s sunrise and sunset; in winter the day slots are shorter than 1½ hours.</p>` },
        { h: 'Night choghadiya by weekday', html: `${grid('en', true)}<p class="note">* From sunset 18:00 to next sunrise 6:00. The "Sun" column runs from Sunday evening to Monday morning.</p>` },
        { h: 'How to work out the choghadiya', html: '<p>Take the local sunrise and sunset for the day and divide the daytime by 8: that is one choghadiya. The first belongs to the weekday lord (Sunday Sun = Udveg, Monday Moon = Amrit, Tuesday Mars = Rog, Wednesday Mercury = Labh, Thursday Jupiter = Shubh, Friday Venus = Char, Saturday Saturn = Kaal). Then the order runs Udveg, Char, Labh, Amrit, Kaal, Shubh, Rog, the same planet order as the <a href="learn/en/hora/">hora</a>.</p><p>For the night, divide sunset to next sunrise by 8. The first night slot is 5 places on from the day\'s first (Sunday night starts with Shubh), and each slot after it steps back 2 places: Shubh, Amrit, Char, Rog, Kaal, Labh, Udveg.</p>' },
        { h: 'What each choghadiya is used for (tradition)', html: '<ul><li><strong>Amrit (Moon):</strong> best for any good work.</li><li><strong>Shubh (Jupiter):</strong> weddings, puja, house-warming, starting studies.</li><li><strong>Labh (Mercury):</strong> trade, shopping, opening a shop, study.</li><li><strong>Char (Venus):</strong> travel, vehicles, work on the move.</li><li><strong>Udveg (Sun):</strong> government work is fine; other new work is put off.</li><li><strong>Rog (Mars):</strong> linked with quarrels and illness; no auspicious work.</li><li><strong>Kaal (Saturn):</strong> avoided for beginnings; hard physical work is fine.</li></ul><p>The timing is arithmetic; the meanings are tradition. Many people check a good choghadiya against <a href="blog/en/rahu-kalam/">Rahu kalam</a> too.</p>' }
      ],
      faq: [
        ['How do I find today\'s choghadiya?', 'Read today\'s weekday column in the tables. For exact times, take your city\'s sunrise and sunset from the RasiVani Rahu kalam page and split the day into 8 parts.'],
        ['Which choghadiya is the best?', 'Tradition ranks Amrit highest, then Shubh and Labh. Char is considered good for travel.'],
        ['How is choghadiya different from hora?', 'Hora splits the day into 12 parts (about an hour each), choghadiya into 8 (about 1½ hours). Both use the same planet order.'],
        ['Should I avoid shopping in Kaal choghadiya?', 'By tradition, new work and big purchases are put off in Kaal, Rog and Udveg. It is a matter of belief.']
      ],
      sources: ['Traditional panchang choghadiya tables (Gujarat and North India)', 'Planet order: Surya Siddhanta and the hora system', 'Sunrise and sunset: NOAA solar calculator method (Meeus, Astronomical Algorithms)'],
      cta: 'Sunrise and sunset in your city'
    }
  }
};
