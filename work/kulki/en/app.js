(() => {
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const daysBox = document.getElementById('days');
  const timesBox = document.getElementById('times');
  const today = new Date();
  const days = Array.from({ length: 6 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i + 1));
  const times = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00', '18:30'];
  let pickedDay = 0, pickedTime = 3;
  const chip = (label, sub, on, onClick) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip';
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.innerHTML = sub ? '<small>' + sub + '</small>' + label : label;
    b.addEventListener('click', onClick);
    return b;
  };
  const render = () => {
    daysBox.replaceChildren(...days.map((d, i) => chip(MONTHS[d.getMonth()] + ' ' + d.getDate(), DAYS[d.getDay()], i === pickedDay, () => { pickedDay = i; render(); })));
    timesBox.replaceChildren(...times.map((t, i) => chip(t, '', i === pickedTime, () => { pickedTime = i; render(); })));
  };
  render();
  document.getElementById('bookForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const sel = document.getElementById('service');
    const d = days[pickedDay];
    document.getElementById('bookDone').textContent = 'Thank you, ' + f.get('name') + '! On the real website the clinic\'s WhatsApp opens now with your booking: '
      + sel.options[sel.selectedIndex].text + ', ' + DAYS[d.getDay()] + ' ' + MONTHS[d.getMonth()] + ' ' + d.getDate() + ', ' + times[pickedTime] + '.';
  });
})();
