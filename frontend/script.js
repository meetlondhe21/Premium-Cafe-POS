// 1. Global Variables
let cart = [];
let total = 0;
let allItems = [];

const imageMap = {
    "coffee": "images/coffee.jpg",
    "tea": "images/tea.jpg",
    "cold coffee": "images/cold-coffee.jpg",
    "cappuccino": "images/coffee.jpg",
    "latte": "images/coffee.jpg",
    "burger": "images/burger.jpg",
    "sandwich": "images/burger.jpg",
    "fries": "images/fries.jpg",
    "pizza": "images/pizza.jpg",
    "cake": "images/cake.jpg",
    "ice": "images/icecream.jpg"
};

// 2. Core Logic: Loading Data
async function loadMenu() {
    const menuDiv = document.getElementById("menu");
    if(!menuDiv) return;
    
    menuDiv.innerHTML = "<p style='grid-column: 1/-1; text-align:center;'>Brewing your menu... ☕</p>";

    try {
        const res = await fetch("http://localhost:5000/items");
        const data = await res.json();

        allItems = data.map(item => {
            let category = "other";
            const name = (item.name || "").toLowerCase();

            if (name.includes("coffee") || name.includes("tea")) category = "beverage";
            else if (name.includes("burger") || name.includes("sandwich") || name.includes("fries")) category = "fastfood";
            else if (name.includes("pizza")) category = "pizza";
            else if (name.includes("maggi") || name.includes("pasta")) category = "snacks";
            else if (name.includes("cake") || name.includes("ice")) category = "dessert";

            return { ...item, category };
        });

        displayMenu(allItems);
    } catch (err) {
        console.error("Error loading menu:", err);
        menuDiv.innerHTML = "<p style='grid-column: 1/-1; text-align:center; color:#ff7f50;'>⚠️ Connection Error: Is the backend server running?</p>";
    }
}

// 3. UI: Displaying Menu
function displayMenu(items) {
    const menuDiv = document.getElementById("menu");
    menuDiv.innerHTML = "";

    items.forEach(item => {
        let img = "images/default.jpg"; 
        const name = item.name.toLowerCase();

        for (let key in imageMap) {
            if (name.includes(key)) {
                img = imageMap[key];
                break;
            }
        }

        const div = document.createElement("div");
        div.className = "card";
        div.innerHTML = `
            <img src="${img}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=300'">
            <h4>${item.name}</h4>
            <p>₹${item.price}</p>
            <button onclick='handleAddToCart("${item._id}")'>Add to Order</button>
        `;
        menuDiv.appendChild(div);
    });
}

// 4. Cart Logic (The "Missing Links")
function handleAddToCart(id) {
    const item = allItems.find(i => i._id === id);
    if (item) {
        addToCart(item);
    }
}

function addToCart(item) {
    const existing = cart.find(i => i._id === item._id);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({ ...item, qty: 1 });
    }
    updateCart();
}

function updateCart() {
    const cartList = document.getElementById("cart");
    if(!cartList) return;
    
    cartList.innerHTML = "";
    total = 0;

    cart.forEach(i => {
        total += i.price * i.qty;
        const li = document.createElement("li");
        li.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; width: 100%; margin-bottom: 10px;">
                <span><strong>${i.name}</strong> (₹${i.price})</span>
                <div>
                    <button onclick="decreaseQty('${i._id}')">-</button>
                    <span style="margin: 0 10px;">${i.qty}</span>
                    <button onclick="increaseQty('${i._id}')">+</button>
                </div>
            </div>
        `;
        cartList.appendChild(li);
    });

    document.getElementById("total").innerText = total;
}

// 5. Quantity Controls
function increaseQty(id) {
    const item = cart.find(i => i._id === id);
    if (item) item.qty++;
    updateCart();
}

function decreaseQty(id) {
    const item = cart.find(i => i._id === id);
    if (item.qty > 1) {
        item.qty--;
    } else {
        cart = cart.filter(i => i._id !== id);
    }
    updateCart();
}

// 6. Filtering
function filterMenu(category) {
    document.querySelectorAll('.filters button').forEach(btn => {
        btn.classList.remove('active');
        if(btn.innerText.toLowerCase().includes(category) || (category === 'all' && btn.innerText === 'All')) {
            btn.classList.add('active');
        }
    });

    const filtered = (category === "all") ? allItems : allItems.filter(i => i.category === category);
    displayMenu(filtered);
}

// 7. Place Order
async function placeOrder() {
    const name = document.getElementById("name").value;
    const phone = document.getElementById("phone").value;
    const email = document.getElementById("email").value;

    if (!name || !phone || !email || cart.length === 0) {
        alert("Please fill details and add items to cart!");
        return;
    }

    const orderData = { customerName: name, phone, email, items: cart, totalAmount: total };

    try {
        const res = await fetch("http://localhost:5000/create-order", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(orderData)
        });

        if (res.ok) {
            alert("Order placed successfully!");
            cart = [];
            updateCart();
            document.getElementById("name").value = "";
            document.getElementById("phone").value = "";
            document.getElementById("email").value = "";
        }
    } catch (err) {
        alert("Error placing order");
    }
}

// 8. INITIALIZE
loadMenu();