'use strict';

const bookingService = require('../services/bookingService');

function handleServiceError(err, res, next) {
  if (err instanceof bookingService.ServiceError) {
    return res.status(err.status).json({ message: err.message, ...err.payload });
  }
  return next(err);
}

function serializeBooking(booking) {
  const json = booking.toJSON ? booking.toJSON() : booking;
  return { ...json, pets: json.hasDog };
}

async function createBooking(req, res, next) {
  try {
    const booking = await bookingService.createBooking(req.body);
    return res.status(201).json(serializeBooking(booking));
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

// POST /bookings/block — адмін блокує дні (бронь з Booking.com тощо)
async function createBlock(req, res, next) {
  try {
    const block = await bookingService.createBlock(req.body);
    return res.status(201).json(serializeBooking(block));
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

async function getBookings(req, res, next) {
  try {
    const { roomId } = req.query;
    const bookings = await bookingService.listBookings(roomId);
    return res.json(bookings.map(serializeBooking));
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

async function updateBooking(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await bookingService.updateBookingById(id, req.body);
    return res.json(serializeBooking(booking));
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

// POST /bookings/:id/confirm — власник підтверджує запит, гостю йде Buchungsbestätigung
async function confirmBooking(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await bookingService.confirmBookingById(id, req.body);
    return res.json(serializeBooking(booking));
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

// POST /bookings/:id/decline — відмова (немає місць) + опціональна альтернатива
async function declineBooking(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await bookingService.declineBookingById(id, req.body);
    return res.json(serializeBooking(booking));
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

// POST /bookings/:id/payment — оплату отримано, гостю йде "Zahlung bestätigt"
async function confirmPayment(req, res, next) {
  try {
    const { id } = req.params;
    const booking = await bookingService.confirmPaymentById(id);
    return res.json(serializeBooking(booking));
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

async function deleteBooking(req, res, next) {
  try {
    const { id } = req.params;
    await bookingService.deleteBookingById(id);
    return res.status(204).send();
  } catch (err) {
    return handleServiceError(err, res, next);
  }
}

module.exports = {
  createBooking,
  createBlock,
  getBookings,
  updateBooking,
  confirmBooking,
  confirmPayment,
  declineBooking,
  deleteBooking,
};
