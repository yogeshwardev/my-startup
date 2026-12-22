/* The product screens shown on the 3D devices and in the project cards, drawn in code (1280 x 800; phone 600 x 1240).
   They are Benzo's own demo concepts, not client work. */
const H = '"Plus Jakarta Sans", "Segoe UI", sans-serif';
const B = 'Inter, "Segoe UI", sans-serif';

function kit(g) {
  const k = {
    box(x, y, w, h, fill, r = 0) { g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); },
    line(x, y, w, h, stroke, r = 0, lw = 2) { g.strokeStyle = stroke; g.lineWidth = lw; g.beginPath(); g.roundRect(x, y, w, h, r); g.stroke(); },
    dot(x, y, r, fill) { g.fillStyle = fill; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); },
    text(t, x, y, size, fill, weight = 500, font = B, align = 'left') { g.font = `${weight} ${size}px ${font}`; g.fillStyle = fill; g.textAlign = align; g.fillText(t, x, y); },
    grad(x0, y0, x1, y1, ...stops) { const q = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => q.addColorStop(i / (stops.length - 1), c)); return q; },
    pill(t, x, y, w, h, fill, color, size = 20) { k.box(x, y, w, h, fill, h / 2); k.text(t, x + w / 2, y + h / 2 + size * .35, size, color, 600, B, 'center'); },
    clip(x, y, w, h, r, fn) { g.save(); g.beginPath(); g.roundRect(x, y, w, h, r); g.clip(); fn(); g.restore(); },
    path(pts, stroke, lw, fill, base) {
      g.beginPath(); pts.forEach(([x, y], i) => { if (!i) g.moveTo(x, y); else { const [a, b] = pts[i - 1]; g.bezierCurveTo((a + x) / 2, b, (a + x) / 2, y, x, y); } });
      if (fill) { g.save(); g.lineTo(pts[pts.length - 1][0], base); g.lineTo(pts[0][0], base); g.closePath(); g.fillStyle = fill; g.fill(); g.restore(); return; }
      g.strokeStyle = stroke; g.lineWidth = lw; g.lineCap = 'round'; g.stroke();
    }
  };
  return k;
}

const nav = (k, brand, color, items, cta) => {
  k.dot(66, 50, 15, color); k.text(brand, 94, 59, 26, '#11202e', 700, H);
  items.forEach((t, i) => k.text(t, 560 + i * 118, 57, 19, '#4a5a6a', 500));
  k.pill(cta, 1050, 26, 176, 50, color, '#fff', 19);
};

export const draw = {
  clinic(g) {
    const k = kit(g);
    k.box(0, 0, 1280, 800, '#f3fbf9'); nav(k, 'City Clinic', '#0b8f7c', ['Doctors', 'Services', 'Hours', 'Contact'], 'Book a visit');
    k.text('See a doctor', 56, 210, 74, '#0c2b2a', 700, H); k.text('without the wait.', 56, 292, 74, '#0b8f7c', 700, H);
    k.text('Choose a doctor, pick a time and get', 58, 352, 24, '#4b6664'); k.text('a reminder before your visit.', 58, 386, 24, '#4b6664');
    k.pill('Book an appointment', 56, 424, 260, 62, '#0b8f7c', '#fff', 21);
    k.box(730, 120, 494, 470, k.grad(730, 120, 1224, 590, '#0b8f7c', '#27c2a5'), 34);
    k.box(776, 164, 402, 382, '#fff', 24); k.text('Pick a time', 808, 214, 26, '#0c2b2a', 700, H); k.text('Thursday', 1146, 212, 19, '#0b8f7c', 600, B, 'right');
    ['9:00', '9:30', '10:00', '10:30', '11:00', '11:30', '2:00', '2:30', '3:00'].forEach((t, i) => {
      const x = 808 + (i % 3) * 116, y = 240 + Math.floor(i / 3) * 68, on = i === 4;
      k.box(x, y, 104, 54, on ? '#0b8f7c' : '#eaf7f4', 14); k.text(t, x + 52, y + 35, 20, on ? '#fff' : '#225a54', 600, B, 'center');
    });
    k.pill('Confirm 11:00', 808, 464, 336, 56, '#0c2b2a', '#fff', 20);
    ['General care', 'Child health', 'Dental', 'Skin'].forEach((t, i) => {
      const x = 56 + i * 296; k.box(x, 640, 272, 120, '#fff', 20); k.box(x + 24, 672, 56, 56, ['#d8f3ed', '#ffe9d6', '#dfe9ff', '#fde2ea'][i], 16);
      k.dot(x + 52, 700, 11, ['#0b8f7c', '#f08a2c', '#3f74e0', '#dc4f7c'][i]); k.text(t, x + 98, 708, 22, '#0c2b2a', 600);
    });
  },
  school(g) {
    const k = kit(g);
    k.box(0, 0, 1280, 800, '#f5f6fc'); k.box(0, 0, 232, 800, '#28307c'); k.dot(48, 56, 16, '#ffc84a'); k.text('School', 78, 65, 26, '#fff', 700, H);
    ['Overview', 'Attendance', 'Fees', 'Timetable', 'Exams', 'Parents'].forEach((t, i) => { if (!i) k.box(16, 108, 200, 52, '#3d47a4', 12); k.text(t, 44, 141 + i * 62, 20, i ? '#b9bfee' : '#fff', 500); });
    k.text('Good morning', 272, 78, 38, '#1c2250', 700, H); k.pill('Send notice', 1066, 38, 174, 50, '#28307c', '#fff', 19);
    [['Present today', '#28307c', .92], ['Fees collected', '#12a36d', .74], ['Homework set', '#f08a2c', .58]].forEach(([t, c, v], i) => {
      const x = 272 + i * 330; k.box(x, 118, 308, 150, '#fff', 20); k.text(t, x + 26, 162, 20, '#666c94', 500);
      k.box(x + 26, 204, 256, 18, '#eceefa', 9); k.box(x + 26, 204, 256 * v, 18, c, 9);
    });
    k.box(272, 292, 600, 468, '#fff', 20); k.text('Attendance this week', 300, 340, 24, '#1c2250', 700, H);
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].forEach((d, i) => { const h = [250, 282, 226, 300, 268][i], x = 312 + i * 110; k.box(x, 690 - h, 68, h, i === 3 ? '#ffc84a' : '#5a66d8', 14); k.text(d, x + 34, 730, 18, '#666c94', 500, B, 'center'); });
    k.box(894, 292, 346, 468, '#fff', 20); k.text('Today', 922, 340, 24, '#1c2250', 700, H);
    [['Maths', '#5a66d8'], ['Science', '#12a36d'], ['English', '#f08a2c'], ['Sports', '#dc4f7c'], ['Art', '#ffc84a']].forEach(([t, c], i) => { const y = 366 + i * 76; k.box(922, y, 290, 62, '#f5f6fc', 14); k.box(922, y, 8, 62, c, 4); k.text(t, 950, y + 39, 21, '#1c2250', 600); });
  },
  property(g) {
    const k = kit(g);
    const house = (x, y, w, h, sky, wall, roof) => k.clip(x, y, w, h, 22, () => {
      k.box(x, y, w, h, sky); k.dot(x + w * .8, y + h * .24, h * .09, 'rgba(255,255,255,.85)'); k.box(x, y + h * .78, w, h * .3, '#6fa36a');
      k.box(x + w * .16, y + h * .36, w * .44, h * .46, wall); k.box(x + w * .5, y + h * .5, w * .34, h * .32, '#fff'); k.box(x + w * .12, y + h * .31, w * .52, h * .06, roof); k.box(x + w * .47, y + h * .46, w * .41, h * .05, roof);
      [0, 1].forEach((i) => k.box(x + w * (.21 + i * .14), y + h * .44, w * .09, h * .15, '#ffdf9c', 3)); k.box(x + w * .56, y + h * .58, w * .2, h * .18, '#8fc0dd', 3);
    });
    k.box(0, 0, 1280, 800, '#fbf8f3'); nav(k, 'Homes', '#c2512b', ['Buy', 'Rent', 'Projects', 'Visit'], 'Book a visit');
    house(48, 104, 1184, 400, k.grad(0, 104, 0, 504, '#5b9fd0', '#f7d3a6'), '#f4ede2', '#7c3a22');
    k.text('Find a home that fits.', 92, 184, 60, '#fff', 700, H);
    k.box(92, 420, 700, 124, '#fff', 24); ['Area', 'Bedrooms', 'Budget'].forEach((t, i) => { k.text(t, 124 + i * 166, 468, 18, '#8c7f74'); k.text(['Any', '2 or more', 'Any'][i], 124 + i * 166, 504, 22, '#2e211a', 600); }); k.pill('Search', 632, 454, 134, 58, '#c2512b', '#fff', 21);
    [['#bfe0ee', '#e8d6bd', '#50392e'], ['#f6d9b8', '#fff', '#365a6e'], ['#c9e3c6', '#efe2d0', '#8a3d2a'], ['#d9d3ee', '#f8efe4', '#3c4a70']].forEach((c, i) => { const x = 48 + i * 301; house(x, 574, 281, 150, ...c); k.text(['Garden villa', 'City flat', 'Family house', 'Lake view'][i], x + 4, 764, 22, '#2e211a', 600); });
  },
  leads(g) {
    const k = kit(g);
    k.box(0, 0, 1280, 800, '#14102b'); k.dot(58, 54, 16, '#ff7a59'); k.text('Lead Flow', 88, 64, 28, '#fff', 700, H); k.pill('Add enquiry', 1062, 30, 178, 52, '#ff7a59', '#23102a', 19);
    [['New', '#ff7a59', 4], ['Contacted', '#ffc84a', 3], ['Quoted', '#6fa8ff', 3], ['Won', '#3fdca0', 2]].forEach(([t, c, n], i) => {
      const x = 40 + i * 304; k.box(x, 116, 288, 644, '#1f1940', 22); k.dot(x + 32, 156, 9, c); k.text(t, x + 52, 164, 23, '#fff', 600);
      for (let j = 0; j < n; j++) { const y = 192 + j * 138; k.box(x + 16, y, 256, 122, '#2c2458', 16); k.box(x + 16, y, 7, 122, c, 4); k.text(['Website', 'Mobile app', 'Automation', 'Redesign', 'Support', 'SEO'][(i * 2 + j) % 6], x + 42, y + 42, 21, '#fff', 600); k.text(['From website form', 'From WhatsApp', 'From phone call'][(i + j) % 3], x + 42, y + 72, 17, '#a9a0d6'); k.box(x + 42, y + 92, 130, 8, '#463c80', 4); k.box(x + 42, y + 92, 40 + i * 30, 8, c, 4); }
    });
  },
  oldsite(g) {
    const k = kit(g), T = '"Times New Roman", serif';
    k.box(0, 0, 1280, 800, '#d6d3c4'); k.box(140, 0, 1000, 800, '#f2efe2'); k.box(140, 0, 1000, 118, '#7a1f1f'); k.text('~ Welcome To Our Restaurant ~', 640, 74, 46, '#ffe46b', 700, T, 'center');
    ['Home', 'Menu', 'Photos', 'Guestbook', 'Links'].forEach((t, i) => { k.box(140 + i * 200, 118, 198, 44, '#b9b49d'); k.text(t, 240 + i * 200, 147, 21, '#1b1bb5', 400, T, 'center'); });
    k.box(172, 196, 260, 300, '#c9c5b2'); k.text('[image missing]', 302, 350, 20, '#8a8672', 400, T, 'center');
    ['We are a family restaurant serving food for all', 'occasions. Please call us for table booking or visit', 'our branch. Best viewed on a desktop computer.', '', 'Click Here to download our menu (large file)', '', 'This page is under construction.'].forEach((t, i) => k.text(t, 462, 222 + i * 38, 23, i === 4 ? '#1b1bb5' : '#33302a', 400, T));
    for (let i = 0; i < 4; i++) { k.box(172 + i * 236, 540, 216, 150, '#c9c5b2'); k.text('Photo ' + (i + 1), 280 + i * 236, 622, 20, '#8a8672', 400, T, 'center'); }
    k.text('Last updated a long time ago', 640, 752, 18, '#77725f', 400, T, 'center');
  },
  restaurant(g) {
    const k = kit(g);
    const plate = (x, y, r, a, b, c) => { k.dot(x + r * .05, y + r * .1, r * 1.02, 'rgba(0,0,0,.28)'); k.dot(x, y, r, '#fbf4e8'); k.dot(x, y, r * .8, '#efe3cf'); k.dot(x, y, r * .68, a); for (let i = 0; i < 9; i++) { const q = i * .7 + r, d = r * (.2 + (i % 3) * .17); k.dot(x + Math.cos(q) * d, y + Math.sin(q) * d, r * .13, i % 2 ? b : c); } };
    k.box(0, 0, 1280, 800, '#1d3b2a'); k.box(0, 0, 1280, 800, k.grad(0, 0, 1280, 800, '#17402b', '#0f2c1e'));
    k.dot(66, 52, 15, '#ffb53d'); k.text('Family Table', 94, 61, 26, '#fff', 700, H); ['Menu', 'Our story', 'Visit'].forEach((t, i) => k.text(t, 640 + i * 124, 59, 19, '#c4dccd')); k.pill('Book a table', 1050, 28, 176, 50, '#ffb53d', '#1d2b14', 19);
    k.text('Good food,', 56, 250, 92, '#fff', 700, H); k.text('long evenings.', 56, 350, 92, '#ffb53d', 700, H);
    k.text('Book your table in under a minute.', 60, 412, 25, '#c4dccd'); k.pill('Book a table', 56, 448, 214, 64, '#ffb53d', '#1d2b14', 21); k.line(290, 448, 180, 64, '#6d9680', 32); k.text('See the menu', 380, 487, 20, '#fff', 600, B, 'center');
    plate(1010, 330, 230, '#d8552f', '#ffcf5c', '#5c9a45');
    ['Starters', 'Mains', 'Desserts', 'Drinks'].forEach((t, i) => { const x = 56 + i * 296; k.box(x, 618, 272, 134, '#264b37', 22); plate(x + 66, 685, 44, ['#e7a13c', '#c8452c', '#8a4c33', '#4f9b8f'][i], '#fff1c7', '#6ba552'); k.text(t, x + 128, 693, 23, '#fff', 600); });
  },
  phone(g) {
    const k = kit(g);
    k.box(0, 0, 600, 1240, '#fff7ef'); k.box(0, 0, 600, 470, k.grad(0, 0, 600, 470, '#ff8a1f', '#ff5f45')); k.text('Hello!', 48, 170, 34, '#ffe6cf', 500); k.text('What do you', 48, 236, 56, '#fff', 700, H); k.text('need today?', 48, 300, 56, '#fff', 700, H);
    k.box(40, 360, 520, 92, '#fff', 28); k.dot(92, 406, 14, '#ff8a1f'); k.text('Search services', 126, 416, 28, '#a08e80');
    [['Book', '#3f74e0'], ['Orders', '#12a36d'], ['Pay', '#8a56e2'], ['Support', '#dc4f7c']].forEach(([t, c], i) => { const x = 40 + (i % 2) * 270, y = 500 + Math.floor(i / 2) * 220; k.box(x, y, 250, 200, '#fff', 32); k.box(x + 28, y + 28, 72, 72, c, 22); k.dot(x + 64, y + 64, 14, '#fff'); k.text(t, x + 28, y + 158, 32, '#33241a', 700, H); });
    k.box(40, 950, 520, 150, '#33241a', 32); k.text('Next booking', 76, 1010, 26, '#cdbcae'); k.text('Friday, 5:30', 76, 1058, 38, '#fff', 700, H); k.dot(490, 1025, 34, '#ff8a1f');
    k.box(200, 1196, 200, 10, '#d9c8b8', 5);
  }
};

export function paint(name) {
  const c = document.createElement('canvas');
  [c.width, c.height] = name === 'phone' ? [600, 1240] : [1280, 800];
  draw[name](c.getContext('2d'));
  return c;
}
export const fontsReady = () => (document.fonts ? Promise.race([Promise.all(['700 40px "Plus Jakarta Sans"', '500 20px Inter', '600 20px Inter'].map((f) => document.fonts.load(f))), new Promise((r) => setTimeout(r, 2500))]).catch(() => {}) : Promise.resolve());
