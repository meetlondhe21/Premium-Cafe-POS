let allOrders = [];

async function loadBills() {
    // FIX: Changed "bills" to "bills-grid" to match your HTML
    const container = document.getElementById("bills-grid"); 
    
    if (!container) {
        console.error("Error: Could not find element with ID 'bills-grid' in your HTML.");
        return;
    }

    container.innerHTML = `<div class="loader">Brewing your history... ☕</div>`;

    try {
        const res = await fetch("http://localhost:5000/orders");
        if (!res.ok) throw new Error("Server response was not OK");
        
        allOrders = await res.json();
        
        const searchBox = document.getElementById("billSearch");
        if (searchBox && searchBox.value.trim() !== "") {
            filterBills();
        } else {
            renderBills(allOrders);
        }

    } catch (err) {
        console.error("Fetch Error:", err);
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align:center; padding: 40px; background: rgba(255,127,80,0.1); border-radius: 15px; border: 1px solid #ff7f50;">
                <h3 style="color: #ff7f50;">⚠️ Connection Error</h3>
                <p style="color: #fff;">Is your Node.js server running on port 5000?</p>
                <button class="secondary-btn" onclick="loadBills()" style="width: auto; margin-top: 15px; background: #6366f1; color: white; border:none; padding: 10px 20px; border-radius: 8px; cursor: pointer;">
                    Retry Connection
                </button>
            </div>`;
    }
}

function renderBills(data) {
    const container = document.getElementById("bills-grid");
    
    if (!container) return;

    container.innerHTML = "";

    if (data.length === 0) {
        container.innerHTML = `
            <div style="grid-column: 1/-1; text-align:center; padding: 50px;">
                <h2 style="opacity: 0.5; color: #94a3b8;">No Transactions Found</h2>
                <p style="color: #64748b;">Try placing an order in the POS first.</p>
            </div>`;
        return;
    }

    data.forEach(order => {
        const div = document.createElement("div");
        div.className = "bill-card";

        const itemsHTML = order.items.map(item => `
            <div class="item-row">
                <span>${item.name} <small>(x${item.qty})</small></span>
                <span>₹${item.price * item.qty}</span>
            </div>
        `).join('');

        const orderDate = new Date(order.createdAt).toLocaleString('en-IN', {
            day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit'
        });

        div.innerHTML = `
            <div class="bill-header">
                <div>
                    <h3>${order.customerName || 'Walk-in Customer'}</h3>
                    <span class="bill-date">📞 ${order.phone || 'N/A'}</span>
                </div>
                <div style="text-align:right;">
                    <span class="badge">PAID</span>
                    <div class="bill-date" style="margin-top: 5px;">${orderDate}</div>
                </div>
            </div>

            <div class="items-container">
                ${itemsHTML}
            </div>

            <div class="bill-total">
                <span style="color: #94a3b8; font-size: 0.9rem; font-weight: 400;">Total Amount</span>
                <span>₹${order.totalAmount}</span>
            </div>
        `;
        container.appendChild(div);
    });
}

function filterBills() {
    const term = document.getElementById("billSearch")?.value.toLowerCase() || "";
    const filtered = allOrders.filter(order => {
        // Safe check in case customerName or phone is missing in DB
        const name = order.customerName ? order.customerName.toLowerCase() : "";
        const phone = order.phone ? order.phone : "";
        return name.includes(term) || phone.includes(term);
    });
    renderBills(filtered);
}

window.onload = loadBills;