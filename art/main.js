/* The one function Java calls. in: kind, the data as JSON text, the height in units (the width is always 360). out: JSON text. */
function draw(kind, json) {
  UID = 0; const D = JSON.parse(json); D.now = D.now || {}; D.min = num(D.now.min); D.iso = D.now.iso || "";
  D.H = Math.max(180, num(D.H, 520));
  const r = VIEWS[kind](D);
  r.svg = r.svg.replace("HHH", n1(D.H)); r.h = D.H;
  if (r.list) r.list.rows = r.list.rows.map(q => ({ h: q.h, hits: q.hits, ic: q.ic, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + n1(r.list.w) + " " + n1(q.h) + '">' + q.s + "</svg>" }));
  return JSON.stringify(r);
}
var VIEWS = { health: health, money: moneyView, school: schoolView, schedule: scheduleView, sleep: sleepView, inbox: inboxView, calendar: calendarView, weather: weatherView, screen: screenView };
