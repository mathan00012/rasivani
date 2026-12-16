// Guru and Sani peyarchi (transit) pages, English text. Built by tools/peyarchi.mjs.
export default {
  name: { jupiter: 'Guru Peyarchi', saturn: 'Sani Peyarchi' },
  alt: { jupiter: 'Jupiter transit', saturn: 'Saturn transit' },
  hub_title: '{name} {year} ({alt}): palan for all 12 rasis',
  hub_h1: '{name} {year}: palan for all 12 rasis',
  hub_desc: '{name} {year}: {planet} moves from {from} to {to} on {date}. What it means for each of the 12 Moon signs, with dates and remedies.',
  hub_lede: '{planet} moves from {from} to {to} on {date}. Find your Moon sign (rasi) below to see which house it now crosses for you and what that brings.',
  col: ['Rasi', 'House: before → after', 'Result'],
  title: '{name} {year} {rasi} rasi palan',
  h1: '{name} {year}: {rasi} rasi palan',
  desc: '{name} {year} for {rasi} rasi: {planet} moves from your {hb} house to your {ha} house on {date}. What changes, good and careful areas, and remedies.',
  lede: 'On {date}, {planet} leaves {from} and enters {to}. For {rasi} rasi, that moves it from your {hb} house to your {ha} house.',
  verdict_h: 'Is this transit good for {rasi}?',
  verdict: { good: 'A favourable change', mixed: 'A mixed change', hard: 'A period to be careful' },
  better: 'This is better than the last period.', worse: 'This is harder than the last period.', same: 'The tone stays much the same as before.',
  before_h: 'Until now: {planet} in your {n} house', after_h: 'From {date}: {planet} in your {n} house',
  dates_h: 'Key dates', remedy_h: 'Remedies for this period',
  back_line: '{planet} turns back into {back} on {bdate}, then enters {to} again on {again}.',
  next_line: '{planet} moves on to {next} on {ndate}.',
  faq_h: 'Questions people ask',
  faq: [
    ['When is {name} {year}?', '{planet} enters {to} on {date}, by the Thirukanitha (Drik) panchangam with Lahiri ayanamsa. Vakya panchangam dates can differ.'],
    ['Is {name} {year} good for {rasi} rasi?', '{verdict}. {planet} moves to your {ha} house. {after}'],
    ['What remedy should {rasi} rasi do?', '{remedy}']
  ],
  other: '{name} {year} for other rasis', yearly: 'Full 2027 rasi palan for {rasi}', hub_link: '{name} {year}: all 12 rasis',
  cta_chart: 'Make your free jathagam', cta_report: 'Get your personal 12-month report'
};
