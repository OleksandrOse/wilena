'use strict';

const { Router } = require('express');
const bookingController = require('../controllers/bookingController');
const { catchError } = require('../utils/catchError');

const bookingRouter = new Router();

bookingRouter.post('/', catchError(bookingController.createBooking));
// Зовнішня бронь (Booking.com тощо): адмін блокує дні вручну
bookingRouter.post('/block', catchError(bookingController.createBlock));
bookingRouter.get('/', catchError(bookingController.getBookings));
bookingRouter.patch('/:id', catchError(bookingController.updateBooking));
bookingRouter.delete('/:id', catchError(bookingController.deleteBooking));

bookingRouter.post('/:id/confirm', catchError(bookingController.confirmBooking));
bookingRouter.post('/:id/decline', catchError(bookingController.declineBooking));
bookingRouter.post('/:id/payment', catchError(bookingController.confirmPayment));

module.exports = bookingRouter;
