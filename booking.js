/* Neha — Booking Form Logic (classic script) */
(function () {
  window.FixItNav.init({ root: '../', active: 'services' });

  var esc = window.FixItAuth.escapeHtml;
  var rootEl = document.getElementById('booking-root');
  var user = window.FixItAuth.requireRole(['customer'], '../', rootEl);
  if (!user) return;

  var params = new URLSearchParams(window.location.search);
  var proId = params.get('providerId');
  var approved = window.FixItData.getProviders();
  var pro = proId ? window.FixItData.getProviderById(proId) : approved[0];

  if (!pro || !pro.approved) {
    rootEl.innerHTML =
      '<div class="empty-state" style="margin:48px 0;">' +
        '<h3>Select a technician first</h3>' +
        '<p>Choose a verified technician from our services directory to schedule a visit.</p>' +
        '<a href="../neetushree/services.html" class="btn-pill btn-pill-sm">Browse services</a>' +
      '</div>';
    return;
  }

  var dateInput = document.getElementById('bk-date');
  var slotSelect = document.getElementById('bk-slot');
  var areaSelect = document.getElementById('bk-area');
  var addrInput = document.getElementById('bk-address');
  var descInput = document.getElementById('bk-desc');
  var errBox = document.getElementById('booking-error');
  var summaryEl = document.getElementById('booking-summary');
  var form = document.getElementById('booking-form');

  // Set min date to local today and default to tomorrow
  var now = new Date();
  var todayStr = window.FixItData.toLocalDateStr(now);
  var tomorrowStr = window.FixItData.toLocalDateStr(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  dateInput.min = todayStr;
  dateInput.value = tomorrowStr;

  window.FixItData.areas.forEach(function (area) {
    var opt = document.createElement('option');
    opt.value = area;
    opt.textContent = area;
    if (area === (user.area || pro.area)) opt.selected = true;
    areaSelect.appendChild(opt);
  });

  function renderSummary() {
    summaryEl.innerHTML =
      '<span class="eyebrow">Booking summary</span>' +
      '<div style="display:flex;gap:14px;align-items:center;margin:16px 0 20px;padding-bottom:18px;border-bottom:1px solid var(--border);">' +
        '<img src="../' + esc(pro.photo) + '" alt="' + esc(pro.name) + '" style="width:68px;height:54px;border-radius:10px;object-fit:cover;">' +
        '<div>' +
          '<div style="font-family:\'Inter Tight\',sans-serif;font-weight:700;font-size:18px;">' + esc(pro.name) + '</div>' +
          '<div style="font-size:13px;color:var(--muted);">' + esc(pro.category) + ' &bull; ' + esc(pro.area) + '</div>' +
        '</div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:10px;font-size:14px;">' +
        '<div style="display:flex;justify-content:space-between;"><span style="color:var(--muted);">Date</span><strong class="tabular-nums">' + esc(dateInput.value || '—') + '</strong></div>' +
        '<div style="display:flex;justify-content:space-between;"><span style="color:var(--muted);">Time slot</span><strong>' + esc(slotSelect.value) + '</strong></div>' +
        '<div style="display:flex;justify-content:space-between;"><span style="color:var(--muted);">Area</span><strong>' + esc(areaSelect.value) + '</strong></div>' +
        '<div style="display:flex;justify-content:space-between;padding-top:12px;border-top:1px solid var(--border);font-size:16px;">' +
          '<span>Visit fee</span><strong class="tabular-nums">&#8377;' + esc(pro.price) + '</strong>' +
        '</div>' +
      '</div>' +
      '<p style="margin:16px 0 0;font-size:12px;color:var(--muted);">Pay the technician directly in cash or UPI after the job is completed.</p>';
  }

  dateInput.addEventListener('change', renderSummary);
  slotSelect.addEventListener('change', renderSummary);
  areaSelect.addEventListener('change', renderSummary);
  renderSummary();

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errBox.hidden = true;

    var dateVal = dateInput.value;
    var addressVal = addrInput.value.trim();
    var descVal = descInput.value.trim();

    if (!dateVal || dateVal < todayStr) {
      errBox.textContent = 'Please select today or a future date.';
      errBox.hidden = false;
      dateInput.focus();
      return;
    }
    if (addressVal.length < 8) {
      errBox.textContent = 'Please enter your complete street address in Bengaluru.';
      errBox.hidden = false;
      addrInput.focus();
      return;
    }
    if (descVal.length < 10) {
      errBox.textContent = 'Please describe the issue in at least a few words.';
      errBox.hidden = false;
      descInput.focus();
      return;
    }

    window.FixItData.createBooking({
      customerId: user.id,
      customerName: user.name,
      providerId: pro.id,
      providerName: pro.name,
      category: pro.category,
      area: areaSelect.value,
      address: addressVal,
      date: dateVal,
      timeSlot: slotSelect.value,
      description: descVal,
      price: pro.price
    });

    window.location.href = '../naveen/my-bookings.html?booked=1';
  });
})();
