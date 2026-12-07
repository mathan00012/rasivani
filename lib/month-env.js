// Loads the browser report engine on the server for the monthly "month ahead" email.
// Order matters: the shim first, js/rt/<lang>.js before js/rt4.js.
import './window-shim.js';
import '../js/i18n.js';
import '../js/astro.js';
import '../js/report.js';
import '../js/report-text.js';
import '../js/report-plus.js';
import '../js/rt/en.js';
import '../js/rt/hi.js';
import '../js/rt/ta.js';
import '../js/rt/te.js';
import '../js/rt/kn.js';
import '../js/rt/ml.js';
import '../js/rt/mr.js';
import '../js/rt/bn.js';
import '../js/rt/gu.js';
import '../js/rt/or.js';
import '../js/rt4.js';
import '../js/month-ahead.js';

export const MonthAhead = globalThis.MonthAhead;
