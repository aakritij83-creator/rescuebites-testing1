// Database & Backend Simulation using LocalStorage

const DB_KEY = 'rescuebite_db_v2';

const initialData = {
    user: {
        id: 'usr_guest',
        name: 'Guest User',
        role: 'Unknown',
        type: 'Unknown',
        hopePoints: 0,
        stats: {
            mealsSaved: 0,
            co2Reduced: 0,
            wastePrevented: 0,
            level: 'Newcomer'
        }
    },
    ngos: [
        { id: 'ngo_1', name: 'Food for All Foundation', distance: 1.2, capacity: 'High' },
        { id: 'ngo_2', name: 'Hope Starts Here', distance: 2.5, capacity: 'Medium' },
        { id: 'ngo_3', name: 'City Shelter Network', distance: 3.8, capacity: 'Low' },
    ],
    listings: [
        {
            id: 'lst_1',
            type: 'Prepared Meals',
            quantity: 50, // portions
            expiryTime: new Date(Date.now() + 4 * 60 * 60 * 1000).toISOString(), // 4 hours from now
            status: 'Pending', // Pending, Matched, Completed
            bestPickupTime: '13:00 - 14:00',
            createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
            match: null,
            address: '742 Evergreen Terrace, Springfield',
            phone: '+1 (555) 012-3456'
        },
        {
            id: 'lst_2',
            type: 'Fresh Produce (Veg)',
            quantity: 20, // kg
            expiryTime: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 1 day
            status: 'Matched',
            bestPickupTime: '18:00 - 19:00',
            createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
            match: 'ngo_1'
        },
        {
            id: 'lst_3',
            type: 'Bakery Items',
            quantity: 15, // items
            expiryTime: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours
            status: 'Completed',
            bestPickupTime: '20:00 - 21:00',
            createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
            match: 'ngo_2'
        }
    ],
    notifications: [
        { id: 'not_1', type: 'alert', title: 'Food Spoilage Alert', message: 'Your bakery items reach critical expiry in 2 hours!', read: false, time: new Date().toISOString() },
        { id: 'not_2', type: 'match', title: 'NGO Matched', message: 'Food for All Foundation accepted your fresh produce donation.', read: false, time: new Date(Date.now() - 30 * 60000).toISOString() },
        { id: 'not_3', type: 'reward', title: 'Hope Points Earned!', message: 'You earned 50 Hope Points for yesterday\'s donation.', read: true, time: new Date(Date.now() - 24 * 3600000).toISOString() },
    ],
    leaderboard: [
        { rank: 1, name: 'GreenLeaf Cafeteria', points: 3500, meals: 1200 },
        { rank: 2, name: 'State Hostel Mess', points: 2800, meals: 950 },
        { rank: 3, name: 'Daily Apple', points: 1250, meals: 480 },
        { rank: 4, name: 'Burger Bliss', points: 900, meals: 300 },
        { rank: 5, name: 'Fresh Start Bakers', points: 850, meals: 290 },
    ]
};

class Database {
    constructor() {
        this.init();
    }

    init() {
        const stored = localStorage.getItem(DB_KEY);
        if (!stored) {
            localStorage.setItem(DB_KEY, JSON.stringify(initialData));
            this.data = JSON.parse(JSON.stringify(initialData));
        } else {
            this.data = JSON.parse(stored);
        }
    }

    save() {
        localStorage.setItem(DB_KEY, JSON.stringify(this.data));
    }

    // CRUD Operations for Listings
    addListing(listing) {
        listing.id = 'lst_' + Math.random().toString(36).substr(2, 9);
        listing.status = 'Pending';
        listing.createdAt = new Date().toISOString();
        listing.match = null;

        this.data.listings.unshift(listing);
        this.save();
        return listing;
    }

    getListings() {
        return this.data.listings;
    }

    updateListingStatus(id, newStatus, ngoId = null) {
        const index = this.data.listings.findIndex(l => l.id === id);
        if (index !== -1) {
            this.data.listings[index].status = newStatus;
            if (ngoId) this.data.listings[index].match = ngoId;

            // If completed, add hope points based on quantity
            if (newStatus === 'Completed') {
                const qtyVal = parseInt(this.data.listings[index].quantity) || 10;
                this.awardHopePoints(qtyVal * 2);
            }
            this.save();
        }
    }

    // User Operations
    getUser() {
        return this.data.user;
    }

    awardHopePoints(points) {
        this.data.user.hopePoints += points;

        // Update stats mock
        this.data.user.stats.mealsSaved += Math.floor(points / 2);
        this.data.user.stats.wastePrevented += Math.floor(points / 4);
        this.data.user.stats.co2Reduced += Math.floor(points / 8);

        // Push notification
        this.addNotification({
            type: 'reward',
            title: 'Hope Points Earned!',
            message: `You just earned ${points} Hope Points for your successful donation. Keep it up!`,
        });

        this.save();

        // Update UI globally if needed
        window.dispatchEvent(new CustomEvent('userDataUpdated'));
    }

    // Leaderboard
    getLeaderboard() {
        return this.data.leaderboard;
    }

    // Notifications
    getNotifications() {
        return this.data.notifications;
    }

    addNotification(notif) {
        notif.id = 'not_' + Math.random().toString(36).substr(2, 9);
        notif.read = false;
        notif.time = new Date().toISOString();
        this.data.notifications.unshift(notif);
        this.save();
        window.dispatchEvent(new CustomEvent('notificationAdded', { detail: notif }));
    }

    markAllNotificationsRead() {
        this.data.notifications.forEach(n => n.read = true);
        this.save();
        window.dispatchEvent(new CustomEvent('notificationsRead'));
    }

    clearState() {
        localStorage.removeItem(DB_KEY);
        this.init();
        window.location.reload();
    }
}

const db = new Database();
