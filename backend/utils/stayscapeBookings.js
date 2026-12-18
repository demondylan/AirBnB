const { sequelize, Spot, Booking } = require('../db/models');
const { Op, Transaction } = require('sequelize');
class BookingError extends Error { constructor(status, message) { super(message); this.status = status; } }
const fail = (status, message) => { throw new BookingError(status, message); };
function dates(body, today = new Date().toISOString().slice(0,10)) {
  const {startDate, endDate} = body || {};
  const valid = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value;
  if (!valid(startDate) || !valid(endDate)) fail(400, 'Use valid YYYY-MM-DD check-in and checkout dates');
  if (startDate < today) fail(400, 'Check-in cannot be in the past (UTC)');
  if (endDate <= startDate) fail(400, 'Checkout must be after check-in');
  return {startDate, endDate};
}
function transaction(fn) {
  const options = sequelize.getDialect() === 'sqlite' ? {type: Transaction.TYPES.IMMEDIATE} : {isolationLevel: Transaction.ISOLATION_LEVELS.READ_COMMITTED};
  return sequelize.transaction(options, fn);
}
async function lockedSpot(id, t) {
  const spot = await Spot.findByPk(id, {transaction:t, lock:t.LOCK.UPDATE});
  if (!spot) fail(404, "Spot couldn't be found");
  return spot;
}
async function available(id, range, t, except) {
  const where = {spotid:id, startDate:{[Op.lt]:range.endDate}, endDate:{[Op.gt]:range.startDate}};
  if (except != null) where.id = {[Op.ne]:except};
  if (await Booking.findOne({where, transaction:t})) fail(409, 'These dates are already reserved');
}
async function create(id, user, body) {
  const range = dates(body);
  return transaction(async t => {
    const spot = await lockedSpot(id,t);
    if (Number(spot.ownerId) === Number(user)) fail(403, 'You cannot reserve your own property');
    await available(spot.id,range,t);
    return Booking.create({userid:user, spotid:spot.id, ...range},{transaction:t});
  });
}
async function owned(id,user,t) {
  const booking = await Booking.findByPk(id,{transaction:t});
  if (!booking) fail(404, "Booking couldn't be found");
  if (Number(booking.userid) !== Number(user)) fail(403, 'Only the guest who booked can manage this reservation');
  await lockedSpot(booking.spotid,t);
  const current = await Booking.findByPk(id,{transaction:t,lock:t.LOCK.UPDATE});
  if (!current) fail(404, "Booking couldn't be found");
  if (Number(current.userid) !== Number(user)) fail(403,'Not your reservation');
  return current;
}
async function update(id,user,body) {
  const range=dates(body);
  return transaction(async t => {
    const booking=await owned(id,user,t);
    await available(booking.spotid,range,t,booking.id);
    return booking.update(range,{transaction:t});
  });
}
async function cancel(id,user) {
  return transaction(async t => { const booking=await owned(id,user,t); await booking.destroy({transaction:t}); });
}
function respond(err,res,next) {
  if (err instanceof BookingError) return res.status(err.status).json({message:err.message});
  if (err.original && ['SQLITE_BUSY','SQLITE_LOCKED','40001','40P01'].includes(err.original.code)) return res.status(409).json({message:'Reservation changed concurrently. Please retry.'});
  return next(err);
}
module.exports={create,update,cancel,respond,dates};
