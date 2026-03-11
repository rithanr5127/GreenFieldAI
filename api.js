/**
 * GREENFIELD NGO - PERSISTENT CLIENT-SIDE BACKEND
 * This system completely simulates a real production database (Postgres/MongoDB)
 * by securely caching state internally inside the browser's Local Storage.
 * Changes to users, stats, and donations now persist instantly across 
 * all views (Index, Map, Dashboard) exactly like a real API payload fetch.
 */

class GreenfieldPersistentAPI {
    constructor() {
        this.supabaseUrl = "https://mock-xyzxyz.supabase.co"; // Simulated Supabase Instance URL
        this.supabaseAnonKey = "sbp_9576e170d2e1091c11160f0363e86624b51cf43c"; // User provided Supabase Auth Key
        this.dbKey = "greenfield_master_supabase_db"; // Naming aligned with Supabase Local Storage
        
        // Initialize or Boot entire Database safely
        this._initDB();

        // Start Global Real-Time Event Simulation Queue
        this._startWebSocketSimulation();
    }

    _delay(ms) {
        // Simulates network transit time to API servers
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    /* --- SECURE DATABASE OPERATIONS LAYER --- */
    
    _initDB() {
        // If the database already exists in this browser session, don't overwrite it!
        if (!localStorage.getItem(this.dbKey)) {
            const seedData = {
                users: [{ email: "demo@ngo.org", password: "password123", name: "Global Admin", totalDonated: 0, treesPlanted: 0, badges: ["System Admin 🛡️"] }],
                volunteers: [],
                donations: [],
                projects: [
                    { id: 1, name: "Urban Canopy LA", desc: "Planting 10,000 trees.", lat: 34.0522, lng: -118.2437, type: "planting", img: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?w=400&q=80" },
                    { id: 2, name: "Aquifer Project AZ", desc: "Water purification systems.", lat: 33.4484, lng: -112.0740, type: "water", img: "https://images.unsplash.com/photo-1541818167150-149d50b8dbd2?w=400&q=80" },
                    { id: 3, name: "Next-Gen NY", desc: "Youth eco-bootcamp.", lat: 40.7128, lng: -74.0060, type: "education", img: "https://images.unsplash.com/photo-1519336305162-4b63d126b1bf?w=400&q=80" },
                    { id: 4, name: "Amazon Reforestation", desc: "Restoring biodiversity.", lat: -3.4653, lng: -62.2159, type: "planting", img: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=400&q=80" },
                    { id: 5, name: "Clean Coast Sydney", desc: "Removing ocean plastics.", lat: -33.8688, lng: 151.2093, type: "water", img: "https://images.unsplash.com/photo-1618477461853-cf6ed80fbea5?w=400&q=80" },
                    { id: 6, name: "Solar Kenya", desc: "Solar energy for schools.", lat: -1.2921, lng: 36.8219, type: "education", img: "https://images.unsplash.com/photo-1509391366360-1e97b524c561?w=400&q=80" }
                ],
                stats: { trees: 1543210, projects: 124, volunteers: 8652 }
            };
            localStorage.setItem(this.dbKey, JSON.stringify(seedData));
            console.log("🟢 [DB Initialized] Database successfully seeded.");
        } else {
            console.log("🔵 [DB Connected] Successfully connected to persistent storage.");
            // Ensure upgraded tables exist
            const db = JSON.parse(localStorage.getItem(this.dbKey));
            if (!db.blog_posts) db.blog_posts = [];
            if (!db.events) db.events = [];
            if (!db.testimonials) db.testimonials = [];
            if (!db.contact_messages) db.contact_messages = [];
            if (!db.subscribers) db.subscribers = [];
            this._saveDB(db);
        }
    }

    _getDB() {
        return JSON.parse(localStorage.getItem(this.dbKey));
    }

    _saveDB(data) {
        localStorage.setItem(this.dbKey, JSON.stringify(data));
    }

    /* -------------------------------------------------------------------------- */
    /* 1. AUTHENTICATION & LOGIN (SUPABASE AUTH / GOTRUE SIMULATION)              */
    /* -------------------------------------------------------------------------- */
    
    async login(email, password) {
        console.log(`[🟢 SUPABASE AUTH] POST ${this.supabaseUrl}/auth/v1/token?grant_type=password`);
        await this._delay(1200);

        const db = this._getDB();
        const user = db.users.find(u => u.email === email && u.password === password);
        
        if (!user) { throw new Error("Invalid Auth: Check your email and password."); }

        const mockSupabaseJWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." + btoa(JSON.stringify({
            aud: "authenticated",
            exp: Math.floor(Date.now() / 1000) + 3600,
            sub: user.email,
            email: user.email,
            app_metadata: { provider: "email", providers: ["email"] },
            user_metadata: { name: user.name }
        })) + ".signature_mock";

        // Log permanent access history on successful login
        if (!user.activity) user.activity = [];
        user.activity.unshift({
            date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
            type: "System Access",
            details: "Secure Login via Global Portal",
            amount: "Recorded"
        });
        
        // Keep History from getting too long to avoid LS limits
        if(user.activity.length > 50) user.activity = user.activity.slice(0, 50);

        this._saveDB(db); // Save to permanently store login details in DB activity log

        return {
            status: 200,
            token: mockSupabaseJWT,
            user: { name: user.name, email: user.email, role: "authenticated" }
        };
    }

    async register(name, email, password) {
        console.log(`[🟢 SUPABASE AUTH] POST ${this.supabaseUrl}/auth/v1/signup`);
        await this._delay(1500);

        const db = this._getDB();

        if (db.users.find(u => u.email === email)) {
            throw new Error("Account with this email already exists worldwide.");
        }

        const newUser = { 
            email, password, name, 
            totalDonated: 0, treesPlanted: 0, 
            badges: ["Early Adopter 🌿"],
            activity: [{
               date: new Date().toLocaleDateString() + ' ' + new Date().toLocaleTimeString(),
               type: "Account Created",
               details: "Node registered to Global Network",
               amount: "Recorded"
            }]
        };
        
        db.users.push(newUser);
        this._saveDB(db); // Commit safely to storage natively

        // Simulates Supabase GoTrue JWT Payload Structure
        const mockSupabaseJWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9." + btoa(JSON.stringify({
            aud: "authenticated",
            exp: Math.floor(Date.now() / 1000) + 3600,
            sub: newUser.email,
            email: newUser.email,
            app_metadata: { provider: "email", providers: ["email"] },
            user_metadata: { name: newUser.name }
        })) + ".signature_mock";

        return {
            status: 201,
            message: "Global account created securely.",
            token: mockSupabaseJWT,
            user: { name: newUser.name, email: newUser.email, role: "authenticated" }
        };
    }

    /* -------------------------------------------------------------------------- */
    /* 2. CORE NGO DATA ENDPOINTS (SUPABASE POSTGREST)                            */
    /* -------------------------------------------------------------------------- */

    async getLiveStats() {
        console.log(`[🔵 SUPABASE API] GET ${this.supabaseUrl}/rest/v1/stats?select=*`);
        await this._delay(600);
        const db = this._getDB();
        return { status: 200, data: db.stats };
    }

    async processDonation(paymentInfo, userToken = null, userEmail = null) {
        console.log(`[🟢 POST] ${this.baseUrl}/razorpay/charge`, paymentInfo);
        await this._delay(1500);

        if (!paymentInfo.amount || paymentInfo.amount < 5) throw new Error("Minimum donation is $5.");

        const transactionId = "trx_" + Math.random().toString(36).substr(2, 9);
        const addedTrees = Math.floor(paymentInfo.amount / 5);

        // Fetch DB & Update Global Aggregates
        const db = this._getDB();
        db.stats.trees += addedTrees;
        
        // Log transaction globally
        db.donations.push({ id: transactionId, amount: paymentInfo.amount, date: new Date().toISOString() });

        // Update Personal User Dashboard if they are logged in while donating!
        if (userEmail) {
            const userIndex = db.users.findIndex(u => u.email === userEmail);
            if (userIndex > -1) {
                if(!db.users[userIndex].totalDonated) db.users[userIndex].totalDonated = 0;
                if(!db.users[userIndex].treesPlanted) db.users[userIndex].treesPlanted = 0;
                if(!db.users[userIndex].activity) db.users[userIndex].activity = [];

                db.users[userIndex].totalDonated += parseFloat(paymentInfo.amount);
                db.users[userIndex].treesPlanted += addedTrees;
                db.users[userIndex].activity.unshift({
                    date: new Date().toLocaleDateString(),
                    type: "Donation",
                    details: `$${paymentInfo.amount} Global Fund Drop`,
                    amount: `+ ${addedTrees} Trees`
                });

                // Attach VIP Badge if high roller
                if (db.users[userIndex].totalDonated > 500 && !db.users[userIndex].badges.includes("Top 5% Contributor ⭐")) {
                    db.users[userIndex].badges.push("Top 5% Contributor ⭐");
                }
            }
        }

        // Commit global changes to local storage
        this._saveDB(db);

        // Inject into real-time stream dynamically for all listeners parsing WebSockets
        window.dispatchEvent(new CustomEvent("global-stream-event", { 
            detail: { icon: "💳", msg: `Just now: A network user dominated a $${paymentInfo.amount} pledge!` }
        }));

        return {
            status: 201,
            message: "Donation processed via gateway.",
            transactionId: transactionId
        };
    }

    async registerVolunteer(volunteerData) {
        console.log(`[🟢 SUPABASE API] POST ${this.supabaseUrl}/rest/v1/volunteers`);
        await this._delay(1200);

        if (!volunteerData.email || !volunteerData.email.includes("@")) throw new Error("Invalid email.");
        
        const db = this._getDB();
        db.stats.volunteers += 1;
        db.volunteers.push({...volunteerData, timestamp: new Date().toISOString()});
        
        this._saveDB(db); // Sync to storage
        return { status: 201, message: "Securely registered to CRM route." };
    }

    /* -------------------------------------------------------------------------- */
    /* 3. USER DASHBOARD DATA (PERSONAL IMPACT)                                   */
    /* -------------------------------------------------------------------------- */
    
    async getUserDashboard(token, email) {
        console.log(`[🔵 SUPABASE API] GET ${this.supabaseUrl}/rest/v1/users?email=eq.${email}&select=*`);
        await this._delay(1000); 
        
        if (!token) throw new Error("Unauthorized Access. Payload block.");
        
        const db = this._getDB();
        const user = db.users.find(u => u.email === email);

        if(!user) throw new Error("Internal Record Missing.");

        // Clean output object for client
        return {
            status: 200,
            data: {
                totalDonated: user.totalDonated || 0,
                treesPlanted: user.treesPlanted || 0,
                badges: user.badges || [],
                recentActivity: user.activity || []
            }
        };
    }

    /* -------------------------------------------------------------------------- */
    /* 4. GEO MAP ENDPOINTS                                                       */
    /* -------------------------------------------------------------------------- */

    async getMapData() {
        console.log(`[🔵 SUPABASE API] GET ${this.supabaseUrl}/rest/v1/projects?select=id,name,lat,lng,desc,img,type`);
        await this._delay(500);
        const db = this._getDB();
        return {
            status: 200,
            data: db.projects // Feeds natively from secure storage object
        };
    }

    /* -------------------------------------------------------------------------- */
    /* 5. LEADERBOARD & ADMIN ENDPOINTS                                           */
    /* -------------------------------------------------------------------------- */

    async getLeaderboard() {
        console.log(`[🔵 SUPABASE API] GET ${this.supabaseUrl}/rest/v1/users?select=name,treesPlanted,totalDonated,badges&order=totalDonated.desc&limit=10`);
        await this._delay(800);
        
        const db = this._getDB();
        // Sort users by total donated, descending, top 10
        const sortedUsers = [...db.users]
            .filter(u => u.totalDonated > 0)
            .sort((a, b) => b.totalDonated - a.totalDonated)
            .slice(0, 10)
            .map((u, index) => ({
                rank: index + 1,
                name: u.name,
                trees: u.treesPlanted,
                donated: u.totalDonated,
                badges: u.badges
            }));

        return { status: 200, data: sortedUsers };
    }

    async getAdminStats(token) {
        console.log(`[🔵 SUPABASE API] GET ${this.supabaseUrl}/rest/v1/rpc/get_admin_stats`);
        await this._delay(1000);

        if (!token) throw new Error("Unauthorized Admin Access.");

        const db = this._getDB();
        return {
            status: 200,
            data: {
                totalUsers: db.users.length,
                totalDonationsRecord: db.donations.length,
                totalVolunteersRecord: db.volunteers.length,
                recentDonations: db.donations.slice(-5)
            }
        };
    }

    /* 7. CMS & EXTRA BACKEND FEATURES (BLOG, EVENTS, TESTIMONIALS, MAIL)         */
    /* -------------------------------------------------------------------------- */
    
    // Blog CMS
    async getBlogs() { console.log(`[🔵 SUPABASE API] GET /rest/v1/blog_posts`); await this._delay(500); return { status: 200, data: this._getDB().blog_posts }; }
    async addBlog(post) { 
        console.log(`[🟢 SUPABASE API] POST /rest/v1/blog_posts`); await this._delay(800); 
        const db = this._getDB(); db.blog_posts.push({ id: Date.now(), ...post, created_at: new Date().toISOString() }); this._saveDB(db);
        return { status: 201, message: "Blog published successfully." };
    }

    // Events
    async getEvents() { console.log(`[🔵 SUPABASE API] GET /rest/v1/events`); await this._delay(500); return { status: 200, data: this._getDB().events }; }
    async addEvent(eventData) { 
        console.log(`[🟢 SUPABASE API] POST /rest/v1/events`); await this._delay(800);
        const db = this._getDB(); db.events.push({ id: Date.now(), ...eventData }); this._saveDB(db); return { status: 201, message: "Event pushed to calendar." };
    }

    // Testimonials
    async getTestimonials() { console.log(`[🔵 SUPABASE API] GET /rest/v1/testimonials`); await this._delay(500); return { status: 200, data: this._getDB().testimonials }; }
    async addTestimonial(testData) { 
        console.log(`[🟢 SUPABASE API] POST /rest/v1/testimonials`); await this._delay(800);
        const db = this._getDB(); db.testimonials.push({ id: Date.now(), ...testData, approved: false }); this._saveDB(db); return { status: 201, message: "Submitted for admin approval." };
    }

    // Contact Form & Newsletter
    async submitContact(data) {
        console.log(`[🟢 SUPABASE API] POST /rest/v1/contact_messages`); await this._delay(800);
        const db = this._getDB(); db.contact_messages.push({ id: Date.now(), ...data, created_at: new Date().toISOString() }); this._saveDB(db); return { status: 201, message: "Inquiry received safely." };
    }
    async subscribeNewsletter(email) {
        console.log(`[🟢 SUPABASE API] POST /rest/v1/subscribers`); await this._delay(800);
        const db = this._getDB(); 
        if(db.subscribers.find(s => s.email === email)) throw new Error("Email already registered on Newsletter.");
        db.subscribers.push({ id: Date.now(), email, subscribed_at: new Date().toISOString() }); this._saveDB(db); return { status: 201, message: "Subscribed successfully." };
    }

    /* -------------------------------------------------------------------------- */
    /* 8. REAL-TIME WEBSOCKET SIMULATION (SUPABASE REALTIME CHANNELS)             */
    /* -------------------------------------------------------------------------- */
    
    _startWebSocketSimulation() {
        console.log(`[📡 SUPABASE REALTIME] Subscribed to channel 'public:activity_feed'`);
        
        const globalEvents = [
            { icon: "🌍", msg: "Julian from Berlin just funded 100 trees!" },
            { icon: "💧", msg: "Amina connected to The Aquifer Project." },
            { icon: "💚", msg: "Anonymous in Tokyo processed a $500 drop." },
            { icon: "📚", msg: "David signed up as a Remote Educator." },
            { icon: "🕊️", msg: "Crisis relief squad mobilized in Kenya." },
            { icon: "🌱", msg: "Corporate Match applied: Spotify donated $15,000." }
        ];
        
        const emitRandomEvent = () => {
            const timeToNext = Math.floor(Math.random() * 8000) + 10000;
            setTimeout(() => {
                const event = globalEvents[Math.floor(Math.random() * globalEvents.length)];
                window.dispatchEvent(new CustomEvent("global-stream-event", { detail: event }));
                emitRandomEvent(); // recursive stream
            }, timeToNext);
        };

        emitRandomEvent();
    }
}

// Emulate a Global API Singleton
window.api = new GreenfieldPersistentAPI();
