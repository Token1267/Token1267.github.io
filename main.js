// Расчёт на цифрах владельца. Из него же берётся «Окупается за» в ценах.
const $ = id => document.getElementById(id);
const num = (id, max) => Math.min(max, parseInt($(id).value.replace(/\D/g, ''), 10) || 0);
const tg = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, '\u00a0') + '\u00a0₸';
const zak = n => { const a = n % 100, b = n % 10; return n + '\u00a0' + (a > 10 && a < 15 ? 'заказов' : b === 1 ? 'заказ' : b > 1 && b < 5 ? 'заказа' : 'заказов'); };
function count() {
  const miss = num('q1', 999), of10 = num('q2', 10), sum = num('q3', 99999999), pc = num('q4', 100);
  const lost = miss * of10 / 10, money = lost * sum, own = sum * pc / 100, whole = Math.round(lost);
  $('o2').textContent = tg(money);
  const len = tg(money).length;
  $('o2').className = len > 16 ? 'xl' : len > 12 ? 'l1' : '';
  $('o3').textContent = !money ? 'Впишите свои цифры, и здесь будет сумма.'
    : (whole < 1 ? 'Это меньше одного заказа в месяц.' : `Это ${Number.isInteger(lost) ? '' : 'примерно '}${zak(whole)}.`) + (own ? ` Из этих денег вам осталось бы ${tg(lost * own)}.` : '');
  document.querySelectorAll('[data-p]').forEach(e => { e.textContent = own ? 'Окупается за\u00a0' + zak(Math.ceil(e.dataset.p / own)) + (e.dataset.m ? ' в\u00a0месяц' : '') : 'Впишите цифры в\u00a0расчёт выше'; });
  $('osend').href = 'https://wa.me/77064224589?text=' + encodeURIComponent(money
    ? `Здравствуйте! По расчёту на вашем сайте за месяц без ответа остаётся ${miss} ${/(?<!1)[234]$/.test(miss) ? 'человека' : 'человек'}, средний заказ ${tg(sum)}. Выходит около ${tg(money)} в месяц. Хочу разобраться`.replace(/\u00a0/g, ' ')
    : 'Здравствуйте! Хочу посчитать, сколько заявок у нас теряется');
}
$('f').addEventListener('input', count);
$('f').addEventListener('submit', e => e.preventDefault());
$('q3').addEventListener('blur', () => { const n = num('q3', 99999999); $('q3').value = n ? n.toLocaleString('ru-RU').replace(/\s/g, ' ') : ''; });
document.querySelectorAll('#f input').forEach(i => i.addEventListener('focus', () => i.select()));
count();

// Нижняя панель на телефоне: видна, когда на экране нет своей кнопки WhatsApp.
const seen = new Set();
const io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); $('dock').hidden = seen.size > 0; });
document.querySelectorAll('.b').forEach(b => io.observe(b));
