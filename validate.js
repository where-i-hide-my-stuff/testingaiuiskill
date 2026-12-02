/* Pure validation logic: no DOM, so it can be unit-tested in Node or the browser. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BookingValidate = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  function validateBooking(data, today) {
    var errors = {};
    var name = (data.name || '').trim();
    if (name.length < 2) errors.name = 'Please enter your full name.';

    var digits = (data.phone || '').replace(/[\s\-().]/g, '');
    if (!/^\+?\d{7,15}$/.test(digits)) errors.phone = 'Enter a valid phone number, e.g. +961 70 123 456.';

    if (!data.service) errors.service = 'Please choose a reason for your visit.';

    if (!data.date) {
      errors.date = 'Please pick a preferred date.';
    } else {
      var t = today || new Date().toISOString().slice(0, 10);
      var d = new Date(data.date + 'T00:00:00');
      if (isNaN(d)) errors.date = 'That date is not valid.';
      else if (data.date < t) errors.date = 'Please choose today or a future date.';
      else if (d.getDay() === 0) errors.date = 'The clinic is closed on Sundays. Please pick another day.';
    }
    return errors;
  }
  return { validateBooking: validateBooking };
});
