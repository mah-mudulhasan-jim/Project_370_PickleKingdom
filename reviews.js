// --- MOCK REVIEW DATA ---
// Structure: Controlled by review_id, linked to product_id and user_id
// let mockReviews = [
//     {
//         review_id: "REV-1001",
//         product_id: 1, // Matches Spicy Mango Pickle
//         user_name: "Rahim U.",
//         rating: 5,
//         comment: "Absolutely authentic taste! Reminds me of my grandmother's recipe.",
//         date: "2024-12-28"
//     },
//     {
//         review_id: "REV-1002",
//         product_id: 1,
//         user_name: "Karim B.",
//         rating: 4,
//         comment: "Very tasty but a bit too much oil for my preference.",
//         date: "2025-01-01"
//     },
//     {
//         review_id: "REV-1003",
//         product_id: 3, // Matches Garlic Chili Bomb
//         user_name: "SpicyLover99",
//         rating: 5,
//         comment: "This is pure fire! Loved it.",
//         date: "2025-01-02"
//     }
// ];

// --- STATE ---
let currentRating = 0;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    populateProductSelect();
    loadReviews(); // Loads all by default
    initStarRating();
});

// --- 1. POPULATE DROPDOWN ---
function populateProductSelect() {
    // We use 'mockProducts' from the main app.js file
    const select = document.getElementById('product-select');

    if (typeof mockProducts !== 'undefined') {
        mockProducts.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.textContent = p.name;
            select.appendChild(option);
        });
    }
}

// --- 2. STAR RATING LOGIC ---
function initStarRating() {
    const stars = document.querySelectorAll('.star-input');
    const text = document.getElementById('rating-text');

    stars.forEach(star => {
        star.addEventListener('click', function () {
            currentRating = parseInt(this.getAttribute('data-value'));
            updateStarVisuals(currentRating);
            text.innerText = `You rated: ${currentRating} Star${currentRating > 1 ? 's' : ''}`;
        });

        // Optional: Hover effects handled by CSS, but we could add JS hover logic here if needed
    });
}

function updateStarVisuals(rating) {
    const stars = document.querySelectorAll('.star-input');
    stars.forEach(star => {
        const val = parseInt(star.getAttribute('data-value'));
        if (val <= rating) {
            star.classList.add('active');
            star.innerHTML = "★"; // Filled
        } else {
            star.classList.remove('active');
            star.innerHTML = "☆"; // Outline (optional, or keep star symbol and rely on color)
        }
    });
}

// --- 3. FILTER & RENDER REVIEWS ---
function filterReviewsByProduct() {
    const selectedProdId = document.getElementById('product-select').value;
    loadReviews(selectedProdId);
}

function sortReviews() {
    // Re-render based on current filter + new sort
    filterReviewsByProduct();
}

// function loadReviews(filterProductId = "all") {
//     const list = document.getElementById('reviews-list');
//     const title = document.getElementById('reviews-title');
//     const statsContainer = document.getElementById('review-stats');

//     list.innerHTML = "";

//     // Filter
//     let filtered = mockReviews;
//     if (filterProductId !== "all") {
//         // Convert to number for comparison
//         filtered = mockReviews.filter(r => r.product_id === parseInt(filterProductId));

//         // Update Title to show Product Name
//         const prod = mockProducts.find(p => p.id == filterProductId);
//         title.innerText = prod ? `Reviews for ${prod.name}` : "Reviews";
//     } else {
//         title.innerText = "All Reviews";
//     }

//     // Sort
//     const sortType = document.getElementById('sort-reviews').value;
//     if (sortType === 'newest') {
//         filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
//     } else if (sortType === 'highest') {
//         filtered.sort((a, b) => b.rating - a.rating);
//     } else if (sortType === 'lowest') {
//         filtered.sort((a, b) => a.rating - b.rating);
//     }

//     // Update Stats
//     updateStats(filtered, statsContainer);

//     // Render Cards
//     if (filtered.length === 0) {
//         list.innerHTML = `<p style="text-align:center; color:#777; padding:20px;">No reviews found for this selection. Be the first!</p>`;
//         return;
//     }

//     filtered.forEach(r => {
//         // Find product name for the badge
//         const product = mockProducts.find(p => p.id === r.product_id);
//         const productName = product ? product.name : "Unknown Product";

//         const card = document.createElement('div');
//         card.className = 'review-card';
//         card.innerHTML = `
//             <div class="rc-header">
//                 <div class="rc-user">
//                     <div class="rc-avatar">${r.user_name.charAt(0)}</div>
//                     <div class="rc-meta">
//                         <h4>${r.user_name}</h4>
//                         <span>${r.date}</span>
//                     </div>
//                 </div>
//                 <div class="rc-rating">
//                     ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
//                 </div>
//             </div>
//             <div class="rc-body">
//                 ${r.comment}
//             </div>
//             <div class="rc-product-badge">Product: ${productName}</div>
//             <div class="rc-id">ID: ${r.review_id}</div>
//         `;
//         list.appendChild(card);
//     });
// }

function updateStats(reviews, container) {
    if (reviews.length === 0) {
        container.style.display = 'none';
        return;
    }
    container.style.display = 'flex';

    const avg = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;

    container.innerHTML = `
        <div>
            <span class="average-score">${avg.toFixed(1)}</span>
            <div style="font-size:0.8rem; color:#555;">out of 5</div>
        </div>
        <div style="flex:1;">
            <div style="font-weight:bold; color:var(--earth-brown);">${reviews.length} Customer Ratings</div>
            <div style="font-size:0.85rem; color:#666;">Based on selected filters</div>
        </div>
    `;
}

// --- 4. SUBMIT REVIEW LOGIC ---
// function submitReview() {
//     const prodId = document.getElementById('product-select').value;
//     const comment = document.getElementById('review-comment').value;

//     // Validation
//     if (prodId === "all") {
//         alert("Please select a product to review.");
//         return;
//     }
//     if (currentRating === 0) {
//         alert("Please select a star rating.");
//         return;
//     }

//     // Generate Unique Review ID
//     const newId = "REV-" + Date.now();

//     // Simulate User (In real app, get from Auth)
//     const currentUser = JSON.parse(localStorage.getItem('pickle_user')) || { name: "Guest User" };

//     const newReview = {
//         review_id: newId,
//         product_id: parseInt(prodId),
//         user_name: currentUser.name,
//         rating: currentRating,
//         comment: comment,
//         date: new Date().toISOString().split('T')[0]
//     };

//     // Add to Mock Data (In real app, POST to API)
//     mockReviews.unshift(newReview); // Add to top

//     // Visual Feedback
//     alert("Review Submitted Successfully!");

//     // Reset Form
//     document.getElementById('review-comment').value = "";
//     currentRating = 0;
//     updateStarVisuals(0);
//     document.getElementById('rating-text').innerText = "Click to rate";

//     // Refresh List
//     filterReviewsByProduct();
// }


// --- UPDATED reviews.js ---

// Remove the static 'mockReviews' array variable entirely.

// --- 3. FILTER & RENDER REVIEWS ---
function filterReviewsByProduct() {
    const selectedProdId = document.getElementById('product-select').value;
    loadReviews(selectedProdId);
}

// Updated loadReviews to fetch from PHP
async function loadReviews(filterProductId = "all") {
    const list = document.getElementById('reviews-list');
    const title = document.getElementById('reviews-title');
    const statsContainer = document.getElementById('review-stats');

    list.innerHTML = "<p>Loading reviews...</p>"; // Loading state

    try {
        // FETCH DATA FROM PHP BACKEND
        const response = await fetch('get_reviews.php');
        let allReviews = await response.json();

        // Filter Logic
        let filtered = allReviews;
        if (filterProductId !== "all") {
            filtered = allReviews.filter(r => r.product_id == filterProductId);
        }

        // (The rest of your rendering logic stays largely the same)
        updateStats(filtered, statsContainer);

        if (filtered.length === 0) {
            list.innerHTML = `<p style="text-align:center; color:#777; padding:20px;">No reviews found.</p>`;
            return;
        }

        list.innerHTML = ""; // Clear loading message

        filtered.forEach(r => {
            const card = document.createElement('div');
            card.className = 'review-card';
            card.innerHTML = `
                <div class="rc-header">
                    <div class="rc-user">
                        <div class="rc-avatar">${r.user_name.charAt(0)}</div>
                        <div class="rc-meta">
                            <h4>${r.user_name}</h4>
                            <span>${r.date}</span>
                        </div>
                    </div>
                    <div class="rc-rating">
                        ${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}
                    </div>
                </div>
                <div class="rc-body">${r.comment}</div>
                <div class="rc-product-badge">Product ID: ${r.product_id}</div>
            `;
            list.appendChild(card);
        });

    } catch (error) {
        console.error('Error fetching reviews:', error);
        list.innerHTML = "<p style='color:red;'>Failed to load reviews. Please check your connection.</p>";
    }
}

// Updated submitReview to send data to PHP
async function submitReview() {
    const prodId = document.getElementById('product-select').value;
    const comment = document.getElementById('review-comment').value;

    if (prodId === "all") { alert("Please select a product."); return; }
    if (currentRating === 0) { alert("Please select a rating."); return; }

    // Hardcoded User ID for now (Assuming you have a user with ID 1 in your DB)
    // In the future, you will get this from the logged-in session
    const currentUserId = 1;

    const reviewData = {
        product_id: prodId,
        user_id: currentUserId,
        rating: currentRating,
        comment: comment
    };

    try {
        const response = await fetch('get_reviews.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(reviewData)
        });

        const result = await response.json();

        if (result.status === 'success') {
            alert("Review Submitted Successfully!");

            // Reset Form
            document.getElementById('review-comment').value = "";
            currentRating = 0;
            updateStarVisuals(0);

            // Reload List to show new review
            loadReviews(prodId);
        } else {
            alert("Error: " + result.message);
        }

    } catch (error) {
        console.error('Error submitting review:', error);
        alert("Something went wrong.");
    }
}