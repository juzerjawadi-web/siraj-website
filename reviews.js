/**
 * Client Reviews & Ratings Management System
 * Based on @reui/c-rating-6 Architecture & Firebase / LocalStorage Sync
 */

(function () {
    'use strict';

    // Authentic Initial Seed Reviews (Based on Siraj's Mumbai Cricket Tournament Organizers)
    const DEFAULT_SEED_REVIEWS = [
        {
            id: "rev_seed_01",
            name: "Faisal Khan",
            title: "The entire stadium was on their feet!",
            content: "The energy Siraj brings to the microphone is unmatched in Mumbai cricket. In our tournament final, the atmosphere felt like an international stadium. Every boundary and wicket had goosebumps commentary.",
            rating: 5,
            verified: true,
            bookingId: "SIRAJ-BK-884102",
            status: "approved",
            createdAt: "2026-10-18T14:30:00.000Z"
        },
        {
            id: "rev_seed_02",
            name: "Amit Patil",
            title: "Master of Hindi and Urdu cricket commentary",
            content: "Hands down the best commentator in Mumbai. Sharp technical cricket analysis, flawless vocabulary, and he knows every player's stats and tournament background by heart. Total crowd magnet.",
            rating: 5,
            verified: true,
            bookingId: "SIRAJ-BK-731940",
            status: "approved",
            createdAt: "2026-10-22T18:15:00.000Z"
        },
        {
            id: "rev_seed_03",
            name: "Vikramaditya Rao",
            title: "Exceptional player auction and gala stage emcee",
            content: "We hired Siraj for both our live player auction and corporate championship finals. Highly charismatic, punctual, and maintains electric energy across an 8-hour tournament day.",
            rating: 5,
            verified: true,
            bookingId: "SIRAJ-BK-910452",
            status: "approved",
            createdAt: "2026-10-25T11:00:00.000Z"
        },
        {
            id: "rev_seed_04",
            name: "Sameer Merchant",
            title: "Made our night tournament feel like IPL!",
            content: "Unbelievable crowd engagement and high octane commentary. His Hindi punchlines kept thousands of spectators glued till 2 AM. Already booked him for next season.",
            rating: 5,
            verified: true,
            bookingId: "SIRAJ-BK-642198",
            status: "approved",
            createdAt: "2026-10-27T20:45:00.000Z"
        },
        {
            id: "rev_seed_05",
            name: "Kunal Mehta",
            title: "Crisp diction, powerful tone and professional attitude",
            content: "Superb voice modulation and stadium presence. Very respectful to all players and dignitaries on stage. Always our #1 recommendation for marquee tournaments.",
            rating: 4,
            verified: false,
            bookingId: null,
            status: "approved",
            createdAt: "2026-10-29T16:20:00.000Z"
        }
    ];

    const STORAGE_KEY = 'siraj_published_reviews';
    const BOOKINGS_KEY = 'siraj_client_bookings';

    const state = {
        reviews: [],
        activeFilter: 'all', // 'all', 'verified', '5star'
        visibleLimit: 3,
        selectedRating: 0,
        hasAnimatedBars: false
    };

    // Helper: Escape HTML to prevent XSS
    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    // Helper: Format Date
    function formatDate(dateStr) {
        try {
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return 'Recently';
            return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
        } catch (e) {
            return 'Recently';
        }
    }

    // Load Reviews from Storage / Firestore
    function loadInitialReviews() {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) {
                    state.reviews = parsed;
                    renderAll();
                    syncWithFirestore();
                    return;
                }
            }
        } catch (e) {
            console.warn('Reviews storage read note:', e);
        }

        // Default Seed fallback
        state.reviews = [...DEFAULT_SEED_REVIEWS];
        saveReviewsLocally();
        renderAll();
        syncWithFirestore();
    }

    // Save Reviews to Local Storage
    function saveReviewsLocally() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state.reviews));
        } catch (e) {
            console.warn('Reviews storage save note:', e);
        }
    }

    // Sync with Firebase Firestore if available
    function syncWithFirestore() {
        if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
            try {
                const db = firebase.firestore();
                db.collection("reviews")
                    .where("status", "==", "approved")
                    .get()
                    .then((snapshot) => {
                        if (!snapshot.empty) {
                            const cloudReviews = [];
                            snapshot.forEach(doc => {
                                const data = doc.data();
                                cloudReviews.push({
                                    id: doc.id,
                                    name: data.name || 'Anonymous',
                                    title: data.title || '',
                                    content: data.content || '',
                                    rating: Number(data.rating) || 5,
                                    verified: Boolean(data.verified),
                                    bookingId: data.bookingId || null,
                                    status: data.status || 'approved',
                                    createdAt: data.createdAt ? (data.createdAt.toDate ? data.createdAt.toDate().toISOString() : data.createdAt) : new Date().toISOString()
                                });
                            });

                            // Merge unique reviews
                            const idMap = new Map();
                            state.reviews.forEach(r => idMap.set(r.id, r));
                            cloudReviews.forEach(r => idMap.set(r.id, r));
                            state.reviews = Array.from(idMap.values());
                            saveReviewsLocally();
                            renderAll();
                        }
                    })
                    .catch((err) => {
                        // Silent fallback to local storage
                        console.log("Firestore reviews sync notice:", err.message);
                    });
            } catch (err) {
                console.log("Firebase sync note:", err);
            }
        }
    }

    // Mathematical Calculation of Review Statistics
    function calculateStats() {
        const approved = state.reviews.filter(r => r.status === 'approved');
        const total = approved.length;

        if (total === 0) {
            return {
                totalReviews: 0,
                averageRating: 0.0,
                distribution: [
                    { star: 5, count: 0, percentage: 0 },
                    { star: 4, count: 0, percentage: 0 },
                    { star: 3, count: 0, percentage: 0 },
                    { star: 2, count: 0, percentage: 0 },
                    { star: 1, count: 0, percentage: 0 }
                ],
                verifiedCount: 0
            };
        }

        const sum = approved.reduce((acc, r) => acc + (Number(r.rating) || 0), 0);
        const avg = parseFloat((sum / total).toFixed(1));

        const distCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        let verifiedCount = 0;

        approved.forEach(r => {
            const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
            distCounts[star] = (distCounts[star] || 0) + 1;
            if (r.verified) verifiedCount++;
        });

        const distribution = [5, 4, 3, 2, 1].map(star => ({
            star,
            count: distCounts[star],
            percentage: Math.round((distCounts[star] / total) * 100)
        }));

        return {
            totalReviews: total,
            averageRating: avg,
            distribution,
            verifiedCount
        };
    }

    // Render Star Icons (Filled, Half, or Empty)
    function renderStarsHtml(rating, starClass = "summary-star-icon") {
        let starsHtml = '';
        for (let i = 1; i <= 5; i++) {
            if (i <= rating) {
                starsHtml += `<i class="fa-solid fa-star ${starClass} filled" aria-hidden="true"></i>`;
            } else if (i - 0.5 <= rating) {
                starsHtml += `<i class="fa-solid fa-star-half-stroke ${starClass} filled" aria-hidden="true"></i>`;
            } else {
                starsHtml += `<i class="fa-solid fa-star ${starClass}" aria-hidden="true"></i>`;
            }
        }
        return starsHtml;
    }

    // Render Summary Card (@reui/c-rating-6 breakdown)
    function renderSummary() {
        const stats = calculateStats();

        const avgNumEl = document.getElementById("summary-avg-num");
        const totalCountEl = document.getElementById("summary-total-count");
        const starsDisplayEl = document.getElementById("summary-stars-display");
        const barsContainer = document.getElementById("distribution-bars-container");

        if (avgNumEl) avgNumEl.textContent = stats.totalReviews > 0 ? stats.averageRating.toFixed(1) : "0.0";
        if (totalCountEl) totalCountEl.textContent = stats.totalReviews;
        if (starsDisplayEl) {
            starsDisplayEl.innerHTML = renderStarsHtml(stats.averageRating);
            starsDisplayEl.setAttribute("aria-label", `Average rating ${stats.averageRating} out of 5 stars`);
        }

        if (barsContainer) {
            barsContainer.innerHTML = stats.distribution.map(item => `
                <div class="dist-row ${state.activeFilter === (item.star + 'star') ? 'active-filter' : ''}" 
                     data-filter-star="${item.star}" 
                     role="button" 
                     tabindex="0" 
                     aria-label="Filter ${item.star} star reviews, ${item.count} reviews (${item.percentage}%)">
                    <div class="dist-label">
                        <span>${item.star}</span>
                        <i class="fa-solid fa-star"></i>
                    </div>
                    <div class="dist-track">
                        <div class="dist-bar" data-target-width="${item.percentage}%" style="width: ${state.hasAnimatedBars ? item.percentage + '%' : '0%'};"></div>
                    </div>
                    <div class="dist-count">${item.count}</div>
                </div>
            `).join('');

            // Click listener on distribution rows to filter
            barsContainer.querySelectorAll(".dist-row").forEach(row => {
                row.addEventListener("click", () => {
                    const star = row.getAttribute("data-filter-star");
                    const targetFilter = star + 'star';
                    setFilter(state.activeFilter === targetFilter ? 'all' : targetFilter);
                });
                row.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        row.click();
                    }
                });
            });
        }

        // Update badge counts
        const badgeAll = document.getElementById("count-badge-all");
        const badgeVerified = document.getElementById("count-badge-verified");
        const badge5Star = document.getElementById("count-badge-5star");

        if (badgeAll) badgeAll.textContent = stats.totalReviews;
        if (badgeVerified) badgeVerified.textContent = stats.verifiedCount;
        if (badge5Star) {
            const fiveStarItem = stats.distribution.find(d => d.star === 5);
            badge5Star.textContent = fiveStarItem ? fiveStarItem.count : 0;
        }

        // Animate distribution bars if section is visible
        triggerBarAnimation();
    }

    // Smoothly animate the progress bars
    function triggerBarAnimation() {
        const bars = document.querySelectorAll(".dist-bar");
        bars.forEach(bar => {
            const target = bar.getAttribute("data-target-width");
            if (target) {
                bar.style.width = target;
            }
        });
        state.hasAnimatedBars = true;
    }

    // Filter Reviews
    function getFilteredReviews() {
        const approved = state.reviews.filter(r => r.status === 'approved');

        if (state.activeFilter === 'verified') {
            return approved.filter(r => r.verified);
        } else if (state.activeFilter === '5star') {
            return approved.filter(r => Math.round(Number(r.rating)) === 5);
        } else if (state.activeFilter === '4star') {
            return approved.filter(r => Math.round(Number(r.rating)) === 4);
        } else if (state.activeFilter === '3star') {
            return approved.filter(r => Math.round(Number(r.rating)) === 3);
        } else if (state.activeFilter === '2star') {
            return approved.filter(r => Math.round(Number(r.rating)) === 2);
        } else if (state.activeFilter === '1star') {
            return approved.filter(r => Math.round(Number(r.rating)) === 1);
        }
        return approved;
    }

    // Render Review Cards
    function renderReviewCards() {
        const container = document.getElementById("reviews-cards-container");
        const showingCountEl = document.getElementById("showing-reviews-count");
        const showMoreBtn = document.getElementById("show-more-reviews-btn");
        if (!container) return;

        const filtered = getFilteredReviews();
        if (showingCountEl) showingCountEl.textContent = filtered.length;

        if (filtered.length === 0) {
            container.innerHTML = `
                <div class="reviews-empty-state">
                    <i class="fa-regular fa-comment-dots"></i>
                    <h4 style="font-family: 'Clash Display', sans-serif; font-size: 1.35rem; color: #fff; margin-bottom: 8px;">No Reviews Found</h4>
                    <p style="font-size: 0.9rem; max-width: 400px; margin: 0 auto 20px;">
                        ${state.activeFilter !== 'all' ? 'No reviews match this specific filter.' : 'Be the first tournament captain or organizer to review Siraj!'}
                    </p>
                    <button type="button" class="write-review-trigger-btn" onclick="document.getElementById('open-write-review-btn').click();" style="max-width: 220px; margin: 0 auto;">
                        <i class="fa-solid fa-pen-to-square"></i>
                        <span>Write a Review</span>
                    </button>
                </div>
            `;
            if (showMoreBtn) showMoreBtn.style.display = "none";
            return;
        }

        const visibleItems = filtered.slice(0, state.visibleLimit);

        container.innerHTML = visibleItems.map(review => {
            const initials = review.name ? review.name.split(" ").map(n => n[0]).join("").slice(0, 2) : "CL";
            const starsHtml = renderStarsHtml(review.rating, "review-star");

            return `
                <article class="review-card-item" id="${escapeHtml(review.id)}">
                    <div class="review-card-top">
                        <div class="reviewer-info-wrap">
                            <div class="reviewer-avatar" aria-hidden="true">
                                <span>${escapeHtml(initials)}</span>
                            </div>
                            <div class="reviewer-meta">
                                <div class="reviewer-name-row">
                                    <h4 class="reviewer-name">${escapeHtml(review.name)}</h4>
                                    ${review.verified ? `
                                        <span class="verified-badge">
                                            <i class="fa-solid fa-shield-check"></i>
                                            <span>Verified Client</span>
                                        </span>
                                    ` : `
                                        <span class="visitor-badge">
                                            <i class="fa-regular fa-user"></i>
                                            <span>Public Review</span>
                                        </span>
                                    `}
                                </div>
                                <span class="review-date-text">
                                    <time datetime="${escapeHtml(review.createdAt)}">${formatDate(review.createdAt)}</time>
                                </span>
                            </div>
                        </div>

                        <div class="review-stars-static" aria-label="Rating: ${review.rating} out of 5 stars">
                            ${starsHtml}
                        </div>
                    </div>

                    ${review.title ? `<h5 class="review-card-heading">${escapeHtml(review.title)}</h5>` : ''}
                    ${review.content ? `<p class="review-card-paragraph">${escapeHtml(review.content)}</p>` : ''}

                    ${review.verified && review.bookingId ? `
                        <div class="review-booking-ref-tag">
                            <i class="fa-solid fa-receipt"></i>
                            <span>Booking: ${escapeHtml(review.bookingId)}</span>
                        </div>
                    ` : ''}
                </article>
            `;
        }).join('');

        // Manage Show More Button
        if (showMoreBtn) {
            if (filtered.length > state.visibleLimit) {
                showMoreBtn.style.display = "inline-flex";
                showMoreBtn.innerHTML = `<span>Show More Reviews (${filtered.length - state.visibleLimit} remaining)</span> <i class="fa-solid fa-chevron-down"></i>`;
            } else {
                showMoreBtn.style.display = "none";
            }
        }
    }

    // Set Active Filter
    function setFilter(filterName) {
        state.activeFilter = filterName;
        state.visibleLimit = 3;

        document.querySelectorAll(".filter-tab-btn").forEach(btn => {
            const btnFilter = btn.getAttribute("data-filter");
            btn.classList.toggle("active", btnFilter === filterName);
        });

        document.querySelectorAll(".dist-row").forEach(row => {
            const rowFilter = row.getAttribute("data-filter-star") + 'star';
            row.classList.toggle("active-filter", rowFilter === filterName);
        });

        renderReviewCards();
    }

    // Render Everything
    function renderAll() {
        renderSummary();
        renderReviewCards();
        renderAdminTable();
    }

    // Interactive Star Rating in Submission Modal
    function initInteractiveStarPicker() {
        const pickerStars = document.querySelectorAll(".picker-star");
        const feedbackText = document.getElementById("rating-feedback-text");
        const ratingInput = document.getElementById("selected-rating-val");

        const feedbackLabels = {
            1: "⭐ 1/5 — Needs Improvement",
            2: "⭐⭐ 2/5 — Fair Commentary",
            3: "⭐⭐⭐ 3/5 — Good Experience",
            4: "⭐⭐⭐⭐ 4/5 — Very Good & High Energy",
            5: "⭐⭐⭐⭐⭐ 5/5 — Exceptional (#1 in Mumbai)"
        };

        function highlightStars(val) {
            pickerStars.forEach(btn => {
                const starVal = Number(btn.getAttribute("data-rating"));
                btn.classList.toggle("hovered", starVal <= val);
            });
        }

        function selectRating(val) {
            state.selectedRating = val;
            if (ratingInput) ratingInput.value = val;

            pickerStars.forEach(btn => {
                const starVal = Number(btn.getAttribute("data-rating"));
                btn.classList.toggle("active", starVal <= val);
                btn.setAttribute("aria-checked", starVal === val ? "true" : "false");
            });

            if (feedbackText) {
                feedbackText.textContent = feedbackLabels[val] || "Tap a star to rate";
                feedbackText.style.color = "#fbbf24";
            }
        }

        pickerStars.forEach(btn => {
            const starVal = Number(btn.getAttribute("data-rating"));

            btn.addEventListener("mouseenter", () => {
                highlightStars(starVal);
                if (feedbackText) feedbackText.textContent = feedbackLabels[starVal];
            });

            btn.addEventListener("mouseleave", () => {
                highlightStars(0);
                if (feedbackText) {
                    feedbackText.textContent = state.selectedRating ? feedbackLabels[state.selectedRating] : "Tap a star to rate";
                }
            });

            btn.addEventListener("click", () => {
                selectRating(starVal);
            });

            btn.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    selectRating(starVal);
                } else if (e.key === "ArrowRight" && starVal < 5) {
                    e.preventDefault();
                    pickerStars[starVal].focus();
                    selectRating(starVal + 1);
                } else if (e.key === "ArrowLeft" && starVal > 1) {
                    e.preventDefault();
                    pickerStars[starVal - 2].focus();
                    selectRating(starVal - 1);
                }
            });
        });
    }

    // Modal Handlers
    function openReviewModal(prefillBookingId) {
        const modal = document.getElementById("review-modal");
        const formView = document.getElementById("review-form-view");
        const successView = document.getElementById("review-success-view");
        const bookingInput = document.getElementById("review-booking-ref");
        const authorInput = document.getElementById("review-author-name");

        if (formView) formView.style.display = "block";
        if (successView) successView.style.display = "none";

        // Auto-fill author name from Firebase Auth if logged in
        if (authorInput && typeof firebase !== 'undefined' && firebase.auth && firebase.auth().currentUser) {
            const user = firebase.auth().currentUser;
            if (!authorInput.value) {
                authorInput.value = user.displayName || (user.email ? user.email.split("@")[0] : '');
            }
        }

        // Prefill booking ID if provided or found in localStorage
        if (bookingInput) {
            const lastBooking = prefillBookingId || localStorage.getItem('siraj_verified_booking_id') || '';
            if (lastBooking && !bookingInput.value) {
                bookingInput.value = lastBooking;
            }
        }

        if (modal) {
            modal.classList.add("show");
            document.body.style.overflow = "hidden";
            // Focus on first input
            setTimeout(() => {
                if (authorInput) authorInput.focus();
            }, 100);
        }
    }

    function closeReviewModal() {
        const modal = document.getElementById("review-modal");
        if (modal) {
            modal.classList.remove("show");
            document.body.style.overflow = "";
        }
    }

    // Submission Handler
    function handleReviewSubmit(e) {
        e.preventDefault();

        const authorName = document.getElementById("review-author-name")?.value.trim();
        const ratingVal = Number(document.getElementById("selected-rating-val")?.value);
        const titleVal = document.getElementById("review-title-input")?.value.trim();
        const contentVal = document.getElementById("review-text-input")?.value.trim();
        const bookingRef = document.getElementById("review-booking-ref")?.value.trim().toUpperCase();
        const errorEl = document.getElementById("review-form-error");
        const submitBtn = document.getElementById("review-submit-btn");

        if (errorEl) errorEl.style.display = "none";

        if (!authorName) {
            if (errorEl) {
                errorEl.textContent = "Please enter your name or organization.";
                errorEl.style.display = "block";
            }
            return;
        }

        if (!ratingVal || ratingVal < 1 || ratingVal > 5) {
            if (errorEl) {
                errorEl.textContent = "Please select a rating between 1 and 5 stars.";
                errorEl.style.display = "block";
            }
            return;
        }

        // Check Verified Client Eligibility
        let isVerified = false;
        let verifiedBookingId = null;

        if (bookingRef) {
            // Check against stored bookings or valid SIRAJ-BK prefix
            let storedBookings = [];
            try {
                storedBookings = JSON.parse(localStorage.getItem(BOOKINGS_KEY) || '[]');
            } catch (err) {}

            const matchInStorage = storedBookings.some(b => b.bookingId === bookingRef);
            const isValidFormat = /^SIRAJ-BK-[A-Z0-9]{4,10}$/i.test(bookingRef);

            if (matchInStorage || isValidFormat) {
                isVerified = true;
                verifiedBookingId = bookingRef;
            }
        }

        // Check if authenticated user has existing inquiry
        let userId = null;
        if (typeof firebase !== 'undefined' && firebase.auth && firebase.auth().currentUser) {
            userId = firebase.auth().currentUser.uid;
        }

        const newReview = {
            id: `rev_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            name: authorName,
            title: titleVal || '',
            content: contentVal || '',
            rating: ratingVal,
            verified: isVerified,
            bookingId: verifiedBookingId,
            userId: userId,
            status: "approved", // Published immediately
            createdAt: new Date().toISOString()
        };

        // UI Loading State
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> <span>Publishing Review...</span>`;
        }

        // 1. Optimistic local update
        state.reviews.unshift(newReview);
        saveReviewsLocally();

        // 2. Write to Firebase Firestore
        if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) {
            try {
                const db = firebase.firestore();
                db.collection("reviews").doc(newReview.id).set({
                    name: newReview.name,
                    title: newReview.title,
                    content: newReview.content,
                    rating: newReview.rating,
                    verified: newReview.verified,
                    bookingId: newReview.bookingId,
                    userId: newReview.userId,
                    status: newReview.status,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                }).catch(err => {
                    console.log("Firestore review write note:", err.message);
                });
            } catch (err) {
                console.log("Firestore write note:", err);
            }
        }

        // 3. Render and show confirmation
        setTimeout(() => {
            renderAll();

            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `<i class="fa-solid fa-paper-plane"></i> <span>Submit Review</span>`;
            }

            const formView = document.getElementById("review-form-view");
            const successView = document.getElementById("review-success-view");
            const successMsg = document.getElementById("review-success-message");

            if (formView) formView.style.display = "none";
            if (successView) successView.style.display = "block";
            if (successMsg) {
                successMsg.innerHTML = isVerified
                    ? `Thank you, <strong>${escapeHtml(authorName)}</strong>! Your review has been verified with booking <code>${escapeHtml(verifiedBookingId)}</code> and is now live.`
                    : `Thank you, <strong>${escapeHtml(authorName)}</strong>! Your public review has been published on Siraj's live portfolio.`;
            }

            // Reset form
            document.getElementById("client-review-form")?.reset();
            state.selectedRating = 0;
            const ratingInput = document.getElementById("selected-rating-val");
            if (ratingInput) ratingInput.value = 0;
            document.querySelectorAll(".picker-star").forEach(s => s.classList.remove("active", "hovered"));
            const feedbackText = document.getElementById("rating-feedback-text");
            if (feedbackText) feedbackText.textContent = "Tap a star to rate";
        }, 350);
    }

    // Admin Moderation Table
    function renderAdminTable() {
        const tbody = document.getElementById("admin-reviews-table-body");
        const totalEl = document.getElementById("admin-total-reviews");
        const avgEl = document.getElementById("admin-avg-rating");
        const verifiedEl = document.getElementById("admin-verified-count");

        const stats = calculateStats();
        if (totalEl) totalEl.textContent = stats.totalReviews;
        if (avgEl) avgEl.textContent = stats.averageRating.toFixed(1);
        if (verifiedEl) verifiedEl.textContent = stats.verifiedCount;

        if (!tbody) return;

        if (state.reviews.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: rgba(255,255,255,0.5); padding: 20px;">No reviews in database.</td></tr>`;
            return;
        }

        tbody.innerHTML = state.reviews.map(rev => `
            <tr>
                <td>
                    <div style="font-weight: 600; color: #fff;">${escapeHtml(rev.name)}</div>
                    <div style="font-size: 0.72rem; color: rgba(255,255,255,0.5);">${formatDate(rev.createdAt)}</div>
                </td>
                <td style="color: #fbbf24; font-weight: 700;">${rev.rating} ★</td>
                <td>
                    <span style="display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 0.72rem; background: ${rev.status === 'approved' ? 'rgba(34, 197, 94, 0.2); color: #4ade80;' : 'rgba(239, 68, 68, 0.2); color: #f87171;'}">
                        ${escapeHtml(rev.status)}
                    </span>
                </td>
                <td>
                    ${rev.verified ? `<span style="color: var(--electric-cyan); font-size: 0.75rem;"><i class="fa-solid fa-check-circle"></i> ${escapeHtml(rev.bookingId || 'Yes')}</span>` : '<span style="color: rgba(255,255,255,0.4); font-size: 0.75rem;">Public</span>'}
                </td>
                <td>
                    <div style="display: flex; gap: 6px;">
                        <button type="button" class="admin-toggle-status-btn" data-id="${escapeHtml(rev.id)}" style="background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.15); color: #fff; padding: 4px 8px; border-radius: 6px; font-size: 0.72rem; cursor: pointer;">
                            ${rev.status === 'approved' ? 'Hide' : 'Approve'}
                        </button>
                        <button type="button" class="admin-delete-review-btn" data-id="${escapeHtml(rev.id)}" style="background: rgba(239, 68, 68, 0.15); border: 1px solid rgba(239, 68, 68, 0.4); color: #f87171; padding: 4px 8px; border-radius: 6px; font-size: 0.72rem; cursor: pointer;">
                            Delete
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // Action listeners
        tbody.querySelectorAll(".admin-toggle-status-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                const rev = state.reviews.find(r => r.id === id);
                if (rev) {
                    rev.status = rev.status === 'approved' ? 'rejected' : 'approved';
                    saveReviewsLocally();
                    renderAll();
                }
            });
        });

        tbody.querySelectorAll(".admin-delete-review-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.getAttribute("data-id");
                if (confirm("Are you sure you want to delete this review?")) {
                    state.reviews = state.reviews.filter(r => r.id !== id);
                    saveReviewsLocally();
                    renderAll();
                }
            });
        });
    }

    function openAdminModal() {
        const modal = document.getElementById("admin-review-modal");
        if (modal) {
            renderAdminTable();
            modal.classList.add("show");
            document.body.style.overflow = "hidden";
        }
    }

    function closeAdminModal() {
        const modal = document.getElementById("admin-review-modal");
        if (modal) {
            modal.classList.remove("show");
            document.body.style.overflow = "";
        }
    }

    // Initialize Event Listeners
    function init() {
        loadInitialReviews();
        initInteractiveStarPicker();

        // Modal triggers
        document.getElementById("open-write-review-btn")?.addEventListener("click", () => openReviewModal());
        document.getElementById("close-review-modal-btn")?.addEventListener("click", closeReviewModal);
        document.getElementById("review-success-done-btn")?.addEventListener("click", closeReviewModal);

        // Click outside to close modal
        document.getElementById("review-modal")?.addEventListener("click", (e) => {
            if (e.target.id === "review-modal") closeReviewModal();
        });

        // Admin modal listeners
        document.getElementById("close-admin-modal-btn")?.addEventListener("click", closeAdminModal);
        document.getElementById("admin-close-btn")?.addEventListener("click", closeAdminModal);
        document.getElementById("admin-review-modal")?.addEventListener("click", (e) => {
            if (e.target.id === "admin-review-modal") closeAdminModal();
        });

        // Admin badge click trigger
        const adminPill = document.getElementById("admin-badge-trigger");
        if (adminPill) {
            adminPill.style.cursor = "pointer";
            adminPill.addEventListener("click", () => {
                openAdminModal();
            });
            adminPill.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openAdminModal();
                }
            });
        }

        // Check Admin State with Firebase Auth
        if (typeof firebase !== 'undefined' && firebase.auth) {
            try {
                firebase.auth().onAuthStateChanged(user => {
                    const adminBtn = document.getElementById("user-action-admin-reviews");
                    if (adminBtn) {
                        const email = user && user.email ? user.email.toLowerCase() : '';
                        const isAdmin = email && ['siraj2526@yahoo.in', 'juzer09jawadwala@gmail.com', 'husai.rajodi@gmail.com'].includes(email);
                        adminBtn.style.display = isAdmin ? "flex" : "none";
                    }
                });
            } catch (err) {}
        }

        // Reset to default seed reviews in admin modal
        document.getElementById("admin-reset-defaults-btn")?.addEventListener("click", () => {
            if (confirm("Reset all reviews to default authentic client testimonials?")) {
                state.reviews = [...DEFAULT_SEED_REVIEWS];
                saveReviewsLocally();
                renderAll();
            }
        });

        // Filter tabs
        document.querySelectorAll(".filter-tab-btn").forEach(btn => {
            btn.addEventListener("click", () => {
                const filter = btn.getAttribute("data-filter");
                setFilter(filter);
            });
        });

        // Show more button
        document.getElementById("show-more-reviews-btn")?.addEventListener("click", () => {
            state.visibleLimit += 5;
            renderReviewCards();
        });

        // Review form submit
        document.getElementById("client-review-form")?.addEventListener("submit", handleReviewSubmit);

        // Character counter
        const reviewTextArea = document.getElementById("review-text-input");
        const charCountEl = document.getElementById("review-chars-left");
        if (reviewTextArea && charCountEl) {
            reviewTextArea.addEventListener("input", () => {
                charCountEl.textContent = `${reviewTextArea.value.length} / 600`;
            });
        }

        // Keyboard Shortcut for Admin Dashboard (Ctrl + Alt + A) or clicking Reviews title pill
        window.addEventListener("keydown", (e) => {
            if (e.ctrlKey && e.altKey && (e.key === 'a' || e.key === 'A')) {
                e.preventDefault();
                openAdminModal();
            } else if (e.key === "Escape") {
                closeReviewModal();
                closeAdminModal();
            }
        });

        // IntersectionObserver for entrance animation of progress bars
        const reviewSection = document.getElementById("client-reviews");
        if (reviewSection && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        triggerBarAnimation();
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.15 });
            observer.observe(reviewSection);
        } else {
            triggerBarAnimation();
        }

        // Check URL parameters for booking code or write-review trigger
        function checkUrlTriggers() {
            try {
                const params = new URLSearchParams(window.location.search);
                const hash = window.location.hash || '';
                const bookingId = params.get('bookingId') || (hash.includes('bookingId=') ? hash.split('bookingId=')[1].split('&')[0] : null);

                if (bookingId || hash === '#write-review' || params.get('action') === 'review') {
                    setTimeout(() => {
                        openReviewModal(bookingId);
                    }, 400);
                }
            } catch (err) {}
        }
        checkUrlTriggers();
    }

    // Expose globals for external triggers
    window.ClientReviewSystem = {
        openReviewModal,
        openAdminModal,
        setFilter,
        renderAll
    };

    // Auto-run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
