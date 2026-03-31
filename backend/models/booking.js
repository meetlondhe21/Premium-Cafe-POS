const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    customerName: String,
    phone: String,
    guests: Number,
    dateTime: Date,
    tableNumber: String,
    status: { type: String, default: "Pending" },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Booking", bookingSchema);