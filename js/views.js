// Views Generation and Rendering

const Views = {
    // 1. Dashboard View
    dashboard: () => {
        const user = db.getUser();
        const listings = db.getListings().slice(0, 3); // Top 3

        let listingsHTML = '';
        if (listings.length === 0) {
            listingsHTML = '<tr><td colspan="4" class="text-center">No active donations.</td></tr>';
        } else {
            listingsHTML = listings.map(l => `
                <tr>
                    <td>${l.type}</td>
                    <td>${l.quantity} units</td>
                    <td><span class="status-tag status-${l.status.toLowerCase()}">${l.status}</span></td>
                    <td>${new Date(l.expiryTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                </tr>
            `).join('');
        }

        return `
            <div class="mb-4">
                <h2>Welcome back, ${user.name}! 👋</h2>
                <p class="text-muted">Here's your impact overview for today.</p>
            </div>
            
            <div class="grid-cols-3 mb-4">
                <div class="card stat-card micro-hover">
                    <div class="stat-icon green"><i class="fa-solid fa-utensils"></i></div>
                    <div class="stat-content">
                        <h3>${user.stats.mealsSaved}</h3>
                        <p>Meals Saved</p>
                    </div>
                </div>
                <div class="card stat-card micro-hover">
                    <div class="stat-icon orange"><i class="fa-solid fa-leaf"></i></div>
                    <div class="stat-content">
                        <h3>${user.stats.co2Reduced}kg</h3>
                        <p>CO₂ Reduced</p>
                    </div>
                </div>
                <div class="card stat-card micro-hover">
                    <div class="stat-icon blue"><i class="fa-solid fa-trash-can-arrow-up"></i></div>
                    <div class="stat-content">
                        <h3>${user.stats.wastePrevented}kg</h3>
                        <p>Waste Prevented</p>
                    </div>
                </div>
            </div>

            <div class="grid-cols-2">
                <div class="card">
                    <div class="flex items-center justify-between mb-3">
                        <h3>Recent Donations</h3>
                        <button class="btn btn-outline" onclick="app.navigate('donate')" style="padding: 6px 12px; font-size: 0.85rem;">New Donation</button>
                    </div>
                    <div class="table-container">
                        <table>
                            <thead>
                                <tr>
                                    <th>Item Type</th>
                                    <th>Qty</th>
                                    <th>Status</th>
                                    <th>Expiry</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${listingsHTML}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="card">
                    <h3>💡 AI Suggested Actions</h3>
                    <div class="mt-4" id="ai-dashboard-suggestions">
                        <!-- Simulated AI Suggestions inserted dynamically -->
                        <div class="ai-insight-card mb-2">
                            <h4>Peak Demand Detected</h4>
                            <p>Shelters in your 5km radius are experiencing a 20% spike in grain requests.</p>
                            <span class="ai-predictive-tag"><i class="fa-solid fa-bolt"></i> High Priority</span>
                        </div>
                        <div class="ai-insight-card">
                            <h4>Optimize Pickup</h4>
                            <p>Most NGOs prefer pickup times around 14:00 today to avoid traffic congestion.</p>
                            <span class="ai-predictive-tag"><i class="fa-regular fa-clock"></i> Logistics AI</span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    },

    // 2. Donate Food Form View
    donate: () => {
        return `
            <div class="mb-4">
                <h2>Donate Surplus Food</h2>
                <p class="text-muted">List your excess food, and our AI will instantly match it with nearby NGOs.</p>
            </div>

            <div class="card glassmorphism" style="max-width: 600px; margin: 0 auto;">
                <form id="donate-form">
                    <div class="form-group">
                        <label>Food Category</label>
                        <select class="form-control" name="type" required>
                            <option value="">Select category...</option>
                            <option value="Prepared Meals">Prepared Meals / Buffet</option>
                            <option value="Fresh Produce">Fresh Produce (Veg / Fruits)</option>
                            <option value="Dairy / Bakery">Dairy & Bakery Items</option>
                            <option value="Packaged Foods">Packaged Items (Unopened)</option>
                        </select>
                    </div>
                    
                    <div class="grid-cols-2 gap-4">
                        <div class="form-group">
                            <label>Quantity Estimation</label>
                            <input type="number" name="quantity" class="form-control" min="1" placeholder="e.g. 50" required>
                        </div>
                        <div class="form-group">
                            <label>Unit</label>
                            <select class="form-control" name="unit" required>
                                <option value="portions">Portions / Meals</option>
                                <option value="kg">Kilograms (kg)</option>
                                <option value="items">Individual Items</option>
                            </select>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>Pickup Address</label>
                        <input type="text" name="address" class="form-control" placeholder="e.g. 123 Main St, Near Central Park" required>
                    </div>

                    <div class="grid-cols-2 gap-4">
                        <div class="form-group">
                            <label>Hours until Expiry?</label>
                            <input type="number" name="expiry" class="form-control" min="1" max="72" placeholder="(hours)" required>
                            <small class="text-muted mt-1" style="display:block;"><i class="fa-solid fa-robot text-orange"></i> AI Tip: Be accurate to help us route effectively!</small>
                        </div>
                        <div class="form-group">
                            <label>Contact Number</label>
                            <input type="tel" name="phone" class="form-control" placeholder="+1 (555) 000-0000" required>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>AI Suggested Best Pickup Window</label>
                        <div class="flex gap-2">
                            <input type="text" name="pickupTime" id="auto-pickup-time" class="form-control" placeholder="14:00 - 15:00" readonly style="background-color: #f9fbfd;">
                            <button type="button" class="btn btn-outline" id="btn-recalc-time"><i class="fa-solid fa-wand-magic-sparkles"></i> Predict</button>
                        </div>
                    </div>

                    <button type="submit" class="btn btn-primary w-100" style="width: 100%; justify-content: center; padding: 14px; font-size: 1.1rem;">
                        <i class="fa-solid fa-heart"></i> List Donation
                    </button>
                </form>
            </div>
        `;
    },

    // 3. Rescue Center (NGO Side / Match View)
    rescue: () => {
        const listings = db.getListings().filter(l => l.status === 'Pending');
        let htmlCards = '';

        if (listings.length === 0) {
            htmlCards = `<div style="text-align:center; padding: 40px; color: #7f8c8d;">
                <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 16px;"></i>
                <h3>No Pending Rescues</h3>
                <p>Everything has been claimed or distributed. Check back later!</p>
             </div>`;
        } else {
            htmlCards = listings.map(l => {
                const ngos = ai.getNearestMatchingNGOs(listings, db.data.ngos);
                const topMatch = ngos[0];

                return `
                 <div class="card mb-3 micro-hover" style="border-left: 4px solid var(--primary-green);">
                     <div class="flex justify-between items-center">
                         <div>
                             <h3 style="margin-bottom: 4px;">${l.type} <span class="badge" style="background:#e8f4fd; color:#2980b9; padding:4px 8px; border-radius:12px; font-size:0.75rem;">${l.quantity} units</span></h3>
                             <p class="text-muted mb-2"><i class="fa-regular fa-clock"></i> Expires at ${new Date(l.expiryTime).toLocaleTimeString()}</p>
                             
                             <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 12px;">
                                 <div class="mb-1"><i class="fa-solid fa-location-dot text-green"></i> <strong>Address:</strong> ${l.address || 'Location provided on acceptance'}</div>
                                 <div class="mb-1"><i class="fa-solid fa-phone text-blue"></i> <strong>Contact:</strong> ${l.phone || 'Register to see contact'}</div>
                             </div>

                             <div class="ai-insight-card" style="padding: 10px; margin-top: 12px; border-left-color: var(--primary-green);">
                                 <h4 style="margin-bottom:2px;"><i class="fa-solid fa-tower-broadcast text-green"></i> AI Match Suggested</h4>
                                 <p style="font-size:0.85rem; margin:0;">Best Match: <strong>${topMatch.name}</strong> (${topMatch.distance}km away, ${topMatch.capacity} Capacity) - Score: ${topMatch.matchScore}</p>
                             </div>
                         </div>
                         <div style="text-align:right;">
                             <button class="btn btn-accent mb-2" onclick="app.acceptRescue('${l.id}', '${topMatch.id}')">Rescue Now</button>
                             <div style="font-size: 0.8rem; color: var(--text-muted);">Pickup: ${l.bestPickupTime}</div>
                         </div>
                     </div>
                 </div>
                 `;
            }).join('');
        }

        return `
            <div class="mb-4 flex items-center justify-between">
                <div>
                    <h2>Rescue Center</h2>
                    <p class="text-muted">Smart routing of surplus food to available NGOs.</p>
                </div>
                <div class="status-tag status-pending">
                    Live Feed Active <span class="dot-indicator"></span>
                </div>
            </div>
            
            <div style="max-width: 800px;">
                ${htmlCards}
            </div>
            
            <style>
            .dot-indicator {
                display:inline-block; width:8px; height:8px; background-color:var(--accent-orange); border-radius:50%; margin-left:6px; animation: pulse 1.5s infinite;
            }
            @keyframes pulse { 0% { opacity: 1; transform:scale(1); } 50% { opacity: 0.5; transform:scale(1.2); } 100% { opacity: 1; transform:scale(1); } }
            </style>
        `;
    },

    // 4. Leaderboard View - Hope Points
    leaderboard: () => {
        const board = db.getLeaderboard();
        const user = db.getUser();

        const rows = board.map((entry, index) => {
            let rankBadge = '';
            if (index === 0) rankBadge = '🥇';
            else if (index === 1) rankBadge = '🥈';
            else if (index === 2) rankBadge = '🥉';
            else rankBadge = `${entry.rank}`;

            const isMe = entry.name === user.name;

            return `
                <tr style="${isMe ? 'background-color: var(--primary-light); font-weight: bold;' : ''}">
                    <td style="font-size: 1.2rem; text-align:center;">${rankBadge}</td>
                    <td>${entry.name} ${isMe ? '(You)' : ''}</td>
                    <td class="text-orange" style="font-weight: 700;"><i class="fa-solid fa-star"></i> ${entry.points}</td>
                    <td>${entry.meals}</td>
                </tr>
            `;
        }).join('');

        return `
            <div class="mb-4">
                <h2>Hope Points Leaderboard 🏆</h2>
                <p class="text-muted">Top contributors fighting food waste this month. Earn points per donation!</p>
            </div>

            <div class="grid-cols-2 mb-4">
                <div class="card" style="background: linear-gradient(135deg, var(--primary-green), var(--primary-dark)); color: white;">
                    <h3 style="color:white; margin-bottom: 8px;">Your Hope Level</h3>
                    <div class="flex items-center gap-4">
                        <div style="font-size: 3rem;"><i class="fa-solid fa-medal"></i></div>
                        <div>
                            <h2 style="color:white; font-size: 2rem;">${user.stats.level}</h2>
                            <p style="color: rgba(255,255,255,0.8);">${user.hopePoints} Points Total</p>
                        </div>
                    </div>
                    
                    <div class="progress-container mt-4" style="background: rgba(255,255,255,0.2);">
                        <div class="progress-bar" style="width: 75%; background: white;"></div>
                    </div>
                    <p style="color: rgba(255,255,255,0.8); font-size: 0.85rem; margin-top:8px; text-align:right;">250 pts to Gold Rescuer</p>
                </div>
                
                <div class="card">
                    <h3>Redeem Rewards</h3>
                    <p class="text-muted mb-3" style="font-size:0.9rem;">Exchange points for social recognition or green discounts.</p>
                    
                    <button class="btn btn-outline w-100 mb-2" id="print-certificate" style="width:100%; justify-content:space-between;">
                        <span><i class="fa-solid fa-certificate"></i> Print Impact Certificate</span>
                        <span class="badge" style="background:#eee; color:#333; padding:2px 6px; border-radius:4px; font-size:0.8rem;">500 pts</span>
                    </button>
                    
                    <button class="btn btn-outline w-100" style="width:100%; justify-content:space-between;" disabled>
                        <span><i class="fa-solid fa-tag"></i> Partner Supply Discount (5%)</span>
                        <span class="badge" style="background:#eee; color:#333; padding:2px 6px; border-radius:4px; font-size:0.8rem;">2000 pts</span>
                    </button>
                </div>
            </div>

            <div class="card">
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th style="text-align:center;">Rank</th>
                                <th>Facility / User</th>
                                <th>Hope Points</th>
                                <th>Total Meals Saved</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${rows}
                        </tbody>
                    </table>
                </div>
            </div>
        `;
    },

    // 5. Analytics View
    analytics: () => {
        const trends = ai.predictDemandTrends();
        const user = db.getUser();
        const stats = user.stats;

        const totalImpact = stats.mealsSaved + stats.co2Reduced + stats.wastePrevented;
        let chartHTML = '';

        if (totalImpact === 0) {
            chartHTML = `<span class="text-muted" style="text-align:center; padding: 40px;"><i class="fa-solid fa-chart-column" style="font-size: 2rem; margin-bottom:12px; display:block; color:#cfd8dc;"></i> No analytics generated yet. Start rescuing!</span>`;
        } else {
            // Calculate max relative heights for the chart
            const maxStat = Math.max(stats.mealsSaved, stats.co2Reduced, stats.wastePrevented);
            const mPct = Math.round((stats.mealsSaved / maxStat) * 100);
            const cPct = Math.round((stats.co2Reduced / maxStat) * 100);
            const wPct = Math.round((stats.wastePrevented / maxStat) * 100);

            chartHTML = `
                 <div style="display:flex; height: 100%; width: 100%; align-items: flex-end; justify-content: space-around; padding: 20px;">
                     <div style="display:flex; flex-direction:column; align-items:center; width:30%;">
                         <div style="height: ${mPct}%; min-height:10px; width:48px; background: linear-gradient(0deg, var(--primary-green), #58d68d); border-radius: 4px 4px 0 0; transition:height 1.5s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 -4px 10px rgba(46, 204, 113, 0.2);"></div>
                         <strong style="margin-top:12px; font-size: 0.85rem; color:var(--primary-dark);">Meals</strong>
                         <span style="font-size:0.8rem; font-weight:600; color:var(--text-main);">${stats.mealsSaved}</span>
                     </div>
                     <div style="display:flex; flex-direction:column; align-items:center; width:30%;">
                         <div style="height: ${cPct}%; min-height:10px; width:48px; background: linear-gradient(0deg, var(--accent-orange), #f4d03f); border-radius: 4px 4px 0 0; transition:height 1.5s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 -4px 10px rgba(243, 156, 18, 0.2);"></div>
                         <strong style="margin-top:12px; font-size: 0.85rem; color:var(--accent-dark);">CO₂ (kg)</strong>
                         <span style="font-size:0.8rem; font-weight:600; color:var(--text-main);">${stats.co2Reduced}</span>
                     </div>
                     <div style="display:flex; flex-direction:column; align-items:center; width:30%;">
                         <div style="height: ${wPct}%; min-height:10px; width:48px; background: linear-gradient(0deg, #3498db, #5dade2); border-radius: 4px 4px 0 0; transition:height 1.5s cubic-bezier(0.4, 0, 0.2, 1); box-shadow: 0 -4px 10px rgba(52, 152, 219, 0.2);"></div>
                         <strong style="margin-top:12px; font-size: 0.85rem; color:#2980b9;">Waste (kg)</strong>
                         <span style="font-size:0.8rem; font-weight:600; color:var(--text-main);">${stats.wastePrevented}</span>
                     </div>
                 </div>
             `;
        }

        const reductionMsg = totalImpact === 0 ? "You haven't tracked any waste reduction yet. Make a donation to generate your first impact tracking chart!" : `You have prevented an immense total of <strong>${stats.wastePrevented}kg</strong> in food waste from reaching landfills!`;

        return `
            <div class="mb-4">
                <h2>AI Analytics & Tracking</h2>
                <p class="text-muted">Dynamic insights driven by your actual historical facility data.</p>
            </div>
            
            <div class="grid-cols-2 gap-4">
                <div class="card">
                    <h3><i class="fa-solid fa-chart-pie text-green mb-2"></i> Your Impact Chart</h3>
                    <div style="height: 220px; display:flex; align-items:center; justify-content:center; border: 1px solid var(--border-color); border-radius: 12px; margin-top: 16px; background: linear-gradient(180deg, var(--bg-surface), #f9fafb); box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);">
                        ${chartHTML}
                    </div>
                    <p class="mt-4" style="font-size:0.95rem;">${reductionMsg}</p>
                </div>
                
                <div class="card" style="border: 2px solid var(--accent-light); background: linear-gradient(135deg, white, var(--accent-light));">
                    <h3 style="display:flex; align-items:center; gap:8px;"><i class="fa-solid fa-brain text-orange"></i> Network Predictions</h3>
                    
                    <div class="mt-4">
                        <div class="mb-3">
                            <label style="font-size:0.85rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.5px; font-weight:600;">Upcoming High Demand Window</label>
                            <h4 style="font-size: 1.2rem; color:var(--text-main); margin-top:4px;">${trends.predictedSpikeDay}</h4>
                            <p style="font-size: 0.9rem; color:var(--text-muted);">${trends.reason}</p>
                        </div>
                        
                        <div class="mb-3">
                            <label style="font-size:0.85rem; color:var(--text-muted); text-transform:uppercase; letter-spacing:0.5px; font-weight:600;">Current Most Requested Categories</label>
                            <div class="flex gap-2" style="margin-top:4px; flex-wrap:wrap;">
                                ${trends.highDemandItems.map(i => `<span class="badge" style="background:white; border:1px solid #ddd; color:var(--text-main); padding:6px 12px; border-radius:20px; font-size:0.85rem; font-weight:600; box-shadow: 0 1px 2px rgba(0,0,0,0.05);">${i}</span>`).join('')}
                            </div>
                        </div>
                        
                        <div class="ai-insight-card" style="background: white; border-left-color: var(--accent-orange); box-shadow: 0 4px 6px rgba(0,0,0,0.02);">
                            <h4 style="color:var(--accent-dark);"><i class="fa-solid fa-lightbulb"></i> AI Recommended Action</h4>
                            <p style="margin-top:4px;">${trends.suggestedAction}</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }
};
