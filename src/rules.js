// Made by script-change/make-rules.js from Code.gs. Do not change it here.
const Rules = (() => {
'use strict';
const CATLIST = [
  ['others', 'Others', 0, ''],
  ['rent', 'Rent and maintenance', 1, 'rent,society,society maintenance,society charge,flat maintenance'],
  ['help', 'House help', 1, 'maid,cook,gardener,mali,bai,driver,maid salary,cook salary,driver salary,househelp,house help,nanny'],
  ['family', 'Parents and family', 0, 'mom,mummy,mum,maa,dad,papa,parent,dadi,dada,nani,nana,grandparent,sister,didi,family function,puja,pooja,wedding'],
  ['grocery', 'Grocery', 0, 'grocery,groceries,ration,vegetable,veggie,sabzi,sabji,fruit,milk,doodh,curd,dahi,paneer,butter,ghee,cheese,bread,egg,atta,flour,rice,dal,sugar,salt,oil,masala,spice,mango,banana,apple,orange,grape,papaya,watermelon,coconut,lemon,berries,strawberry,strawberries,blueberries,onion,potato,potatoes,tomato,tomatoes,dry fruit,almond,cashew,tea powder,coffee powder,biscuit,blinkit,zepto,instamart,swiggy instamart,bigbasket,big basket,dmart,jiomart,kirana,detergent,tissue'],
  ['health', 'Healthcare', 0, 'doctor,medicine,pharmacy,chemist,hospital,blood test,lab test,test,checkup,health checkup,dentist,dental,physio,physiotherapy,x ray,scan,mri,vaccine,vitamin,consultation,apollo,pharmeasy,1mg,spectacles,surgery'],
  ['insurance', 'Insurance', 1, 'insurance,health insurance,term insurance,life insurance,car insurance,bike insurance,vehicle insurance,insurance premium,lic,mediclaim'],
  ['food', 'Food and outings', 0, 'lunch,dinner,breakfast,brunch,snack,swiggy,zomato,restaurant,cafe,coffee,chai,tea,pizza,burger,biryani,dosa,ice cream,dessert,cake,juice,milkshake,movie,cinema,pvr,inox,bookmyshow,concert,party,starbucks,dominos,mcdonalds,kfc,food,eating out,samosa,momos,sweet,mithai,chocolate,bar,drink'],
  ['commute', 'Commute', 0, 'uber,ola,rapido,cab,taxi,auto,rickshaw,metro,bus,commute,namma yatri'],
  ['car', 'Car, bike and fuel', 0, 'petrol,diesel,fuel,cng,car service,car repair,bike service,bike repair,tyre,puncture,car wash,parking,fastag,toll,challan'],
  ['travel', 'Travel', 0, 'flight,train,irctc,hotel,airbnb,oyo,resort,trip,visa,makemytrip,indigo,air india,homestay,luggage'],
  ['power', 'Electricity, water and gas', 1, 'electricity,electricity bill,light bill,water bill,water tanker,bescom,gas bill,gas cylinder,cylinder'],
  ['phone', 'Phone and internet', 1, 'recharge,mobile recharge,phone recharge,mobile bill,phone bill,wifi,wi fi,internet,internet bill,broadband,airtel,jio,vodafone,postpaid,prepaid'],
  ['subs', 'Subscriptions', 1, 'subscription,netflix,spotify,prime,amazon prime,hotstar,youtube premium,icloud,google one,membership,gym,gym membership,cult fit'],
  ['loan', 'Loans and EMI', 1, 'emi,loan,loan emi,home loan,car loan'],
  ['kids', 'Kids and education', 0, 'school,school fee,tuition,course,book,class,udemy,coursera,workshop,exam,toy,diaper,stationery,daycare,creche'],
  ['clothes', 'Clothes and accessories', 0, 'clothes,cloth,shirt,tshirt,t shirt,jeans,trouser,pant,dress,saree,sari,kurta,kurti,suit,jacket,sweater,shoe,sandal,slipper,sneaker,sock,bag,handbag,purse,wallet,belt,watch,jewellery,jewelry,earring,necklace,bangle,myntra,ajio,zara,tailor,innerwear'],
  ['care', 'Personal care', 0, 'salon,haircut,hair cut,spa,massage,barber,waxing,threading,facial,manicure,pedicure,parlour,parlor,skincare,sunscreen,moisturizer,moisturiser,serum,face wash,facewash,shampoo,face cream,lip balm,body lotion'],
  ['repair', 'Repairs', 0, 'repair,plumber,electrician,carpenter,painter,ac service,ac repair,appliance repair,geyser repair,pest control,urban company,urbancompany'],
  ['house', 'Furniture and kitchen', 0, 'furniture,sofa,mattress,table,chair,lamp,curtain,bedsheet,pillow,cushion,towel,utensil,cookware,kitchen,pan,cooker,mixer,crockery,decor,home decor,ikea,plant,vase'],
  ['gadgets', 'Gadgets', 0, 'laptop,charger,headphone,earphone,earbud,airpods,iphone,ipad,tablet,keyboard,mouse,monitor,printer,power bank,cable,pendrive,hard disk,smartwatch,phone,phone case,phone cover'],
  ['gifts', 'Gifts and lifafa', 0, 'gift,birthday gift,anniversary gift,wedding gift,present,bouquet,lifafa,shagun,shagan'],
  ['charity', 'Charity', 0, 'charity,donation,donate,temple,ngo'],
];
const BIG = 5000; // any single expense this large is counted once in the month-end estimate, like a bill
const SMALL = 2000; // up to here an expense counts fully as day-to-day spending; from here to BIG, less and less
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September',
  'October', 'November', 'December'];
let S = null, CATS = [], FIXED = [], WORDS = [], CATKEYS = {};
function inr_(n) {
  if (n < 0) return '-' + inr_(-n);
  const paise = Math.round(n * 100) % 100;
  const s = String(Math.floor(Math.round(n * 100) / 100));
  const whole = s.length <= 3 ? s : s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + s.slice(-3);
  return paise ? whole + '.' + ('0' + paise).slice(-2) : whole;
}
function short_(n) {
  const f = (v, u) => (Math.round(v * 10) / 10).toString() + u;
  if (n < 0) return '₹-' + short_(-n).slice(1);
  if (n >= 1e7) return '₹' + f(n / 1e7, 'Cr');
  if (n >= 1e5) return '₹' + f(n / 1e5, 'L');
  if (n >= 1e3) return '₹' + f(n / 1e3, 'K');
  return '₹' + Math.round(n);
}
function nice_(v) {
  if (!(v > 0)) v = 1000;
  const raw = v / 3, p = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(k => k * p).find(st => st >= raw);
  const max = Math.ceil(v * 1.05 / step) * step, ticks = [];
  for (let t = 0; t <= max + step / 2; t += step) ticks.push(t);
  return { max, ticks };
}
function round100_(n) { return Math.round(n / 100) * 100; }
function money_(v) { return Math.round(Number(String(v).replace(/[₹,\s]/g, '')) * 100) / 100; }
function dayLabel_(date) { return Number(date.slice(8, 10)) + ' ' + MON[Number(date.slice(5, 7)) - 1]; }
function monthName_(m) { return MONTH[Number(m.slice(5, 7)) - 1] + ' ' + m.slice(0, 4); }
function shift_(month, k) {
  const t = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1 + k, 1);
  return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2);
}
function daysIn_(month) { return new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate(); }
function sum_(rows) { return rows.reduce((t, r) => t + r.amt, 0); }
function group_(rows, key) {
  const out = {};
  rows.forEach(r => { out[r[key]] = (out[r[key]] || 0) + r.amt; });
  return out;
}
function running_(rows, days) {
  const out = new Array(days).fill(0);
  rows.forEach(r => { if (r.day >= 1 && r.day <= days) out[r.day - 1] += r.amt; });
  for (let i = 1; i < days; i++) out[i] += out[i - 1];
  return out;
}
function addDays_(day, n) { return new Date(Date.parse(day + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10); }
function realDate_(s) {
  const t = Date.parse(s + 'T00:00:00Z');
  return /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(t) && new Date(t).toISOString().slice(0, 10) === s;
}
function plain_(s) { return ' ' + String(s).toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').trim() + ' '; }
function itemKey_(item) { return plain_(plain_(item).replace(/ refund(?:s|ed)?(?= )/g, ' ')); }
function readCats_() {
  const list = t => String(t || '').toLowerCase().split(',').map(w => plain_(w).trim()).filter(w => w);
  CATS = S.cats.map(c => c.name);
  FIXED = S.cats.filter(c => c.bill).map(c => c.name);
  CATKEYS = {};
  CATS.forEach(c => { CATKEYS[c.toLowerCase()] = c; });
  WORDS = [];
  S.cats.forEach((c, i) => {
    const built = CATLIST.find(x => x[0] === c.id);
    list(built && built[3]).forEach(w => WORDS.push([i, w, w.length]));
    list(c.words).forEach(w => WORDS.push([i, w, w.length + 100]));
  });
}
function memory_(rows) {
  const items = {}, words = {};
  rows.forEach(r => {
    if (r.guess || CATS.indexOf(r.cat) < 0 || (r.cat === CATS[0] && !r.picked)) return;
    const key = itemKey_(r.item);
    if (!key.trim()) return;
    items[key] = r.cat;
    if (r.cat === CATS[0]) return;
    key.trim().split(' ').filter(w => w.length > 2 && !/^\d+$/.test(w)).forEach(w => {
      const c = Object.prototype.hasOwnProperty.call(words, w) ? words[w] : words[w] = {};
      c[r.cat] = (c[r.cat] || 0) + 1;
    });
  });
  return { items, words };
}
function pickCat_(x, past) {
  if (x.cat) {
    const c = matchCat_(x.cat);
    if (c) return { cat: c, sure: true };
  }
  const key = itemKey_(x.item), sure = !x.cat; // a "category" that matched nothing always needs a look
  if (Object.prototype.hasOwnProperty.call(past.items, key)) return { cat: past.items[key], sure };
  const word = wordCat_(key);
  if (word) return { cat: CATS[word], sure };
  const score = {};
  key.trim().split(' ').forEach(w => {
    const c = Object.prototype.hasOwnProperty.call(past.words, w) ? past.words[w] : {};
    const all = Object.keys(c).reduce((t, k) => t + c[k], 0);
    Object.keys(c).forEach(k => { score[k] = (score[k] || 0) + c[k] / all; });
  });
  const best = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
  return { cat: best || CATS[0], sure: false };
}
function wordCat_(key) {
  let best = 0, len = 0;
  WORDS.forEach(([i, w, weight]) => {
    if (weight > len && [w, w + 's', w + 'es'].some(v => key.indexOf(' ' + v + ' ') >= 0)) { best = i; len = weight; }
  });
  return best;
}
function matchCat_(text) {
  const x = plain_(text).trim();
  if (!x) return '';
  const names = CATS.map(c => plain_(c).trim());
  let i = names.indexOf(x);
  if (i < 0) i = names.findIndex(n => n.indexOf(x) === 0);
  if (i < 0) i = names.findIndex(n => (' ' + n).indexOf(' ' + x) >= 0);
  if (i < 0) i = wordCat_(' ' + x + ' ') || -1;
  return i < 0 ? '' : CATS[i];
}
function repeat_(x, r) {
  const same = plain_(r.item) === plain_(x.item), gap = Math.abs(Date.parse(r.date) - Date.parse(x.date)) / 864e5;
  if (r.auto) return x.amount > 0 && r.ym === x.date.slice(0, 7) && (same || (r.amt === x.amount && r.cat === x.cat));
  if (r.amt !== x.amount) return false;
  if (r.who === x.who) return same && gap === 0;
  return (same || (r.cat === x.cat && x.cat !== CATS[0])) && gap <= (FIXED.indexOf(x.cat) >= 0 ? 7 : 1);
}
function parseText_(text, today, people) {
  const out = { entries: [], problems: [] };
  text.split(/[\n;]+/).forEach(line => {
    if (!line.trim()) return;
    const from = out.entries.length, got = takePayer_(line, people);
    if (got.line.trim()) parseLine_(got.line, today, out);
    else out.problems.push('What did ' + got.who + ' pay for?');
    out.entries.slice(from).forEach(x => {
      x.who = got.who;
      if (between_(x.item, people)) out.problems.push('Is ₹' + inr_(Math.abs(x.amount)) + ' money between you? Leave it out, since you share one list. If it was spent, say on what.');
    });
  });
  return out;
}
function takePayer_(line, people) {
  let who = '';
  const names = '(' + people.slice().sort((a, b) => b.length - a.length).join('|') + ')';
  const take = pattern => {
    line = line.replace(new RegExp(pattern, 'i'), (m, name) => {
      if (who) return m;
      who = people.find(w => w.toLowerCase() === name.toLowerCase());
      return ' ';
    });
  };
  take('\\bpaid\\s+by\\s+' + names + '\\b(?![\'’])');
  take('\\b' + names + '\\s+(?:has\\s+)?paid\\b(?!\\s+(?:back|by|me|to)\\b)(?:\\s+for\\b)?');
  return { line, who };
}
function between_(item, people) {
  const rest = item.replace(new RegExp('\\b(?:' + people.join('|') + ')\\b', 'gi'), '\u0003');
  return /\u0003/.test(rest) && !rest.replace(/\b(?:sent|send|gave|given|lent|paid|transfer|transferred|returned|got|received|took|borrowed|back|refund|to|from|me|i|ko|ne|se|diye|diya|money|cash|upi)\b/gi, ' ').replace(/[\u0003\s]+/g, '');
}
function parseLine_(line, today, out) {
  const filler = /^(i|we|paid|pay|spent|bought|gave|got|for|on|at|to|of|in|and|the|a|an|is|was)$/i;
  const joiner = /^(with|to|for|at|from|in|by|via|of|on|per)$/i;
  const paidBy = /^(paid|upi|cash|card|credit|debit|gpay|google|pay|phonepe|paytm|online|by|via|through|using|in|with|and)$/i;
  const model = /^(iphone|ipad|galaxy|pixel|redmi|oneplus|sector|platform|terminal|gate|no|number)$/i;
  const count = /^(trips?|tickets?|people|persons?|pax|plates?|cups?|nights?|days?|months?|hours?|packets?|packs?|boxes|box|bottles?|seats?|seaters?|friends?|guests?|kids?|times)$/i;
  const many = /^(people|persons?|pax|friends?|guests?|kids?|nights?|days?|months?|hours?)$/i;
  const size = /^(inch|inches|watts?|volts?|mah|mbps|sqft|mins?|minutes?|yrs?|years?|weeks?)$/i;
  const unit = /^(kgs?|g|gms?|grams?|l|ltrs?|lit(?:er|re)s?|ml|dozen|pcs?|pieces?|km|gb|mb)$/i;
  const times = { k: 1e3, thousand: 1e3, lakh: 1e5, lakhs: 1e5, lac: 1e5, lacs: 1e5, cr: 1e7, crore: 1e7, crores: 1e7 };
  const clean = words => {
    const w = words.slice();
    while (w.length && filler.test(w[0])) w.shift();
    while (w.length && filler.test(w[w.length - 1])) w.pop();
    return w.join(' ').slice(0, 80).trim();
  };
  const bad = msg => { out.problems.push(msg); };
  const dates = [];
  let s = line.replace(/(\d)\s*(?:rs\.?|inr|rupees?)(?![a-z])/gi, '$1 ').replace(/(^|[^a-z])(?:rs\.?|inr)\s*(?=\d)/gi, '$1 ')
    .replace(/₹/g, ' ').replace(/(\d)\s*\/-/g, '$1 ')
    .replace(/\d{1,3}(?:,\d{2,3})*,\d{3}(?!\d)/g, m => m.replace(/,/g, ''));
  s = findDates_(s, today, dates);
  s = s.replace(/\b(?:got|received)\s+(?:(?:my|the|our)\s+)?(?:money\s+)?(?:back\s+(\d+(?:\.\d+)?k?)\b|(\d+(?:\.\d+)?k?)\s+back\b)/gi, (m, a, b) => 'refund ' + (a || b));
  const notes = [], plain = s.replace(/\([^()\u0001]*\)/g, ' ');
  if (/\d/.test(plain.replace(/\u0001\d+\u0001/g, ''))) {
    s = s.replace(/\(([^()\u0001]*)\)/g, (m, t) => t.trim() ? ' \u0002' + (notes.push(t.trim()) - 1) + '\u0002 ' : ' ');
  }
  const cents = n => String(Math.round(n * 100) / 100);
  s = s.replace(/(^|\s)(\d+(?:\.\d+)?)\s+[x×*]\s+(\d+(?:\.\d+)?)(?=\s|$)/gi, (m, a, b, c) => a + cents(b * c));
  if (/^\D*\d+\s*[x×*]\s*\d+(?:\.\d+)?\D*$/i.test(s)) s = s.replace(/(\d+)\s*[x×*]\s*(\d+(?:\.\d+)?)/i, (m, a, b) => cents(a * b));
  s = s.replace(/(^|\s)(\d+(?:\.\d+)?(?:\s*\+\s*\d+(?:\.\d+)?)+)(?=\s|$)/g, (m, a, sum) => a + cents(sum.split('+').reduce((t, n) => t + Number(n), 0)));
  s = s.replace(/[:=]|[-–—](?=\d)/g, ' ').replace(/[,+&]/g, ' , ');
  const raw = s.split(/\s+/).filter(t => t && !/^[-–—.]+$/.test(t));
  const toks = [];
  for (let i = 0; i < raw.length; i++) {
    const t = raw[i].replace(/^[("]+|[)".!?]+$/g, '');
    if (!t) continue;
    const note = t.match(/^\u0002(\d+)\u0002$/);
    if (note) { toks.push({ t: 'note', v: '(' + notes[Number(note[1])] + ')' }); continue; }
    const day = t.match(/^\u0001(\d+)\u0001$/), num = t.match(/^(\d+(?:\.\d+)?|\.\d+)(k|lakhs?|lacs?|cr|crores?)?$/i);
    if (day) toks.push({ t: 'date', v: dates[Number(day[1])] });
    else if (t === ',') toks.push({ t: ',' });
    else if (num) {
      const next = (raw[i + 1] || '').replace(/[.!?]+$/, '').toLowerCase();
      if (!num[2] && unit.test(next)) { toks.push({ t: 'word', v: t + ' ' + raw[++i] }); continue; }
      const more = raw.slice(i + 1).some(y => /^[("]*\d+(\.\d+)?(k|lakhs?|lacs?|cr|crores?)?[)".!?]*$/i.test(y)), last = toks[toks.length - 1];
      if ((more || toks.some(y => y.t === 'num')) && ((/^\d$/.test(t) && count.test(next)) || (/^\d\d$/.test(t) && many.test(next)))) { toks.push({ t: 'word', v: t + ' ' + raw[++i] }); continue; }
      if (more && /^\d\d?$/.test(t) && last && last.t === 'word' && model.test(last.v)) { last.v += ' ' + t; continue; }
      let mult = num[2] ? times[num[2].toLowerCase()] : 1;
      if (!num[2] && times[next]) { mult = times[next]; i++; }
      toks.push({ t: 'num', v: Math.round(Number(num[1]) * mult * 100) / 100, text: t });
    } else {
      const glued = toks.length && t.match(/^(\d{2,})([a-z]{3,})$/i);
      if (glued && ![unit, count, many, size].some(r => r.test(glued[2])) && !times[glued[2].toLowerCase()]) {
        bad('Put a space between ' + glued[1] + ' and ' + glued[2] + '.');
        return;
      }
      toks.push({ t: 'word', v: t });
    }
  }
  const at = toks.findIndex(t => t.t === 'word' && /^category$/i.test(t.v));
  let catText = '';
  if (at >= 0) {
    let end = at + 1;
    const words = [], rest = [];
    for (; end < toks.length && toks[end].t !== ','; end++) {
      if (toks[end].t === 'num') { bad('Put "category ..." after the amount, at the end of its own line.'); return; }
      (toks[end].t === 'word' ? words : rest).push(toks[end].t === 'word' ? toks[end].v : toks[end]);
    }
    if (toks.slice(end).some(t => t.t === 'num')) { bad('Put "category ..." after the amount, at the end of its own line.'); return; }
    catText = words.join(' ');
    toks.splice(at, end - at, ...rest);
  }
  const main = toks.filter(t => t.t === 'num' || (t.t === 'word' && !filler.test(t.v)));
  if (!main.some(t => t.t === 'num')) { bad('No amount for "' + line.trim().slice(0, 40) + '".'); return; }
  const amountFirst = main[0].t === 'num' && main[main.length - 1].t === 'word';
  const list = [];
  let words = [], lead = '', pending = '';
  const finish = () => {
    const x = list[list.length - 1];
    if (x) x.item = clean(words);
    words = [];
  };
  toks.forEach((t, i) => {
    if (t.t === 'word') words.push(t.v);
    else if (t.t === 'note') {
      if (amountFirst || clean(words) || !list.length) words.push(t.v);
      else list[list.length - 1].item = (list[list.length - 1].item + ' ' + t.v).slice(0, 80);
    } else if (t.t === 'date') {
      if (!amountFirst && clean(words) && !(list.length && words.every(w => paidBy.test(w)))) pending = t.v;
      else if (lead || !list.length) lead = t.v;
      else list.forEach(x => { if (!x.date) x.date = t.v; });
    } else if (t.t === 'num') {
      if (amountFirst) {
        finish();
        list.push({ item: '', amount: t.v, date: lead });
        return;
      }
      if (!clean(words) && !list.length && toks.slice(i + 1).some(y => y.t === 'word' && !filler.test(y.v))) {
        words = [t.text];
        return;
      }
      if (list.length) while (words.length > 1 && paidBy.test(words[0]) && clean(words.slice(1))) words.shift();
      list.push({ item: clean(words), amount: t.v, date: pending || lead });
      words = [];
      pending = '';
    }
  });
  if (amountFirst) finish();
  else if (clean(words) && !(list.length && words.every(w => paidBy.test(w)))) {
    if (list.length && (joiner.test(words[0]) || /^\d+ /.test(words[0]) || /^(?:refund(?:s|ed)?|cash\s?back)$/i.test(list[list.length - 1].item))) {
      const x = list[list.length - 1];
      x.item = (x.item + ' ' + words.join(' ')).slice(0, 80).trim();
      if (pending && !x.date) x.date = pending;
    } else bad('No amount for "' + clean(words) + '".' + (list.length === 1 && list[0].item ? ' If it is part of "' + list[0].item + '", type it before the amount.' : ''));
  }
  if (catText && list.length) list[list.length - 1].cat = catText;
  list.forEach(x => {
    if (!x.item) bad('What was ₹' + x.amount + ' for?');
    else if (!x.cat && income_(x.item)) bad('"' + x.item + '" looks like money you received. This page is only for spending, so leave it out. If you paid it to someone, say who, like: maid salary 5000.');
    else if (!(x.amount > 0)) bad('The amount for "' + x.item + '" is zero.');
    else if (x.amount > 1e7) bad('₹' + x.amount + ' for "' + x.item + '" looks too big.');
    out.entries.push({ item: x.item, amount: refund_(x.item) ? -x.amount : x.amount, date: x.date || today, cat: x.cat || '' });
  });
}
function refund_(item) {
  return /\brefund(?:s|ed)?\b/i.test(item) ||
    /\bcash\s?back\b(?!\s+(?:(?:credit|debit)\s+)?card\b)(?!.*\b(?:fees?|charges?)\b)/i.test(item);
}
function income_(item) {
  const words = item.toLowerCase().split(/[^a-z]+/).filter(w => w);
  const extra = /^(my|our|got|received|credited|monthly|month|this|last|for|of|from|office|company|job|jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec|january|february|march|april|june|july|august|september|october|november|december)$/;
  const pay = /^(salary|income|stipend|dividends?)$/;
  return words.some(w => pay.test(w)) && words.every(w => pay.test(w) || extra.test(w));
}
function findDates_(s, today, dates) {
  const mon = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  const names = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const week = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const thisYear = Number(today.slice(0, 4)), now = Date.parse(today + 'T00:00:00Z');
  const mark = d => ' \u0001' + (dates.push(d) - 1) + '\u0001 ';
  const make = (y, m, d) => {
    const f = yy => yy + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
    if (y) return realDate_(f(y)) ? f(y) : '';
    return [thisYear - 1, thisYear, thisYear + 1].map(f).filter(realDate_)
      .sort((a, b) => Math.abs(Date.parse(a) - now) - Math.abs(Date.parse(b) - now))[0] || '';
  };
  const near = y => Math.abs(Number(y) - thisYear) <= 1;
  const word = (m, d, name, y) => {
    const useYear = y && near(y), got = make(useYear ? Number(y) : 0, names.indexOf(name.slice(0, 3).toLowerCase()) + 1, Number(d));
    return got ? mark(got) + (y && !useYear ? y : '') : m;
  };
  return s
    .replace(/\b(\d{1,2}|a|one)\s+(day|week)s?\s+(?:ago|back)\b/gi, (m, n, w) => mark(addDays_(today, -(Number(n) || 1) * (/week/i.test(w) ? 7 : 1))))
    .replace(/\blast\s+week\b(?!['’])/gi, () => mark(addDays_(today, -7)))
    .replace(/(?:\bon\s+)?\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/gi, (m, y, mo, d) => { const got = make(Number(y), Number(mo), Number(d)); return got ? mark(got) : m; })
    .replace(/(?:\bon\s+)?\b(\d{1,2})([\/.-])(\d{1,2})\2(20\d\d|\d\d)\b/gi, (m, d, x, mo, y) => { const got = make(Number(y.length === 2 ? '20' + y : y), Number(mo), Number(d)); return got ? mark(got) : m; })
    .replace(/(?:\bon\s+)?\b(\d{1,2})\/(\d{1,2})\b(?!\s*(?:kgs?|g|gms?|l|ltrs?|lit(?:er|re)s?|dozen)\b)/gi, (m, d, mo) => { const got = make(0, Number(mo), Number(d)); return got ? mark(got) : m; })
    .replace(new RegExp('(?:\\bon\\s+)?\\b(\\d{1,2})(?:st|nd|rd|th)?\\s*(?:of\\s+)?' + mon + '\\b(?:,?\\s+(20\\d\\d)\\b)?', 'gi'), word)
    .replace(new RegExp('(?:\\bon\\s+)?\\b' + mon + '\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?![.,]\\d)(?:,?\\s+(20\\d\\d)\\b)?', 'gi'), (m, name, d, y) => word(m, d, name, y))
    .replace(/\b(?:day before yesterday|parso|parson)\b/gi, () => mark(addDays_(today, -2)))
    .replace(/\b(?:yesterday(?:['’]s)?|kal)\b/gi, () => mark(addDays_(today, -1)))
    .replace(/\b(?:today(?:['’]s)?|aaj)\b/gi, () => mark(today))
    .replace(/\b(?:on\s+)?(last\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday)\b/gi, (m, last, name) => {
      const back = (new Date(now).getUTCDay() - week.indexOf(name.toLowerCase()) + 7) % 7;
      return mark(addDays_(today, -(back || (last ? 7 : 0))));
    });
}
return { CATLIST, BIG, SMALL, MON, MONTH, use(cats) { S = { cats }; readCats_(); }, isBill(c) { return FIXED.indexOf(c) >= 0; },
  inr_, short_, nice_, round100_, money_, dayLabel_, monthName_, shift_, daysIn_, sum_, group_, running_, addDays_, realDate_, plain_, itemKey_, memory_, pickCat_, wordCat_, matchCat_, repeat_, parseText_, takePayer_, between_, parseLine_, refund_, income_, findDates_ };
})();
