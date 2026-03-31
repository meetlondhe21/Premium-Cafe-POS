const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const nodemailer = require("nodemailer");
const Booking = require("./models/booking");
const app = express();
app.use(cors());
app.use(express.json());

// 🔌 MongoDB Connection
mongoose.connect("mongodb://127.0.0.1:27017/billingDB")
    .then(() => console.log("🚀 MongoDB Connected Successfully"))
    .catch(err => console.error("❌ Connection Error:", err));

// 📦 Models
const Item = require("./models/Item");
const Order = require("./models/Order");


// 📧 Email Configuration
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "londhemeet15@gmail.com",
        pass: "nutg wxzx kxxx cnhp" 
    }
});

// --- 🍔 MENU ROUTES ---

app.get("/items", async (req, res) => {
    try {
        const items = await Item.find();
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch items" });
    }
});

app.post("/add-item", async (req, res) => {
    try {
        const item = new Item(req.body);
        await item.save();
        res.status(201).json(item);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.put("/update-item/:id", async (req, res) => {
    try {
        const updatedItem = await Item.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(updatedItem);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete("/delete-item/:id", async (req, res) => {
    try {
        await Item.findByIdAndDelete(req.params.id);
        res.json({ message: "Item deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: "Failed to delete item" });
    }
});

// --- 🧾 ORDER ROUTES ---

app.post("/create-order", async (req, res) => {
    try {
        const order = new Order(req.body);
        await order.save();

        let rows = "";
        order.items.forEach(item => {
            rows += `
                <tr>
                    <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.qty}</td>
                    <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price * item.qty}</td>
                </tr>`;
        });

        const mailOptions = {
            from: '"Premium Cafe" <londhemeet15@gmail.com>',
            to: order.email,
            subject: "Your Digital Receipt ☕",
            html: `
                <div style="font-family: sans-serif; max-width: 500px; margin: auto; border: 1px solid #eee; padding: 20px; border-radius: 15px;">
                    <h2 style="text-align: center; color: #6366f1;">Premium Cafe</h2>
                    <p>Hi <b>${order.customerName}</b>,</p>
                    <p>Thanks for your order! Here is your receipt:</p>
                    <table style="width: 100%; border-collapse: collapse;">
                        <thead>
                            <tr style="background: #f8f9fa;">
                                <th style="text-align: left; padding: 10px;">Item</th>
                                <th style="padding: 10px;">Qty</th>
                                <th style="text-align: right; padding: 10px;">Price</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                    <h3 style="text-align: right; margin-top: 20px; color: #6366f1;">Total: ₹${order.totalAmount}</h3>
                </div>`
        };

        await transporter.sendMail(mailOptions);
        res.json({ message: "Order saved & email sent!" });
    } catch (err) {
        res.status(500).json({ error: "Order saved, but email failed." });
    }
});

app.get("/orders", async (req, res) => {
    try {
        const orders = await Order.find().sort({ createdAt: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- 📅 BOOKING ROUTES ---

app.post("/book-table", async (req, res) => {
    try {
        const booking = new Booking(req.body);
        await booking.save();
        res.status(201).json({ message: "Booking request sent! Waiting for admin approval." });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

app.get("/admin/bookings", async (req, res) => {
    try {
        const bookings = await Booking.find().sort({ createdAt: -1 });
        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put("/admin/update-booking/:id", async (req, res) => {
    try {
        const { status } = req.body;
        await Booking.findByIdAndUpdate(req.params.id, { status });
        res.json({ message: `Booking ${status}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- 📊 ADMIN ANALYTICS ---

app.get("/admin/stats", async (req, res) => {
    try {
        const orders = await Order.find();
        const totalRevenue = orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const uniqueCustomers = new Set(orders.map(o => o.phone)).size;

        res.json({
            totalRevenue,
            totalOrders: orders.length,
            uniqueCustomers,
            avgOrderValue: orders.length > 0 ? (totalRevenue / orders.length).toFixed(2) : 0
        });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch stats" });
    }
});
app.post("/book-table", async (req, res) => {
    try {
        const booking = new Booking(req.body);
        await booking.save();
        res.status(201).json({ message: "Booking request sent! Waiting for admin approval." });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});
const PORT = 5000;
app.listen(PORT, () => console.log(`🛰️ Server running on http://localhost:${PORT}`));