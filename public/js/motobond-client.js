// (function () {
//   async function sendQuoteEnquiry(form) {
//     const inputs = Array.from(form.querySelectorAll('input, textarea'));
//     const statusEl = document.getElementById('m') && document.getElementById('m').tagName !== 'INPUT'
//       ? document.getElementById('m')
//       : form.querySelector('.msg') || createStatusBox(form);

//     // Match Name, Email, and "What are you bonding?" inputs in order
//     const emailInput = inputs.find((el) => el.type === 'email' || /email/i.test(el.name || el.id || ''));
//     const otherInputs = inputs.filter((el) => el !== emailInput);

//     const name = (otherInputs[0] ? otherInputs[0].value : '').trim();
//     const email = (emailInput ? emailInput.value : '').trim();
//     const message = (otherInputs[1] ? otherInputs[1].value : '').trim();

//     if (!name || !email) {
//       statusEl.className = 'msg err';
//       statusEl.textContent = 'Please enter your Name and Email.';
//       return;
//     }

//     statusEl.className = 'msg';
//     statusEl.textContent = 'Sending enquiry to backend...';

//     try {
//       const res = await fetch('/api/enquiries', {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           name,
//           email,
//           skuOrCategory: message,
//           message
//         })
//       });

//       const data = await res.json();
//       if (!res.ok) {
//         throw new Error(data.message || 'Failed to save enquiry');
//       }

//       form.reset();
//       statusEl.className = 'msg ok';
//       statusEl.textContent = `Backend Response: Quote saved! (Enquiry ID: ${data.data._id}, Status: ${data.data.status})`;
//     } catch (err) {
//       statusEl.className = 'msg err';
//       statusEl.textContent = `Error: ${err.message}`;
//     }
//   }

//   function createStatusBox(form) {
//     const p = document.createElement('p');
//     p.className = 'msg';
//     p.style.marginTop = '12px';
//     form.appendChild(p);
//     return p;
//   }

//   // Intercept form submit before index4.html's static preview script
//   document.addEventListener('submit', (e) => {
//     const form = e.target;
//     if (form && (form.id === 'enq' || /Send enquiry/i.test(form.textContent || ''))) {
//       e.preventDefault();
//       e.stopImmediatePropagation();
//       sendQuoteEnquiry(form);
//     }
//   }, true);

//   // Also intercept direct click on "Send enquiry" button
//   document.addEventListener('click', (e) => {
//     const btn = e.target.closest('button, input[type="submit"]');
//     if (!btn || !/Send enquiry/i.test(btn.textContent || btn.value || '')) return;
//     const form = btn.closest('form');
//     if (form) {
//       e.preventDefault();
//       e.stopImmediatePropagation();
//       sendQuoteEnquiry(form);
//     }
//   }, true);
// })();


(function () {
  // ==========================================
  // CUSTOMER QUOTE ENQUIRY
  // ==========================================

  function createStatusBox(form) {
    const p = document.createElement('p');
    p.className = 'msg';
    p.style.marginTop = '12px';
    form.appendChild(p);
    return p;
  }

  async function sendQuoteEnquiry(form) {
    const inputs = Array.from(
      form.querySelectorAll('input, textarea')
    ).filter(el => !['submit', 'button', 'hidden'].includes(el.type));

    const existingStatus = document.getElementById('m');

    const statusEl =
      existingStatus && existingStatus.tagName !== 'INPUT'
        ? existingStatus
        : form.querySelector('.msg') || createStatusBox(form);

    const emailInput = inputs.find(
      el =>
        el.type === 'email' ||
        /email/i.test(el.name || el.id || '')
    );

    const otherInputs = inputs.filter(
      el => el !== emailInput
    );

    const name = (
      otherInputs[0] ? otherInputs[0].value : ''
    ).trim();

    const email = (
      emailInput ? emailInput.value : ''
    ).trim();

    const message = (
      otherInputs[1] ? otherInputs[1].value : ''
    ).trim();

    if (!name || !email) {
      statusEl.className = 'msg err';
      statusEl.textContent =
        'Please enter your Name and Email.';
      return;
    }

    statusEl.className = 'msg';
    statusEl.textContent =
      'Sending enquiry to backend...';

    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          email,
          skuOrCategory: message,
          message
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || 'Failed to save enquiry'
        );
      }

      form.reset();

      statusEl.className = 'msg ok';

      const enquiryId = data.data?._id || 'Saved';
      const enquiryStatus = data.data?.status || 'new';

      statusEl.textContent =
        `Quote saved successfully! (ID: ${enquiryId}, Status: ${enquiryStatus})`;

    } catch (err) {
      statusEl.className = 'msg err';
      statusEl.textContent =
        `Error: ${err.message}`;
    }
  }


  // ==========================================
  // ADMIN ENQUIRY SECTION
  // NO LOGIN REQUIRED
  // ==========================================

  function getAdminHost() {
    const portal = document.getElementById('portal');
    const main = portal && portal.querySelector('.main');

    if (!main) return null;

    let box = document.getElementById('adminQuotesInbox');

    if (!box) {
      box = document.createElement('section');

      box.id = 'adminQuotesInbox';
      box.className = 'panel';
      box.style.marginTop = '24px';

      main.appendChild(box);
    }

    return box;
  }


  // ==========================================
  // DISPLAY ENQUIRIES TABLE
  // ==========================================

  function renderQuotesTable(box, quotes) {
    const rows = quotes.map(q => `
      <tr>
        <td>${escapeHtml(q.name || '')}</td>
        <td>${escapeHtml(q.email || '')}</td>
        <td>${escapeHtml(q.message || q.skuOrCategory || '')}</td>
        <td>${escapeHtml(q.status || 'new')}</td>
        <td>
          ${q.createdAt
            ? escapeHtml(new Date(q.createdAt).toLocaleString())
            : ''}
        </td>
      </tr>
    `).join('');

    box.innerHTML = `
      <div style="
        display:flex;
        justify-content:space-between;
        align-items:center;
        gap:12px;
        flex-wrap:wrap;
        margin-bottom:12px;
      ">

        <h3>
          Admin Quote Enquiries (${quotes.length})
        </h3>

        <button
          type="button"
          class="btn out"
          id="adminRefreshQuotesBtn"
        >
          Refresh
        </button>

      </div>

      ${
        quotes.length > 0
          ? `
            <div class="tw">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Bonding / Message</th>
                    <th>Status</th>
                    <th>Received</th>
                  </tr>
                </thead>

                <tbody>
                  ${rows}
                </tbody>
              </table>
            </div>
          `
          : `
            <p class="note">
              No enquiries received yet.
            </p>
          `
      }
    `;

    const refreshBtn = document.getElementById(
      'adminRefreshQuotesBtn'
    );

    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        loadAdminQuotes(box);
      });
    }
  }


  // ==========================================
  // LOAD ENQUIRIES FROM BACKEND
  // NO TOKEN OR AUTHORIZATION HEADER
  // ==========================================

  async function loadAdminQuotes(box) {
    box.innerHTML = `
      <h3>Admin Quote Enquiries</h3>
      <p class="note">Loading enquiries...</p>
    `;

    try {
      const res = await fetch('/api/enquiries');

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || 'Could not load enquiries'
        );
      }

      renderQuotesTable(
        box,
        Array.isArray(data.data) ? data.data : []
      );

    } catch (err) {
      box.innerHTML = `
        <h3>Admin Quote Enquiries</h3>

        <p class="msg err">
          ${escapeHtml(err.message)}
        </p>

        <button
          type="button"
          class="btn out"
          id="adminRetryBtn"
        >
          Try Again
        </button>
      `;

      const retryBtn = document.getElementById(
        'adminRetryBtn'
      );

      if (retryBtn) {
        retryBtn.addEventListener('click', () => {
          loadAdminQuotes(box);
        });
      }
    }
  }


  // ==========================================
  // HTML SECURITY
  // ==========================================

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch =>
      ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[ch]
    );
  }


  // ==========================================
  // CHECK ADMIN PAGE
  // ==========================================

  let adminWasActive = false;

  function checkAdminView() {
    const isAdminRoute =
      window.location.hash === '#admin' ||
      document.body.classList.contains('inportal');

    const existing = document.getElementById(
      'adminQuotesInbox'
    );

    if (!isAdminRoute) {
      if (existing) existing.remove();

      adminWasActive = false;
      return;
    }

    const box = getAdminHost();

    if (!box) return;

    // Load only once when entering the admin page.
    // Avoid repeated backend requests every 600ms.
    if (!adminWasActive || !existing) {
      adminWasActive = true;
      loadAdminQuotes(box);
    }
  }


  // ==========================================
  // CUSTOMER ENQUIRY FORM SUBMISSION
  // ==========================================

  document.addEventListener('submit', function (e) {
    const form = e.target;

    if (
      form &&
      (
        form.id === 'enq' ||
        /Send enquiry/i.test(form.textContent || '')
      )
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();

      sendQuoteEnquiry(form);
    }
  }, true);


  // ==========================================
  // ADMIN PAGE EVENTS
  // ==========================================

  window.addEventListener(
    'hashchange',
    checkAdminView
  );

  document.addEventListener(
    'DOMContentLoaded',
    checkAdminView
  );

  // Initial check in case DOMContentLoaded already fired.
  checkAdminView();

  // Detect dynamically opened admin portals.
  setInterval(checkAdminView, 600);

})();
