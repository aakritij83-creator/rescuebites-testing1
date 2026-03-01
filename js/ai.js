// AI Simulation Module

class AIWorker {
    constructor() {
        this.startBackgroundChecks();
    }

    // 1. Smart matching between food donors and nearby NGOs 
    getNearestMatchingNGOs(listings, ngo_data) {
        // Return sorted NGOs based on capacity index and distance, prioritizing nearest
        // Higher score = closer/better match
        let matches = ngo_data.map(ngo => {
            let capacityFactor = ngo.capacity === 'High' ? 1.5 : (ngo.capacity === 'Medium' ? 1.0 : 0.5);
            let score = (1 / ngo.distance) * capacityFactor * 10;
            return {
                ...ngo,
                matchScore: Math.round(score)
            };
        });

        // Filter and sort by score descending
        return matches.sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
    }

    // 2. Predict food demand trends dynamically from real listings
    predictDemandTrends() {
        const listings = db.getListings();
        let highDemandItems = ['Prepared Meals', 'Fresh Produce'];

        let spikeDay = 'Friday evening';
        let reason = 'Weekend local community gatherings generally deplete nearby shelter reserves quickly.';

        if (listings && listings.length > 0) {
            // Analyze the most frequently listed item categories across the network to infer demand/supply matching
            let types = {};
            listings.forEach(l => {
                let qty = parseInt(l.quantity) || 1; // Parse int from generic string (e.g., '50 portions')
                types[l.type] = (types[l.type] || 0) + qty;
            });
            // Sort to find what is moving through the system
            let sortedTypes = Object.entries(types).sort((a, b) => b[1] - a[1]);
            if (sortedTypes.length > 0) {
                highDemandItems = sortedTypes.slice(0, 2).map(t => t[0]);
            }

            // Generate a mathematical spike day based on when items are typically expiring
            const averageExpiryAgeMs = listings.reduce((acc, l) => {
                const msLeft = new Date(l.expiryTime) - new Date(l.createdAt);
                return acc + (msLeft > 0 ? msLeft : 0);
            }, 0) / listings.length;

            const date = new Date(Date.now() + averageExpiryAgeMs);
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            spikeDay = days[date.getDay()] + ' evening';

            const totalQty = sortedTypes.reduce((acc, curr) => acc + curr[1], 0);
            reason = `Based on the latest ${totalQty} units supplied, algorithms detect inventory reserves dropping sharply near ${days[date.getDay()]}.`;
        }

        return {
            highDemandItems: highDemandItems,
            predictedSpikeDay: spikeDay,
            reason: reason,
            suggestedAction: `Consider scheduling ${highDemandItems[0] || 'surplus'} donations before ${spikeDay.split(' ')[0]} to maximize logistics routing.`
        };
    }

    // 3. Suggest optimal pickup times based on item type and location
    suggestOptimalPickupTime(foodType, quantity) {
        const hour = new Date().getHours();

        if (foodType.toLowerCase().includes('fresh') || foodType.toLowerCase().includes('dairy')) {
            // Highly perishable -> Need immediate action within 1-2 hours
            return `${hour + 1}:00 - ${hour + 2}:00`;
        }

        if (quantity > 50) {
            return `${hour + 2}:00 - ${hour + 3}:00`; // Logistics take time 
        }

        // Default or generic
        return `${hour + 1}:00 - ${hour + 3}:00`;
    }

    // 4. Reduce food spoilage using time-based alerts
    startBackgroundChecks() {
        setInterval(() => {
            const listings = db.getListings();

            listings.forEach(listing => {
                if (listing.status === 'Pending') {
                    const expiry = new Date(listing.expiryTime);
                    const now = new Date();
                    const msDiff = expiry - now;
                    const hoursLeft = Math.floor(msDiff / (1000 * 60 * 60));

                    if (hoursLeft <= 2 && hoursLeft >= 0 && !listing.aleadyAlerted) {
                        listing.aleadyAlerted = true;
                        db.addNotification({
                            type: 'alert',
                            title: '⏳ Critical Expiry Alert',
                            message: `AI detected listing ${listing.type} is expiring in ${hoursLeft} hours! Consider discounting or expanding radius.`,
                        });
                    }
                }
            });
        }, 120000); // Check every 2 minutes realistically, but 60s for demo
    }

    // 5. Analytics impact calculation
    calculateImpactSummary(user) {
        // Just formats real mock data into a readable summary string array
        return [
            `You've prevented ${user.stats.wastePrevented} kg of waste this month.`,
            `Your CO₂ reduction is ${user.stats.co2Reduced} kg, equivalent to planting 3 trees.`,
            `You fed approx. ${user.stats.mealsSaved} people through your donations. Great job!`,
        ];
    }
}

const ai = new AIWorker();
