// Written guide shown under each free tool (birth chart, porutham, panchangam), so the page explains
// what the tool does and how to read it. Added Dec 2026: these pages had under 200 characters of text.
export default {
  more: 'Read more',
  faq: 'Common questions',
  chart: {
    h: 'How this free jathagam (birth chart) works',
    p: [
      'Enter the date, time and place of birth and RasiVani draws your jathagam in seconds: the rasi chart (where each planet stood among the 12 signs), the navamsa (D9) chart used for marriage and inner strength, your Moon sign (rasi), birth star (nakshatra and pada), lagnam (ascendant) and the Vimshottari dasha periods for your whole life.',
      'All positions are sidereal and use the Lahiri (Chitrapaksha) ayanamsa, the same standard followed by the Indian government calendar and most panchangams. You can see the chart in the South Indian, North Indian or East Indian style; the planets are the same, only the drawing changes.',
      'The birth time matters most for the lagnam, which moves to the next sign about every two hours. If the time is only roughly known, the rasi and nakshatra are usually still right, but the lagnam and house positions may change. Your details are calculated in your own browser and are not stored by us.'
    ],
    faq: [
      ['What is the difference between rasi and lagnam?', 'Rasi is the sign the Moon was in at birth; it is used for daily rasi palan and for matching. Lagnam is the sign rising in the east at that moment; it sets the order of the 12 houses in your chart.'],
      ['Why does my chart differ from a Western horoscope?', 'Western astrology uses the tropical zodiac, which today runs about 24 degrees ahead of the sidereal zodiac used in India. So the Sun in your Indian chart usually sits one sign earlier than your Western sun sign, and Indian astrology gives most weight to the Moon sign (rasi), not the Sun sign.']
    ],
    links: ['jathagam-guide', 'nakshatras', 'dasha-bhukti']
  },
  match: {
    h: 'How marriage porutham is checked',
    p: [
      'This tool compares the birth stars (nakshatras) and Moon signs of the bride and groom using the ten traditional South Indian poruthams: Dina, Gana, Mahendra, Stree Deergha, Yoni, Rasi, Rasi Adhipati, Vasya, Rajju and Vedha. Each one looks at a different part of married life, such as health, temperament, children, mutual attraction and long life together.',
      'You can enter full birth details, or just pick each person’s birth star if that is all you know. Rajju and Vedha are shown as essential, as most astrologers treat them: a match without Rajju is usually not taken forward even when the total is high.',
      'North Indian families often use the Ashtakoota (36 guna) method instead. It works from the same birth stars but counts points differently, so the two scores are not the same scale. A porutham result is a traditional guide for the families’ conversation, not a guarantee; many families also look at the full charts and dosha checks before deciding.'
    ],
    faq: [
      ['How many poruthams are needed for marriage?', 'Many families look for at least 6 or 7 of the 10, with Rajju present. Local custom varies, and some communities give extra weight to Gana, Rasi or Yoni.'],
      ['Can I check porutham with only names?', 'Name-letter matching is a later folk method. The ten poruthams need each person’s birth star, which comes from the date, time and place of birth.']
    ],
    links: ['ten-poruthams', 'rajju-vedha', 'nakshatras']
  },
  panch: {
    h: 'What today’s panchangam shows',
    p: [
      'The panchangam (“five limbs”) gives five things for any day: tithi (lunar day), vara (weekday), nakshatra (the Moon’s star), yoga and karana. Together they are used to choose good times for ceremonies, travel, buying and starting new work.',
      'RasiVani calculates the panchangam for the city you choose, because sunrise, sunset and every daily period depend on where you are. Rahu kalam, Yamagandam and Gulikai are each one eighth of the time between sunrise and sunset, so they shift by city and by season rather than being fixed clock times.',
      'You will also see which rasi has Chandrashtamam today: the two or so days each month when the Moon passes through the eighth sign from your own rasi, traditionally a time to avoid big decisions.'
    ],
    faq: [
      ['Why is my Rahu kalam different from a printed calendar?', 'Printed calendars often use 6 AM sunrise or one city for the whole state. This page uses the real sunrise and sunset for your chosen place and date.'],
      ['Which tithi is shown for the day?', 'The tithi running at sunrise is the one that names the day in most traditions; the page also shows when it ends.']
    ],
    links: ['panchangam-basics', 'rahu-kalam', 'chandrashtamam']
  }
};
