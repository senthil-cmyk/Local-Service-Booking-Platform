/* Neha — Review Page Logic (classic script) */
(function () {
  window.FixItNav.init({ root: '../', active: 'bookings' });

  var esc = window.FixItAuth.escapeHtml;
  var rootEl = document.getElementById('review-root');
  var user = window.FixItAuth.requireRole(['customer'], '../', rootEl);
  if (!user) return;

  var params = new URLSearchParams(window.location.search);
  var bookingId = params.get('bookingId');
  var booking = bookingId ? window.FixItData.getBookingById(bookingId) : null;

  if (!booking || booking.customerId !== user.id) {
    rootEl.innerHTML =
      '<div class="empty-state" style="margin:48px 0;">' +
        '<h3>Booking not found</h3>' +
        '<p>Select a completed booking from your bookings list to leave a review.</p>' +
        '<a href="../naveen/my-bookings.html" class="btn-pill btn-pill-sm">Go to my bookings</a>' +
      '</div>';
    return;
  }

  if (booking.status !== 'Completed') {
    rootEl.innerHTML =
      '<div class="empty-state" style="margin:48px 0;">' +
        '<h3>Reviews open after completion</h3>' +
        '<p>This booking is currently <strong>' + esc(booking.status) + '</strong>. You can rate the technician once the job is marked Completed.</p>' +
        '<a href="../naveen/my-bookings.html" class="btn-pill btn-pill-sm">Back to my bookings</a>' +
      '</div>';
    return;
  }

  if (window.FixItData.hasReviewForBooking(booking.id)) {
    rootEl.innerHTML =
      '<div class="empty-state" style="margin:48px 0;">' +
        '<h3>Already reviewed</h3>' +
        '<p>Thank you! You have already submitted a review for this visit with ' + esc(booking.providerName) + '.</p>' +
        '<a href="profile.html?id=' + encodeURIComponent(booking.providerId) + '" class="btn-pill btn-pill-sm">View technician profile</a>' +
      '</div>';
    return;
  }

  var selectedRating = 5;
  rootEl.innerHTML =
    '<div class="review-wrap surface-card">' +
      '<span class="eyebrow">Completed job review</span>' +
      '<h1 style="font-size:30px;margin:8px 0 6px;">Rate ' + esc(booking.providerName) + '</h1>' +
      '<p style="color:var(--muted);margin:0 0 22px;font-size:14px;">' + esc(booking.category) + ' &bull; ' + esc(booking.date) + ' &bull; ' + esc(booking.area) + '</p>' +

      '<div id="review-error" class="alert-box alert-error" hidden></div>' +

      '<form id="review-form" novalidate>' +
        '<div class="form-group">' +
          '<label class="form-label">Star rating</label>' +
          '<div class="star-picker" role="radiogroup" aria-label="Star rating">' +
            '<button type="button" class="star-btn active" data-star="1" aria-label="1 star">&#9733;</button>' +
            '<button type="button" class="star-btn active" data-star="2" aria-label="2 stars">&#9733;</button>' +
            '<button type="button" class="star-btn active" data-star="3" aria-label="3 stars">&#9733;</button>' +
            '<button type="button" class="star-btn active" data-star="4" aria-label="4 stars">&#9733;</button>' +
            '<button type="button" class="star-btn active" data-star="5" aria-label="5 stars">&#9733;</button>' +
          '</div>' +
        '</div>' +

        '<div class="form-group">' +
          '<label class="form-label" for="review-comment">Your feedback</label>' +
          '<textarea class="form-textarea" id="review-comment" required placeholder="How was punctuality, repair quality and pricing?"></textarea>' +
        '</div>' +

        '<div style="display:flex;gap:12px;align-items:center;">' +
          '<button type="submit" class="btn-pill">Submit review &rarr;</button>' +
          '<a href="../naveen/my-bookings.html" class="btn-pill btn-pill-outline">Cancel</a>' +
        '</div>' +
      '</form>' +
    '</div>';

  var starBtns = rootEl.querySelectorAll('.star-btn');
  function updateStars(val) {
    selectedRating = val;
    for (var i = 0; i < starBtns.length; i++) {
      var s = parseInt(starBtns[i].getAttribute('data-star'), 10);
      starBtns[i].classList.toggle('active', s <= val);
    }
  }

  for (var i = 0; i < starBtns.length; i++) {
    starBtns[i].addEventListener('click', function () {
      updateStars(parseInt(this.getAttribute('data-star'), 10));
    });
  }

  var form = document.getElementById('review-form');
  var errBox = document.getElementById('review-error');
  var commentInput = document.getElementById('review-comment');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.hidden = true;
    var comment = commentInput.value.trim();
    if (comment.length < 6) {
      errBox.textContent = 'Please write a short comment (at least 6 characters).';
      errBox.hidden = false;
      commentInput.focus();
      return;
    }

    window.FixItData.addReview({
      bookingId: booking.id,
      providerId: booking.providerId,
      customerName: user.name,
      rating: selectedRating,
      comment: comment
    });

    window.location.href = '../naveen/my-bookings.html?reviewed=1';
  });
})();
