const loginForm = document.querySelector('#login-form');
const loginPanel = document.querySelector('#login-panel');
const accountPanel = document.querySelector('#account-panel');
const accountName = document.querySelector('#account-name');
const accountRole = document.querySelector('#account-role');
const logoutButton = document.querySelector('#logout');
const message = document.querySelector('#message');
const submitButton = loginForm.querySelector('button[type="submit"]');

const state = {
  token: sessionStorage.getItem('token'),
  user: null,
};

function renderSession() {
  loginPanel.hidden = Boolean(state.user);
  accountPanel.hidden = !state.user;
  accountName.textContent = state.user?.name ?? '';
  accountRole.textContent = state.user
    ? (state.user.role === 'admin' ? 'Адміністратор' : 'Клієнт')
    : '';
}

function saveSession(token, user) {
  state.token = token;
  state.user = user;
  sessionStorage.setItem('token', token);
  sessionStorage.setItem('user', JSON.stringify(user));
  renderSession();
}

function logout() {
  state.token = null;
  state.user = null;
  sessionStorage.removeItem('token');
  sessionStorage.removeItem('user');
  message.textContent = '';
  renderSession();
}

async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (state.token) headers.Authorization = 'Bearer ' + state.token;

  const response = await fetch('/api' + path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return null;
  if (response.status === 401 && state.token) logout();

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    const error = payload?.error;
    const details = Array.isArray(error?.details)
      ? error.details.map((detail) => detail.message).filter(Boolean)
      : [];
    throw new Error([error?.message ?? 'Помилка HTTP ' + response.status, ...details].join('; '));
  }
  if (payload === null) throw new Error('Сервер повернув некоректну відповідь.');
  return payload;
}

async function login(email, password) {
  const { data } = await api('/auth/login', { method: 'POST', body: { email, password } });
  saveSession(data.token, data.user);
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  submitButton.disabled = true;
  message.textContent = '';

  try {
    const form = new FormData(loginForm);
    await login(form.get('email'), form.get('password'));
    loginForm.reset();
    await loadAccount();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
});

logoutButton.addEventListener('click', logout);

async function restoreSession() {
  if (!state.token) {
    renderSession();
    return;
  }

  submitButton.disabled = true;
  try {
    const { data } = await api('/auth/me');
    saveSession(state.token, data);
    await loadAccount();
  } catch (error) {
    logout();
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
  }
}


const rentalForm = document.querySelector('#rental-form');
const rentalFields = rentalForm.querySelector('fieldset');
const carSelect = rentalForm.elements.carId;
const rentalMessage = document.querySelector('#rental-message');
const statusFilter = document.querySelector('#status-filter');
const overdueCount = document.querySelector("#overdue-count");
const rentalsList = document.querySelector('#rentals-list');
const rentalsEmpty = document.querySelector('#rentals-empty');
const previousPage = document.querySelector('#previous-page');
const nextPage = document.querySelector('#next-page');
const pageInfo = document.querySelector('#page-info');
const statuses = {
  reserved: 'Заброньовано',
  active: 'Активна',
  completed: 'Завершено',
  cancelled: 'Скасовано',
};
const rentalView = { page: 1, totalPages: 1, carsReady: false, busy: false };
const dateFormat = new Intl.DateTimeFormat('uk-UA', { dateStyle: 'medium', timeZone: 'UTC' });

for (const [value, label] of Object.entries(statuses)) {
  statusFilter.add(new Option(label, value));
}

function updateRentalControls() {
  rentalFields.disabled = rentalView.busy || !rentalView.carsReady;
  statusFilter.disabled = rentalView.busy;
  previousPage.disabled = rentalView.busy || rentalView.page <= 1;
  nextPage.disabled = rentalView.busy || rentalView.page >= rentalView.totalPages;
  logoutButton.disabled = rentalView.busy;
  for (const field of rentalsList.querySelectorAll('select, button')) field.disabled = rentalView.busy;
}

async function act(action) {
  if (rentalView.busy) return;
  rentalView.busy = true;
  rentalMessage.textContent = '';
  updateRentalControls();
  try {
    await action();
  } catch (error) {
    (state.user ? rentalMessage : message).textContent = error.message;
  } finally {
    rentalView.busy = false;
    updateRentalControls();
  }
}

async function loadCars() {
  const firstPage = await api('/cars?page=1&limit=50');
  const cars = [...firstPage.data];
  for (let page = 2; page <= firstPage.meta.totalPages; page += 1) {
    const result = await api('/cars?page=' + page + '&limit=50');
    cars.push(...result.data);
  }
  carSelect.replaceChildren(new Option('Виберіть автомобіль', ''));
  for (const car of cars) {
    carSelect.add(new Option(car.displayName + ' · ' + car.plate, car.id));
  }
  rentalView.carsReady = cars.length > 0;
}

function isOverdue(rental, now) {
  return (rental.status === "reserved" || rental.status === "active")
    && Date.parse(rental.endDate) < now;
}

function renderRentals(rentals) {
  const now = Date.now();
  let overdueTotal = 0;
  rentalsList.replaceChildren();
  rentalsEmpty.hidden = rentals.length > 0;
  for (const rental of rentals) {
    const row = document.createElement('li');
    const description = document.createElement('div');
    const title = document.createElement('strong');
    const details = document.createElement('p');
    title.textContent = rental.title;
    const dates = [rental.startDate, rental.endDate].map((value) => dateFormat.format(new Date(value)));
    details.textContent = (rental.carId?.displayName ?? 'Автомобіль недоступний') + ' · ' + dates.join(' – ');
    description.append(title);
    if (isOverdue(rental, now)) {
      overdueTotal += 1;
      row.classList.add("rental-overdue");
      const badge = document.createElement("span");
      badge.className = "overdue-badge";
      badge.textContent = "Прострочено";
      description.append(badge);
    }
    description.append(details);

    const status = document.createElement('select');
    status.setAttribute('aria-label', 'Статус оренди «' + rental.title + '»');
    for (const [value, label] of Object.entries(statuses)) status.add(new Option(label, value));
    status.value = rental.status;
    status.addEventListener('change', () => {
      const value = status.value;
      status.value = rental.status;
      void act(async () => {
        await api('/rentals/' + rental.id, { method: 'PATCH', body: { status: value } });
        await loadRentals();
        rentalMessage.textContent = 'Статус оновлено.';
      });
    });

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'delete-button';
    remove.textContent = 'Видалити';
    remove.addEventListener('click', () => {
      void act(async () => {
        await api('/rentals/' + rental.id, { method: 'DELETE' });
        await loadRentals();
        rentalMessage.textContent = 'Оренду видалено.';
      });
    });
    row.append(description, status, remove);
    rentalsList.append(row);
  }
  overdueCount.textContent = "Прострочено на цій сторінці: " + overdueTotal;
}

async function loadRentals(page = rentalView.page) {
  const query = new URLSearchParams({ page, limit: 5, sort: '-createdAt' });
  if (statusFilter.value) query.set('status', statusFilter.value);
  const { data, meta } = await api('/rentals?' + query);
  const totalPages = Math.max(1, meta.totalPages);
  if (page > totalPages) return loadRentals(totalPages);
  rentalView.page = page;
  rentalView.totalPages = totalPages;
  renderRentals(data);
  pageInfo.textContent = 'Сторінка ' + page + ' з ' + totalPages;
}

function loadAccount() {
  rentalView.page = 1;
  rentalView.totalPages = 1;
  rentalView.carsReady = false;
  rentalsList.replaceChildren();
  pageInfo.textContent = '';
  overdueCount.textContent = '';
  statusFilter.value = '';
  return act(async () => {
    await loadRentals();
    await loadCars();
  });
}

statusFilter.addEventListener('change', () => void act(() => loadRentals(1)));
previousPage.addEventListener('click', () => void act(() => loadRentals(rentalView.page - 1)));
nextPage.addEventListener('click', () => void act(() => loadRentals(rentalView.page + 1)));

rentalForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(rentalForm));
  body.totalPrice = Number(body.totalPrice);
  void act(async () => {
    await api('/rentals', { method: 'POST', body });
    rentalForm.reset();
    statusFilter.value = '';
    await loadRentals(1);
    rentalMessage.textContent = 'Оренду створено.';
  });
});

void restoreSession();
