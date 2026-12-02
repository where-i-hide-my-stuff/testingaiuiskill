(function () {
  var form = document.getElementById('booking-form');
  var confirmation = document.getElementById('confirmation');
  var dateInput = document.getElementById('date');
  var today = new Date();
  var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  dateInput.min = iso;
  document.getElementById('year').textContent = today.getFullYear();

  var fields = ['name', 'phone', 'service', 'date'];

  function show(errors) {
    fields.forEach(function (f) {
      var el = document.getElementById(f);
      var msg = document.getElementById(f + '-err');
      msg.textContent = errors[f] || '';
      if (errors[f]) el.setAttribute('aria-invalid', 'true');
      else el.removeAttribute('aria-invalid');
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var data = Object.fromEntries(new FormData(form).entries());
    var errors = BookingValidate.validateBooking(data, iso);
    show(errors);
    var first = fields.find(function (f) { return errors[f]; });
    if (first) { confirmation.hidden = true; document.getElementById(first).focus(); return; }

    var req = JSON.parse(localStorage.getItem('requests') || '[]');
    req.push(Object.assign({ createdAt: new Date().toISOString() }, data));
    try { localStorage.setItem('requests', JSON.stringify(req)); } catch (err) {}

    confirmation.textContent = 'Thank you, ' + data.name.trim().split(' ')[0] + '. We received your request for ' + data.date + ' and will confirm the time shortly.';
    confirmation.hidden = false;
    confirmation.focus();
    form.reset();
  });

  fields.forEach(function (f) {
    document.getElementById(f).addEventListener('input', function () {
      document.getElementById(f + '-err').textContent = '';
      this.removeAttribute('aria-invalid');
    });
  });

  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('nav');
  btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  });
})();
