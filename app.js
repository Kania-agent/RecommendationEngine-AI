/* RecommendationEngine-AI — App Logic */
document.addEventListener('DOMContentLoaded', () => {
    // Users
    const users = {
        guest: { name: 'Guest User', tier: 'Free Tier', avatar: '👤', purchases: 0, wishlist: 0, score: 0 },
        alice: { name: 'Alice Chen', tier: 'Gold Member', avatar: '👩‍💻', purchases: 47, wishlist: 12, score: 94, prefs: { electronics: 92, books: 78, home: 65, clothing: 45 } },
        bob: { name: 'Bob Martinez', tier: 'Silver Member', avatar: '👨‍🎨', purchases: 23, wishlist: 8, score: 87, prefs: { clothing: 88, home: 72, electronics: 55, books: 40 } },
        carol: { name: 'Carol Johnson', tier: 'Platinum Member', avatar: '👩‍🔬', purchases: 112, wishlist: 34, score: 97, prefs: { books: 95, electronics: 82, home: 70, clothing: 62 } },
    };

    const products = [
        { id: 1, name: 'Wireless Noise-Canceling Headphones', emoji: '🎧', category: 'electronics', price: '$249.99', badge: 'trending', sim: 96 },
        { id: 2, name: 'Mechanical Keyboard RGB', emoji: '⌨️', category: 'electronics', price: '$179.99', badge: 'new', sim: 93 },
        { id: 3, name: 'Ultra-Slim Laptop Stand', emoji: '💻', category: 'electronics', price: '$59.99', badge: '', sim: 88 },
        { id: 4, name: 'Smart LED Desk Lamp', emoji: '💡', category: 'home', price: '$89.99', badge: 'sale', sim: 85 },
        { id: 5, name: 'Ergonomic Office Chair', emoji: '🪑', category: 'home', price: '$399.99', badge: '', sim: 82 },
        { id: 6, name: 'Bestseller Novel Collection', emoji: '📚', category: 'books', price: '$34.99', badge: 'trending', sim: 91 },
        { id: 7, name: 'Data Science Handbook', emoji: '📖', category: 'books', price: '$44.99', badge: 'new', sim: 89 },
        { id: 8, name: 'Premium Wool Blazer', emoji: '🧥', category: 'clothing', price: '$189.99', badge: '', sim: 79 },
        { id: 9, name: 'Running Shoes Pro', emoji: '👟', category: 'clothing', price: '$129.99', badge: 'sale', sim: 76 },
        { id: 10, name: 'Smart Home Hub', emoji: '🏠', category: 'home', price: '$149.99', badge: 'new', sim: 84 },
        { id: 11, name: '4K Webcam Pro', emoji: '📷', category: 'electronics', price: '$129.99', badge: '', sim: 87 },
        { id: 12, name: 'Stainless Steel Water Bottle', emoji: '🫗', category: 'home', price: '$29.99', badge: 'sale', sim: 72 },
    ];

    const collabItems = [
        { emoji: '🖱️', name: 'Ergonomic Mouse', reason: 'Bought with Mechanical Keyboard', score: '94%' },
        { emoji: '🖥️', name: '27" 4K Monitor', reason: 'Popular with electronics buyers', score: '91%' },
        { emoji: '🎧', name: 'Wireless Earbuds', reason: 'Also viewed by similar users', score: '88%' },
        { emoji: '📱', name: 'USB-C Hub', reason: 'Frequently bought together', score: '86%' },
    ];

    let currentUser = 'guest';
    let currentFilter = 'all';

    function renderUser() {
        const user = users[currentUser];
        document.getElementById('current-user-name').textContent = user.name;
        document.getElementById('profile-name').textContent = user.name;
        document.getElementById('profile-tier').textContent = user.tier;
        document.getElementById('profile-avatar').textContent = user.avatar;
        document.getElementById('stat-purchases').textContent = user.purchases;
        document.getElementById('stat-wishlist').textContent = user.wishlist;
        document.getElementById('stat-score').textContent = user.score ? user.score + '%' : '0%';

        // Preferences
        const prefsHtml = user.prefs
            ? Object.entries(user.prefs)
                .sort((a, b) => b[1] - a[1])
                .map(([name, pct]) => `
                    <div class="pref-item">
                        <span class="pref-name">${name}</span>
                        <div class="pref-bar"><div class="pref-bar-fill" style="width: ${pct}%"></div></div>
                    </div>
                `).join('')
            : '<div class="pref-item"><span class="pref-name">No data yet</span></div>';
        document.getElementById('prefs-list').innerHTML = prefsHtml;

        // Recent
        const recentItems = user.purchases > 0
            ? products.slice(0, 3).map(p => `
                <div class="recent-item">
                    <span class="recent-emoji">${p.emoji}</span>
                    <span>${p.name}</span>
                </div>
            `).join('')
            : '<div class="pref-item"><span class="pref-name">No recent views</span></div>';
        document.getElementById('recent-list').innerHTML = recentItems;

        // Similar users
        const otherUsers = Object.entries(users).filter(([k]) => k !== currentUser && k !== 'guest');
        document.getElementById('similar-users').innerHTML = otherUsers.map(([key, u]) => `
            <div class="sim-user" data-user="${key}" style="cursor:pointer">
                <span class="sim-avatar">${u.avatar}</span>
                <span class="sim-name">${u.name}</span>
                <span class="sim-pct">${Math.floor(Math.random() * 20 + 75)}%</span>
            </div>
        `).join('');

        // Click similar users
        document.querySelectorAll('.sim-user').forEach(el => {
            el.addEventListener('click', () => {
                selectUser(el.dataset.user);
            });
        });
    }

    function renderProducts() {
        const filtered = currentFilter === 'all'
            ? products
            : products.filter(p => p.category === currentFilter);

        const sorted = [...filtered].sort((a, b) => b.sim - a.sim);

        document.getElementById('products-grid').innerHTML = sorted.map(p => `
            <div class="product-card">
                <div class="product-image">
                    ${p.emoji}
                    ${p.badge ? `<span class="product-badge ${p.badge}">${p.badge.toUpperCase()}</span>` : ''}
                </div>
                <div class="product-body">
                    <div class="product-category">${p.category}</div>
                    <div class="product-name">${p.name}</div>
                    <div class="product-price">${p.price}</div>
                    <div class="product-similarity">
                        <span class="sim-pct-label">${p.sim}%</span>
                        <div class="sim-bar">
                            <div class="sim-bar-fill" style="width: ${p.sim}%"></div>
                        </div>
                        <span>match</span>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function renderCollab() {
        document.getElementById('collab-cards').innerHTML = collabItems.map(c => `
            <div class="collab-card">
                <span class="collab-emoji">${c.emoji}</span>
                <div class="collab-info">
                    <div class="collab-name">${c.name}</div>
                    <div class="collab-reason">${c.reason}</div>
                </div>
                <span class="collab-score">${c.score}</span>
            </div>
        `).join('');
    }

    function selectUser(userId) {
        currentUser = userId;
        renderUser();
        renderProducts();
    }

    // Filter chips
    document.querySelectorAll('.chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            currentFilter = chip.dataset.filter;
            renderProducts();
        });
    });

    // Search
    document.getElementById('search-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const val = e.target.value.trim().toLowerCase();
            if (users[val]) {
                selectUser(val);
            }
        }
    });

    // User pill
    document.getElementById('current-user-pill').addEventListener('click', () => {
        const keys = Object.keys(users).filter(k => k !== currentUser);
        const next = keys[Math.floor(Math.random() * keys.length)];
        selectUser(next);
    });

    // Init
    renderUser();
    renderProducts();
    renderCollab();
});
