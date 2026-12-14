'use strict';

const { Booking } = require('../models/Booking');
const mailService = require('./mailService');

function rangesOverlap(aFrom, aTo, bFrom, bTo) {
  return aFrom < bTo && bFrom < aTo;
}

const RATE_TYPES = ['flexible', 'nonrefundable'];
const normalizeRate = (v) => (RATE_TYPES.includes(v) ? v : 'flexible');
const normalizeWishes = (v) =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, 1000) : null;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const round2 = (n) => Math.round(Number(n) * 100) / 100;
const normalizeLang = (v) => (v === 'en' ? 'en' : 'de');
const normalizeSalutation = (v) => (v === 'frau' || v === 'herr' ? v : null);

class ServiceError extends Error {
  constructor(status, message, payload) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

async function isRoomBooked(roomId, dateFrom, dateTo) {
  const existing = await Booking.findAll({ where: { roomId } });
  // відмовлені запити (declined) не блокують календар
  return existing
    .filter((b) => b.status !== 'declined')
    .some((b) => rangesOverlap(dateFrom, dateTo, b.dateFrom, b.dateTo));
}

async function createBooking(payload) {
  const {
    roomId, roomName, dateFrom, dateTo, nights,
    adults, children, childrenAges, hasDog, pets,
    pricePerNight, roomTotal, kurtaxTotal,
    rateType, rateDiscount,
    discountTitle, discountAmount, discountManualReview,
    packageTitle, packageIncludes, grandTotal,
    firstName, lastName, email, phone, wishes, lang,
  } = payload;

  if (!roomId || !dateFrom || !dateTo || !nights || nights <= 0) {
    throw new ServiceError(400, "roomId, dateFrom, dateTo та nights обов'язкові.");
  }
  if (!firstName || !lastName || !email) {
    throw new ServiceError(400, "firstName, lastName та email обов'язкові.");
  }
  if (new Date(dateFrom) >= new Date(dateTo)) {
    throw new ServiceError(400, 'dateFrom має бути раніше за dateTo.');
  }

  const booked = await isRoomBooked(roomId, dateFrom, dateTo);
  if (booked) {
    throw new ServiceError(409, 'На ці дати апартамент вже заброньовано.');
  }

  const booking = await Booking.create({
    roomId,
    roomName,
    dateFrom,
    dateTo,
    nights,
    adults: adults ?? 1,
    children: children ?? 0,
    childrenAges: childrenAges ?? [],
    // фронт надсилає hasDog; pets лишається для сумісності зі старими клієнтами
    hasDog: hasDog ?? pets ?? false,
    pricePerNight,
    roomTotal,
    kurtaxTotal: kurtaxTotal ?? 0,
    rateType: normalizeRate(rateType),
    rateDiscount: normalizeRate(rateType) === 'nonrefundable' ? (rateDiscount ?? null) : null,
    discountTitle: discountTitle ?? null,
    discountAmount: discountAmount ?? null,
    discountManualReview: discountManualReview ?? false,
    packageTitle: packageTitle ?? null,
    packageIncludes: packageIncludes ?? null,
    grandTotal,
    firstName,
    lastName,
    email,
    phone: phone ?? null,
    wishes: normalizeWishes(wishes),
    lang: normalizeLang(lang),
  });

  mailService.notifyNewBooking(booking);

  return booking;
}

// Ручне блокування днів (наприклад, бронь прийшла з Booking.com).
// Зберігається як запис зі status 'blocked': календар сайту і createBooking
// бачать його як зайняті дні, листів ніхто не отримує.
async function createBlock(payload = {}) {
  const { roomId, dateFrom, dateTo, note } = payload;

  if (!roomId || !DATE_RE.test(String(dateFrom || '')) || !DATE_RE.test(String(dateTo || ''))) {
    throw new ServiceError(400, 'Apartment, Anreise- und Abreisedatum sind erforderlich.');
  }
  if (new Date(dateFrom) >= new Date(dateTo)) {
    throw new ServiceError(400, 'Das Abreisedatum muss nach dem Anreisedatum liegen.');
  }
  if (await isRoomBooked(roomId, dateFrom, dateTo)) {
    throw new ServiceError(409, 'In diesem Zeitraum gibt es bereits eine Buchung oder Sperre.');
  }

  const nights = Math.round((new Date(dateTo) - new Date(dateFrom)) / 86400000);
  const reason = typeof note === 'string' && note.trim() ? note.trim().slice(0, 80) : 'Booking.com';

  return Booking.create({
    roomId,
    roomName: null,
    dateFrom,
    dateTo,
    nights,
    adults: 1,
    children: 0,
    childrenAges: [],
    hasDog: false,
    pricePerNight: 0,
    roomTotal: 0,
    kurtaxTotal: 0,
    rateType: 'flexible',
    grandTotal: 0,
    firstName: 'Gesperrt',
    lastName: reason,
    email: 'sperre@wilena.invalid',
    status: 'blocked',
    lang: 'de',
  });
}

function assertNotBlocked(booking) {
  if (booking.status === 'blocked') {
    throw new ServiceError(409, 'Das ist eine Sperre (kein Gast). Bitte nur löschen.');
  }
}

async function listBookings(roomId) {
  const where = roomId ? { roomId } : {};
  return Booking.findAll({ where, order: [['dateFrom', 'ASC']] });
}

async function updateBookingById(id, payload) {
  const booking = await Booking.findByPk(id);
  if (!booking) {
    throw new ServiceError(404, 'Бронювання не знайдено.');
  }

  const {
    roomId, roomName, dateFrom, dateTo, nights,
    adults, children, childrenAges, hasDog, pets,
    pricePerNight, roomTotal, kurtaxTotal,
    rateType, rateDiscount,
    discountTitle, discountAmount, discountManualReview,
    packageTitle, packageIncludes, grandTotal,
    firstName, lastName, email, phone, wishes, paymentDeadline, lang,
  } = payload;
  const nextFrom = dateFrom ?? booking.dateFrom;
  const nextTo = dateTo ?? booking.dateTo;
  const nextRoomId = roomId ?? booking.roomId;

  if (new Date(nextFrom) >= new Date(nextTo)) {
    throw new ServiceError(400, 'dateFrom має бути раніше за dateTo.');
  }

  if (dateFrom || dateTo || roomId) {
    const existing = await Booking.findAll({ where: { roomId: nextRoomId } });
    const overlaps = existing.some(
      (b) => b.id !== id && b.status !== 'declined' && rangesOverlap(nextFrom, nextTo, b.dateFrom, b.dateTo)
    );
    if (overlaps) {
      throw new ServiceError(409, 'На ці дати апартамент вже заброньовано.');
    }
  }

  await booking.update({
    roomId: nextRoomId,
    roomName: roomName ?? booking.roomName,
    dateFrom: nextFrom,
    dateTo: nextTo,
    nights: nights ?? booking.nights,
    adults: adults ?? booking.adults,
    children: children ?? booking.children,
    childrenAges: childrenAges ?? booking.childrenAges,
    hasDog: hasDog ?? pets ?? booking.hasDog,
    pricePerNight: pricePerNight ?? booking.pricePerNight,
    roomTotal: roomTotal ?? booking.roomTotal,
    kurtaxTotal: kurtaxTotal ?? booking.kurtaxTotal,
    rateType: rateType !== undefined ? normalizeRate(rateType) : booking.rateType,
    rateDiscount: rateDiscount !== undefined ? rateDiscount : booking.rateDiscount,
    discountTitle: discountTitle ?? booking.discountTitle,
    discountAmount: discountAmount ?? booking.discountAmount,
    discountManualReview: discountManualReview ?? booking.discountManualReview,
    packageTitle: packageTitle ?? booking.packageTitle,
    packageIncludes: packageIncludes ?? booking.packageIncludes,
    grandTotal: grandTotal ?? booking.grandTotal,
    firstName: firstName ?? booking.firstName,
    lastName: lastName ?? booking.lastName,
    email: email ?? booking.email,
    phone: phone ?? booking.phone,
    wishes: wishes !== undefined ? normalizeWishes(wishes) : booking.wishes,
    lang: lang !== undefined ? normalizeLang(lang) : booking.lang,
    paymentDeadline: paymentDeadline !== undefined ? (paymentDeadline || null) : booking.paymentDeadline,
  });

  return booking;
}

// POST /bookings/:id/confirm — власник підтверджує запит.
// Спочатку надсилаємо лист гостю; статус міняємо, лише якщо лист пішов.
async function confirmBookingById(id, body = {}) {
  const booking = await Booking.findByPk(id);
  if (!booking) throw new ServiceError(404, 'Buchung nicht gefunden.');
  assertNotBlocked(booking);
  if (booking.status === 'paid') {
    throw new ServiceError(409, 'Diese Buchung ist bereits bezahlt.');
  }
  if (booking.status === 'declined') {
    throw new ServiceError(409, 'Diese Anfrage wurde bereits abgelehnt.');
  }

  const total = round2(body.grandTotal ?? booking.grandTotal);
  if (!(total > 0)) throw new ServiceError(400, 'Gesamtpreis ist ungültig.');
  if (!DATE_RE.test(String(body.paymentDeadline || ''))) {
    throw new ServiceError(400, 'Bitte eine Zahlungsfrist angeben.');
  }
  const salutation = normalizeSalutation(body.salutation);
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 1000) : '';

  const next = {
    ...booking.toJSON(),
    grandTotal: total,
    paymentDeadline: body.paymentDeadline,
    salutation,
  };

  try {
    await mailService.sendBookingConfirmation(next, { note });
  } catch (err) {
    console.error('Buchungsbestätigung konnte nicht gesendet werden:', err.message);
    throw new ServiceError(502, `Die E-Mail an den Gast konnte nicht gesendet werden (${err.message}). Die Buchung wurde nicht geändert.`);
  }

  await booking.update({
    grandTotal: total,
    paymentDeadline: body.paymentDeadline,
    salutation,
    status: 'awaiting_payment',
    confirmedAt: new Date(),
  });
  return booking;
}

// POST /bookings/:id/decline — власник відмовляє (немає місць) і за бажанням
// пропонує альтернативу. Лист гостю йде першим; статус міняємо, лише якщо він пішов.
async function declineBookingById(id, body = {}) {
  const booking = await Booking.findByPk(id);
  if (!booking) throw new ServiceError(404, 'Buchung nicht gefunden.');
  assertNotBlocked(booking);
  if (booking.status === 'paid') {
    throw new ServiceError(409, 'Eine bezahlte Buchung kann nicht abgelehnt werden. Bitte löschen oder stornieren Sie sie manuell.');
  }
  if (booking.status === 'declined') {
    throw new ServiceError(409, 'Diese Anfrage wurde bereits abgelehnt.');
  }

  const clean = (v) => (typeof v === 'string' ? v.trim().slice(0, 1000) : '');
  const alternative = clean(body.alternative);
  const note = clean(body.note);
  const salutation = normalizeSalutation(body.salutation);

  try {
    await mailService.sendBookingDecline(
      { ...booking.toJSON(), salutation },
      { alternative, note }
    );
  } catch (err) {
    console.error('Absage konnte nicht gesendet werden:', err.message);
    throw new ServiceError(502, `Die E-Mail an den Gast konnte nicht gesendet werden (${err.message}). Der Status wurde nicht geändert.`);
  }

  await booking.update({ status: 'declined', salutation, declinedAt: new Date() });
  return booking;
}

// POST /bookings/:id/payment — оплату отримано
async function confirmPaymentById(id) {
  const booking = await Booking.findByPk(id);
  if (!booking) throw new ServiceError(404, 'Buchung nicht gefunden.');
  assertNotBlocked(booking);
  if (booking.status === 'paid') {
    throw new ServiceError(409, 'Die Zahlung wurde bereits bestätigt.');
  }
  if (booking.status !== 'awaiting_payment') {
    throw new ServiceError(409, 'Bitte bestätigen Sie zuerst die Buchung.');
  }

  try {
    await mailService.sendPaymentConfirmation(booking.toJSON());
  } catch (err) {
    console.error('Zahlungsbestätigung konnte nicht gesendet werden:', err.message);
    throw new ServiceError(502, `Die E-Mail an den Gast konnte nicht gesendet werden (${err.message}). Der Status wurde nicht geändert.`);
  }

  await booking.update({ status: 'paid', paidAt: new Date() });
  return booking;
}

async function deleteBookingById(id) {
  const deleted = await Booking.destroy({ where: { id } });
  if (!deleted) {
    throw new ServiceError(404, 'Бронювання не знайдено.');
  }
}

module.exports = {
  ServiceError,
  createBooking,
  createBlock,
  listBookings,
  updateBookingById,
  confirmBookingById,
  confirmPaymentById,
  declineBookingById,
  deleteBookingById,
};
