// 🔒 1. SECURITY CHECK: Redirect immediately if not logged in
if (localStorage.getItem('isAdmin') !== 'true') {
    window.location.href = 'login.html';
}

// 🚪 2. LOGOUT FUNCTION
window.logout = function() {
    localStorage.removeItem('isAdmin');
    window.location.href = 'login.html';
};

// 📊 3. LOAD ANALYTICS & RECENT ORDERS
async function loadDashboardData() {
    try {
        const res = await fetch("http://localhost:5000/admin/stats");
        const stats = await res.json();

        // Update Stats UI
        document.getElementById("totalRevenue").innerText = `₹${stats.totalRevenue}`;
        document.getElementById("totalOrders").innerText = stats.totalOrders;
        document.getElementById("avgOrder").innerText = `₹${stats.avgOrderValue}`;

        // Load Recent Orders into the table
        const orderRes = await fetch("http://localhost:5000/orders");
        const orders = await orderRes.json();
        const tableBody = document.getElementById("adminOrderTable");
        tableBody.innerHTML = "";

        orders.slice(0, 10).forEach(order => {
            const date = new Date(order.createdAt).toLocaleDateString();
            tableBody.innerHTML += `
                <tr>
                    <td>${order.customerName}</td>
                    <td>${order.phone}</td>
                    <td style="color: #6366f1; font-weight: bold;">₹${order.totalAmount}</td>
                    <td>${date}</td>
                </tr>
            `;
        });
    } catch (err) {
        console.error("Dashboard Load Error:", err);
    }
}

// 📅 4. LOAD TABLE BOOKINGS
async function loadBookings() {
    try {
        const res = await fetch("http://localhost:5000/admin/bookings");
        const bookings = await res.json();
        const tableBody = document.getElementById("bookingTable");
        
        tableBody.innerHTML = bookings.map(b => `
            <tr>
                <td>${b.customerName}<br><small>${b.phone}</small></td>
                <td>Table ${b.tableNumber}</td>
                <td>${new Date(b.dateTime).toLocaleString()}</td>
                <td>${b.guests}</td>
                <td style="color: ${b.status === 'Approved' ? '#22c55e' : b.status === 'Rejected' ? '#ef4444' : '#f59e0b'}">
                    ${b.status}
                </td>
                <td>
                    ${b.status === 'Pending' ? `
                        <button onclick="updateBooking('${b._id}', 'Approved')" style="background:#22c55e; border:none; padding:5px 10px; border-radius:4px; color:white; cursor:pointer;">Approve</button>
                        <button onclick="updateBooking('${b._id}', 'Rejected')" style="background:#ef4444; border:none; padding:5px 10px; border-radius:4px; color:white; cursor:pointer;">Reject</button>
                    ` : '<span style="color:#94a3b8">Processed</span>'}
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error("Booking Load Error:", err);
    }
}

async function updateBooking(id, status) {
    await fetch(`http://localhost:5000/admin/update-booking/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
    });
    loadBookings();
}

// 🍔 5. MANAGE MENU INVENTORY
async function loadInventory() {
    try {
        const res = await fetch("http://localhost:5000/items");
        const items = await res.json();
        const tableBody = document.getElementById("inventoryTable");
        tableBody.innerHTML = "";

        items.forEach(item => {
            tableBody.innerHTML += `
                <tr>
                    <td>${item.name}</td>
                    <td>${item.category}</td>
                    <td>₹${item.price}</td>
                    <td>
                        <button onclick="deleteItem('${item._id}')" style="background:#ef4444; border:none; padding:5px 10px; border-radius:4px; color:white; cursor:pointer;">Delete</button>
                    </td>
                </tr>
            `;
        });
    } catch (err) {
        console.error("Inventory Load Error:", err);
    }
}

async function addItem(event) {
    event.preventDefault();
    const item = {
        name: document.getElementById("name").value,
        price: document.getElementById("price").value,
        category: document.getElementById("category").value
    };

    await fetch("http://localhost:5000/add-item", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
    });
    
    document.getElementById("addItemForm").reset();
    loadInventory();
}

async function deleteItem(id) {
    if (confirm("Are you sure you want to delete this item?")) {
        await fetch(`http://localhost:5000/delete-item/${id}`, { method: "DELETE" });
        loadInventory();
    }
}

// 🚀 6. INITIALIZE ALL DATA ON LOAD
window.onload = function() {
    loadDashboardData();
    loadBookings();
    loadInventory();
};