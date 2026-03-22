const MENU_ITEMS = [
  { id: 'item1', name: 'Poha', price: 20, popular: true },
  { id: 'item2', name: 'Chapati Bhaji', price: 30, popular: false },
  { id: 'item3', name: 'Dal Rice', price: 30, popular: false },
  { id: 'item4', name: 'Fried Rice', price: 30, popular: false },
  { id: 'item5', name: 'Thali', price: 57, popular: true },
  { id: 'item6', name: 'Tea', price: 10, popular: false }
];

let cart = {}; // { itemId: quantity }
let monthlyBalance = 0;
let messBalance = 0;
let paymentHistory = [];
let currentMeal = null; // Breakfast, Lunch, Dinner
let feedbacks = []; // Array of feedback objects

const MEAL_PRICES = {
    'Breakfast': 20,
    'Lunch': 40,
    'Dinner': 35
};

document.addEventListener('DOMContentLoaded', () => {
    initApp();
    setupNavigation();
});

function initApp() {
    if (localStorage.getItem('ce_logged_in') !== 'true') {
        window.location.href = 'index.html';
        return;
    }
    initTheme();
    loadData();
    
    // Canteen
    renderMenu();
    updateCartUI();
    document.getElementById('placeOrderBtn').addEventListener('click', placeOrder);
    document.getElementById('repeatLastOrderBtn').addEventListener('click', repeatLastOrder);
    
    const searchInput = document.getElementById('canteenSearchInput');
    if (searchInput) searchInput.addEventListener('input', handleCanteenSearch);
    
    const payBtn = document.getElementById('payNowBtn');
    if (payBtn) payBtn.addEventListener('click', processPayment);
    
    // Mess
    document.querySelectorAll('.select-meal-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const meal = e.target.closest('.meal-card').dataset.meal;
            selectMeal(meal);
        });
    });

    // Make meal cards clickable whole area
    document.querySelectorAll('.meal-card').forEach(card => {
        card.addEventListener('click', (e) => {
            const meal = e.currentTarget.dataset.meal;
            selectMeal(meal);
        });
    });
    
    // Feedback
    setupFeedbackStars();
    document.getElementById('feedbackForm').addEventListener('submit', submitFeedback);
    document.getElementById('cancelEditBtn').addEventListener('click', cancelFeedbackEdit);
    document.getElementById('feedbackFilter').addEventListener('change', renderFeedbackList);
    
    // Global Modals
    document.getElementById('closeSuccessModalBtn').addEventListener('click', () => {
        document.getElementById('successModal').classList.remove('active');
    });

    document.getElementById('logoutBtn').addEventListener('click', (e) => {
        e.preventDefault();
        localStorage.removeItem('ce_logged_in');
        window.location.href = 'index.html';
    });
    
    document.getElementById('darkModeToggle').addEventListener('change', toggleTheme);
}

// ------------------- NAVIGATION ------------------- //
function setupNavigation() {
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');

    if (mobileBtn && navLinks) {
        mobileBtn.addEventListener('click', () => {
            mobileBtn.classList.toggle('active');
            navLinks.classList.toggle('nav-active');
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.navbar') && navLinks.classList.contains('nav-active')) {
                mobileBtn.classList.remove('active');
                navLinks.classList.remove('nav-active');
            }
        });
    }

    document.querySelectorAll('.nav-item[data-target]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            switchView(e.target.dataset.target);
        });
    });

    // Home cards
    document.querySelectorAll('.home-card').forEach(card => {
        card.addEventListener('click', (e) => {
            switchView(e.currentTarget.dataset.target);
        });
    });
}

function switchView(targetId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active-view');
    });
    document.getElementById(targetId).classList.add('active-view');

    document.querySelectorAll('.nav-item').forEach(link => {
        link.classList.remove('active');
        if (link.dataset.target === targetId) {
            link.classList.add('active');
        }
    });

    // Close mobile menu on navigate
    const mobileBtn = document.getElementById('mobileMenuBtn');
    const navLinks = document.getElementById('navLinks');
    if (mobileBtn && mobileBtn.classList.contains('active')) {
        mobileBtn.classList.remove('active');
        navLinks.classList.remove('nav-active');
    }

    // View specific triggers
    if (targetId === 'feedback-view') {
        renderFeedbackList();
        updateAverageRating();
    }
}

// ------------------- DATA LOAD ------------------- //
function loadData() {
    monthlyBalance = parseFloat(localStorage.getItem('ce_balance')) || 0;
    messBalance = parseFloat(localStorage.getItem('ce_mess_balance')) || 0;
    paymentHistory = JSON.parse(localStorage.getItem('ce_payment_history')) || [];
    updateBalanceDisplay();

    const savedMeal = localStorage.getItem('ce_today_meal');
    if (savedMeal) selectMeal(savedMeal, false);

    feedbacks = JSON.parse(localStorage.getItem('ce_feedbacks')) || [];
    
    const lastOrder = localStorage.getItem('ce_last_order');
    if (lastOrder && Object.keys(JSON.parse(lastOrder)).length > 0) {
        document.getElementById('repeatLastOrderBtn').style.display = 'block';
    }
}

// ------------------- CANTEEN ------------------- //
function renderMenu(itemsToRender = MENU_ITEMS) {
    const menuList = document.getElementById('menuList');
    menuList.innerHTML = '';
    
    itemsToRender.forEach(item => {
        const qty = cart[item.id] || 0;
        const card = document.createElement('div');
        card.className = 'menu-card';
        card.innerHTML = `
            <div class="menu-info">
                <div class="item-name">${item.name} ${item.popular ? '<span class="popular-badge">Popular</span>' : ''}</div>
                <div class="item-price">₹${item.price}</div>
            </div>
            <div class="quantity-selector">
                <button class="qty-btn" onclick="updateQuantity('${item.id}', -1)">-</button>
                <div class="qty-display" id="qty-${item.id}">${qty}</div>
                <button class="qty-btn" onclick="updateQuantity('${item.id}', 1)">+</button>
            </div>
        `;
        menuList.appendChild(card);
    });
}

function handleCanteenSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const filtered = MENU_ITEMS.filter(item => item.name.toLowerCase().includes(query));
    
    renderMenu(filtered);
    
    const noResultsMsg = document.getElementById('noResultsMessage');
    if (filtered.length === 0) {
        noResultsMsg.style.display = 'block';
    } else {
        noResultsMsg.style.display = 'none';
    }
}

window.updateQuantity = function(itemId, change) {
    const currentQty = cart[itemId] || 0;
    let newQty = currentQty + change;
    if (newQty < 0) newQty = 0;
    
    if (newQty === 0) delete cart[itemId];
    else cart[itemId] = newQty;
    
    document.getElementById(`qty-${itemId}`).textContent = newQty;
    updateCartUI();
}

function updateCartUI() {
    const cartItemsContainer = document.getElementById('cartItems');
    const itemsCountText = document.getElementById('itemsCount');
    const grandTotalText = document.getElementById('grandTotal');
    const placeOrderBtn = document.getElementById('placeOrderBtn');
    
    cartItemsContainer.innerHTML = '';
    let totalItems = 0;
    let grandTotal = 0;
    const selectedItemIds = Object.keys(cart);
    
    if (selectedItemIds.length === 0) {
        cartItemsContainer.innerHTML = '<div class="empty-cart">No items selected</div>';
        itemsCountText.textContent = '0 items selected';
        grandTotalText.textContent = '₹0';
        placeOrderBtn.disabled = true;
        return;
    }
    
    selectedItemIds.forEach(id => {
        const qty = cart[id];
        const item = MENU_ITEMS.find(m => m.id === id);
        const itemTotal = qty * item.price;
        totalItems += qty;
        grandTotal += itemTotal;
        
        cartItemsContainer.innerHTML += `
            <div class="cart-item-row">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-totals">
                    <span class="cart-qty">${qty}x</span>
                    <span class="cart-price">₹${itemTotal}</span>
                </div>
            </div>
        `;
    });
    
    itemsCountText.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''} selected`;
    grandTotalText.textContent = `₹${grandTotal}`;
    placeOrderBtn.disabled = false;
}

function calculateTotal() {
    return Object.keys(cart).reduce((total, id) => {
        const item = MENU_ITEMS.find(m => m.id === id);
        return total + (item.price * cart[id]);
    }, 0);
}

function placeOrder() {
    if (Object.keys(cart).length === 0) return;
    
    const total = calculateTotal();
    monthlyBalance += total;
    localStorage.setItem('ce_balance', monthlyBalance);
    updateBalanceDisplay();

    const tokenNum = Math.floor(1000 + Math.random() * 9000);
    const orderData = { token: tokenNum, items: { ...cart }, total, date: new Date().toISOString() };
    
    let orders = JSON.parse(localStorage.getItem('ce_orders') || '[]');
    orders.push(orderData);
    localStorage.setItem('ce_orders', JSON.stringify(orders));
    
    localStorage.setItem('ce_last_order', JSON.stringify(cart));
    document.getElementById('repeatLastOrderBtn').style.display = 'block';
    
    showSuccessModal('Order Placed', `Amount <strong>₹${total}</strong> added to monthly balance.<br/><br/>Your Token Number is: <strong style="font-size: 1.5rem; color: var(--primary-color)">${tokenNum}</strong>`);
    
    cart = {};
    renderMenu();
    updateCartUI();
}

function repeatLastOrder() {
    const lastOrder = localStorage.getItem('ce_last_order');
    if (lastOrder) {
        cart = JSON.parse(lastOrder);
        renderMenu();
        updateCartUI();
    }
}

function updateBalanceDisplay() {
    document.getElementById('monthlyBalanceDisplay').textContent = `₹${monthlyBalance}`;
    document.getElementById('messBalanceDisplay').textContent = `₹${messBalance}`;
    updatePaymentUI();
}

// ------------------- MESS MODULE ------------------- //
function selectMeal(meal, notify = true) {
    currentMeal = meal;
    localStorage.setItem('ce_today_meal', meal);
    document.getElementById('currentMealDisplay').textContent = meal;
    
    document.querySelectorAll('.meal-card').forEach(card => card.classList.remove('selected'));
    const targetCard = document.querySelector(`.meal-card[data-meal="${meal}"]`);
    if(targetCard) targetCard.classList.add('selected');
    
    if(notify) {
        const price = MEAL_PRICES[meal];
        if (price) {
            messBalance += price;
            localStorage.setItem('ce_mess_balance', messBalance);
            updateBalanceDisplay();
            showSuccessModal('Meal Selected', `Today's meal changed to <strong>${meal}</strong>.<br/><br/>Amount <strong>₹${price}</strong> added to Mess Balance.`);
        } else {
            showSuccessModal('Meal Selected', `Today's meal changed to <strong>${meal}</strong>`);
        }
    }
}

// ------------------- PAYMENT MODULE ------------------- //
function updatePaymentUI() {
    const paymentCanteenDue = document.getElementById('paymentCanteenDue');
    if (!paymentCanteenDue) return; // safeguard if element not yet tracked
    
    paymentCanteenDue.textContent = `₹${monthlyBalance}`;
    document.getElementById('paymentMessDue').textContent = `₹${messBalance}`;
    const total = monthlyBalance + messBalance;
    document.getElementById('paymentTotalDue').textContent = `₹${total}`;
    
    const payBtn = document.getElementById('payNowBtn');
    if (total === 0) {
        payBtn.disabled = true;
        payBtn.textContent = 'No Dues';
    } else {
        payBtn.disabled = false;
        payBtn.textContent = 'Pay Now';
    }
    
    renderPaymentHistory();
}

function processPayment() {
    const total = monthlyBalance + messBalance;
    if (total === 0) return;
    
    const record = {
        id: Date.now().toString(),
        date: new Date().toISOString(),
        canteenAmount: monthlyBalance,
        messAmount: messBalance,
        totalAmount: total
    };
    
    paymentHistory.unshift(record);
    localStorage.setItem('ce_payment_history', JSON.stringify(paymentHistory));
    
    monthlyBalance = 0;
    messBalance = 0;
    localStorage.setItem('ce_balance', monthlyBalance);
    localStorage.setItem('ce_mess_balance', messBalance);
    
    // Clear today's meal selection if desired, but user just asked for balance clear.
    
    updateBalanceDisplay();
    
    showSuccessModal('Payment Successful!', `You have successfully paid <strong>₹${total}</strong>.`);
}

function renderPaymentHistory() {
    const list = document.getElementById('paymentHistoryList');
    if (!list) return;
    list.innerHTML = '';
    
    if (paymentHistory.length === 0) {
        list.innerHTML = '<div class="empty-cart">No payment history</div>';
        return;
    }
    
    paymentHistory.forEach(record => {
        const dateStr = new Date(record.date).toLocaleDateString() + ' ' + new Date(record.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
        list.innerHTML += `
            <div class="payment-history-item">
                <div class="payment-history-date">${dateStr}</div>
                <div class="payment-history-amounts">
                    <div style="display: flex; justify-content: space-between;"><span>Canteen:</span> <span>₹${record.canteenAmount}</span></div>
                    <div style="display: flex; justify-content: space-between;"><span>Mess:</span> <span>₹${record.messAmount}</span></div>
                    <div class="grand-total-history" style="display: flex; justify-content: space-between;"><span>Total Paid:</span> <span>₹${record.totalAmount}</span></div>
                </div>
            </div>
        `;
    });
}

// ------------------- FEEDBACK MODULE ------------------- //
let currentRating = 0;

function setupFeedbackStars() {
    const stars = document.querySelectorAll('#pageStarRating span');
    stars.forEach(star => {
        star.addEventListener('click', (e) => {
            currentRating = parseInt(e.target.dataset.value);
            fillStars(currentRating);
        });
    });
}

function fillStars(rating) {
    document.querySelectorAll('#pageStarRating span').forEach(s => {
        s.classList.toggle('filled', parseInt(s.dataset.value) <= rating);
    });
}

function submitFeedback(e) {
    e.preventDefault();
    if (currentRating === 0) {
        alert("Please select a star rating!");
        return;
    }
    
    const category = document.getElementById('feedbackCategory').value;
    const comment = document.getElementById('pageFeedbackComment').value.trim();
    const editId = document.getElementById('editFeedbackId').value;
    
    if (editId) {
        // Edit Mode
        const index = feedbacks.findIndex(f => f.id === editId);
        if (index > -1) {
            feedbacks[index] = { ...feedbacks[index], rating: currentRating, category, comment, edited: true };
        }
    } else {
        // New Mode
        feedbacks.unshift({
            id: Date.now().toString(),
            rating: currentRating,
            category,
            comment,
            date: new Date().toISOString(),
            edited: false
        });
    }
    
    localStorage.setItem('ce_feedbacks', JSON.stringify(feedbacks));
    
    // Reset Form
    cancelFeedbackEdit();
    showSuccessModal('Thank You!', 'Your feedback has been submitted successfully.');
    
    renderFeedbackList();
    updateAverageRating();
}

function renderFeedbackList() {
    const container = document.getElementById('feedbackListContainer');
    const filter = document.getElementById('feedbackFilter').value;
    container.innerHTML = '';
    
    const filteredFeedbacks = feedbacks.filter(f => {
        if (filter === 'high') return f.rating >= 4;
        if (filter === 'low') return f.rating <= 3;
        return true;
    });
    
    if (filteredFeedbacks.length === 0) {
        container.innerHTML = '<div class="card text-center text-muted">No feedback found.</div>';
        return;
    }
    
    filteredFeedbacks.forEach(f => {
        const isLow = f.rating < 3;
        const dateStr = new Date(f.date).toLocaleDateString();
        container.innerHTML += `
            <div class="feedback-item ${isLow ? 'rating-low' : ''}">
                <div class="feedback-header">
                    <span class="feedback-rating">${'★'.repeat(f.rating)}${'☆'.repeat(5-f.rating)}</span>
                    <span class="feedback-category">${f.category}</span>
                </div>
                ${f.comment ? `<p>"${f.comment}"</p>` : `<p class="text-muted"><em>No comment provided.</em></p>`}
                <div class="feedback-meta">
                    <span>${dateStr} ${f.edited ? '(Edited)' : ''}</span>
                    <div class="feedback-actions">
                        <button class="secondary-btn small-btn" onclick="editFeedback('${f.id}')">Edit</button>
                        <button class="danger-btn small-btn" onclick="deleteFeedback('${f.id}')">Delete</button>
                    </div>
                </div>
            </div>
        `;
    });
}

function updateAverageRating() {
    const avgDisplay = document.getElementById('averageRatingDisplay');
    if (feedbacks.length === 0) {
        avgDisplay.textContent = '0.0';
        return;
    }
    const sum = feedbacks.reduce((acc, f) => acc + f.rating, 0);
    avgDisplay.textContent = (sum / feedbacks.length).toFixed(1);
}

window.deleteFeedback = function(id) {
    if (confirm('Are you sure you want to delete this feedback?')) {
        feedbacks = feedbacks.filter(f => f.id !== id);
        localStorage.setItem('ce_feedbacks', JSON.stringify(feedbacks));
        renderFeedbackList();
        updateAverageRating();
    }
}

window.editFeedback = function(id) {
    const feedback = feedbacks.find(f => f.id === id);
    if (!feedback) return;
    
    document.getElementById('editFeedbackId').value = feedback.id;
    document.getElementById('feedbackCategory').value = feedback.category;
    document.getElementById('pageFeedbackComment').value = feedback.comment;
    currentRating = feedback.rating;
    fillStars(currentRating);
    
    document.getElementById('submitPageFeedbackBtn').textContent = 'Update Feedback';
    document.getElementById('cancelEditBtn').style.display = 'inline-flex';
    
    // Scroll to form
    document.querySelector('.feedback-form-section').scrollIntoView({ behavior: 'smooth' });
}

function cancelFeedbackEdit() {
    document.getElementById('editFeedbackId').value = '';
    document.getElementById('feedbackForm').reset();
    currentRating = 0;
    fillStars(0);
    document.getElementById('submitPageFeedbackBtn').textContent = 'Submit Feedback';
    document.getElementById('cancelEditBtn').style.display = 'none';
}

// ------------------- UTILS ------------------- //
function showSuccessModal(title, msgHtml) {
    document.getElementById('successModalTitle').textContent = title;
    document.getElementById('successModalMessage').innerHTML = msgHtml;
    document.getElementById('successModal').classList.add('active');
}

function initTheme() {
    const savedTheme = localStorage.getItem('ce_theme') || 'light';
    const isDark = savedTheme === 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    document.querySelector('#darkModeToggle').checked = isDark;
}

function toggleTheme(e) {
    const isDark = e.target.checked;
    const theme = isDark ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ce_theme', theme);
}
