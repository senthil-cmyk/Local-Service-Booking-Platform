/* Neha — Provider Profile Page Logic (classic script) */
(function () {
  window.FixItNav.init({ root: '../', active: 'services' });

  var esc = window.FixItAuth.escapeHtml;
  var rootEl = document.getElementById('profile-root');
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');

  var approved = window.FixItData.getProviders();
  var pro = id ? window.FixItData.getProviderById(id) : approved[0];

  if (!pro || !pro.approved) {
    rootEl.innerHTML =
      '<div class="empty-state" style="margin:48px 0;">' +
        '<h3>Technician not found</h3>' +
        '<p>This profile may be pending approval or no longer available.</p>' +
        '<a href="../neetushree/services.html" class="btn-pill btn-pill-sm">Browse verified pros</a>' +
      '</div>';
    return;
  }

  var reviews = window.FixItData.getReviewsForProvider(pro.id);
  var ratingLine = pro.reviewCount > 0
    ? ('&#9733; ' + Number(pro.rating || 0).toFixed(1) + ' (' + pro.reviewCount + ' reviews)')
    : 'New verified pro';

  var skillsHtml = (pro.skills || []).map(function (s) {
    return '<span class="skill-chip">' + esc(s) + '</span>';
  }).join('');

  var reviewsHtml = reviews.length
    ? reviews.map(function (r) {
        var stars = '';
        for (var i = 0; i < 5; i++) {
          stars += i < r.rating ? '&#9733;' : '&#9734;';
        }
        return (
          '<div class="review-item">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
              '<strong>' + esc(r.customerName) + '</strong>' +
              '<span style="font-size:12px;color:var(--muted);">' + esc(r.createdAt) + '</span>' +
            '</div>' +
            '<div style="font-size:13px;margin-bottom:6px;letter-spacing:1px;">' + stars + '</div>' +
            '<p style="margin:0;color:var(--muted);font-size:14px;">' + esc(r.comment) + '</p>' +
          '</div>'
        );
      }).join('')
    : '<p style="color:var(--muted);font-size:14px;">No written reviews yet. Be the first to review after your booking.</p>';

  rootEl.innerHTML =
    '<div style="padding-top:28px;">' +
      '<a href="../neetushree/services.html" style="font-size:13px;color:var(--muted);font-weight:500;">&larr; Back to all services</a>' +
    '</div>' +
    '<div class="profile-layout">' +
      '<div>' +
        '<div class="profile-hero">' +
          '<img class="profile-photo" src="../' + esc(pro.photo) + '" alt="' + esc(pro.name) + ' — ' + esc(pro.category) + '">' +
          '<div>' +
            '<span class="eyebrow">' + esc(pro.category) + ' &bull; ' + esc(pro.badge) + '</span>' +
            '<h1 style="font-size:clamp(28px,3.5vw,40px);margin:6px 0 8px;">' + esc(pro.name) + '</h1>' +
            '<p style="margin:0 0 12px;color:var(--muted);">Serving <strong>' + esc(pro.area) + '</strong> and nearby Bengaluru areas</p>' +
            '<div class="tabular-nums" style="display:flex;flex-wrap:wrap;gap:14px;font-size:14px;font-weight:500;">' +
              '<span>' + ratingLine + '</span>' +
              '<span>&bull; ' + esc(pro.experience) + ' years experience</span>' +
              '<span>&bull; ' + esc(pro.workingHours) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<section style="padding:24px 0;border-bottom:1px solid var(--border);">' +
          '<h2 style="font-size:20px;margin-bottom:10px;">About</h2>' +
          '<p style="margin:0;color:var(--muted);">' + esc(pro.bio) + '</p>' +
          '<div class="skills-wrap">' + skillsHtml + '</div>' +
        '</section>' +

        '<section style="padding:24px 0;">' +
          '<h2 style="font-size:20px;margin-bottom:6px;">Customer reviews</h2>' +
          '<div>' + reviewsHtml + '</div>' +
        '</section>' +
      '</div>' +

      '<aside class="booking-aside surface-card">' +
        '<span class="eyebrow">Transparent pricing</span>' +
        '<div class="tabular-nums" style="font-size:36px;font-family:\'Inter Tight\',sans-serif;font-weight:700;margin:8px 0 4px;">&#8377;' + esc(pro.price) + '</div>' +
        '<p style="font-size:13px;color:var(--muted);margin:0 0 20px;">Standard inspection &amp; visit fee. Final repair quote confirmed on site before work begins.</p>' +

        '<div style="border-top:1px solid var(--border);padding:14px 0;font-size:13px;display:flex;flex-direction:column;gap:8px;">' +
          '<div style="display:flex;justify-content:space-between;"><span style="color:var(--muted);">Availability</span><strong>' + (pro.available ? 'Accepting bookings' : 'Currently busy') + '</strong></div>' +
          '<div style="display:flex;justify-content:space-between;"><span style="color:var(--muted);">Hours</span><strong>' + esc(pro.workingHours) + '</strong></div>' +
          '<div style="display:flex;justify-content:space-between;"><span style="color:var(--muted);">Payment</span><strong>Direct after completion</strong></div>' +
        '</div>' +

        '<a href="booking.html?providerId=' + encodeURIComponent(pro.id) + '" class="btn-pill" style="width:100%;margin-top:12px;">Book now &rarr;</a>' +
      '</aside>' +
    '</div>';
})();
