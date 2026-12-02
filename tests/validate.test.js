const test = require('node:test');
const assert = require('node:assert/strict');
const { validateBooking } = require('../validate.js');

const TODAY = '2026-12-02'; // Wednesday
const ok = { name: 'Sara Khoury', phone: '+961 70 123 456', service: 'Vaccination', date: '2026-12-03' };

test('accepts a complete valid request', () => {
  assert.deepEqual(validateBooking(ok, TODAY), {});
});
test('rejects empty form with all four errors', () => {
  assert.deepEqual(Object.keys(validateBooking({}, TODAY)).sort(), ['date', 'name', 'phone', 'service']);
});
test('rejects a too-short phone number', () => {
  assert.ok(validateBooking({ ...ok, phone: '123' }, TODAY).phone);
});
test('rejects past dates', () => {
  assert.ok(validateBooking({ ...ok, date: '2026-12-01' }, TODAY).date);
});
test('accepts today', () => {
  assert.equal(validateBooking({ ...ok, date: TODAY }, TODAY).date, undefined);
});
test('rejects Sundays (clinic closed)', () => {
  assert.match(validateBooking({ ...ok, date: '2026-12-06' }, TODAY).date, /Sunday/);
});
