const form = document.getElementById('lookup-form');
const statusEl = document.getElementById('status');
const resultsEl = document.getElementById('results');

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const busStopCode = document.getElementById('busStopCode').value.trim();
  const serviceNo = document.getElementById('serviceNo').value.trim();
  const button = form.querySelector('button');

  if (!/^\d{5}$/.test(busStopCode)) {
    setStatus('Enter a valid 5-digit bus stop code.', true);
    return;
  }

  resultsEl.innerHTML = '';
  setStatus('Loading…');
  button.disabled = true;

  try {
    const query = serviceNo ? `?serviceNo=${encodeURIComponent(serviceNo)}` : '';
    const res = await fetch(`/api/bus-arrival/${busStopCode}${query}`);
    const body = await res.json();

    if (!res.ok) {
      throw new Error(body.error || `Request failed (${res.status})`);
    }

    render(body);
  } catch (err) {
    setStatus(err.message, true);
  } finally {
    button.disabled = false;
  }
});

function render(data) {
  const services = data.services || [];
  if (services.length === 0) {
    setStatus('');
    resultsEl.innerHTML = '<p class="empty">No services returned for this stop.</p>';
    return;
  }

  setStatus(`Bus stop ${data.busStopCode} — ${services.length} service(s)`);
  resultsEl.innerHTML = services.map(renderService).join('');
}

function renderService(service) {
  const arrivals = service.arrivals.length
    ? service.arrivals.map(renderArrival).join('')
    : '<p class="empty">No buses currently in operation.</p>';

  return `
    <article class="service">
      <div class="service__head">
        <span class="service__no">${escapeHtml(service.serviceNo)}</span>
        <span class="service__operator">${escapeHtml(service.operator || '')}</span>
      </div>
      <div class="arrivals">${arrivals}</div>
    </article>
  `;
}

function renderArrival(arrival) {
  const mins = arrival.minutesToArrival;
  let label;
  let modifier = '';
  if (mins === null) {
    label = '—';
  } else if (mins <= 0) {
    label = 'Arr';
    modifier = 'arrival__mins--now';
  } else {
    label = `${mins} min`;
    if (mins <= 3) modifier = 'arrival__mins--soon';
  }

  const meta = [
    arrival.load,
    arrival.busType,
    arrival.wheelchairAccessible ? '<span class="arrival__wab">♿ WAB</span>' : null,
  ]
    .filter(Boolean)
    .join('<br />');

  return `
    <div class="arrival">
      <div class="arrival__mins ${modifier}">${label}</div>
      <div class="arrival__meta">${meta}</div>
    </div>
  `;
}

function setStatus(message, isError = false) {
  statusEl.textContent = message;
  statusEl.classList.toggle('status--error', isError);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}
