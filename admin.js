const adminState = {
  filters: {
    roomId: 'all',
    date: '',
    status: 'all',
    search: '',
  },
  reservations: cloneSeed('reservations'),
  rooms: cloneSeed('rooms'),
  employees: cloneSeed('employees'),
};

const adminElements = {};

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAdminAuth()) {
    return;
  }

  bindAdminElements();
  bindAdminEvents();
  seedAdminDates();
  renderAdminAll();

  const logoutButton = document.getElementById('adminLogout');
  logoutButton?.addEventListener('click', () => {
    signOutAdmin();
    window.location.href = 'admin-login.html';
  });
});

function bindAdminElements() {
  [
    'adminStats', 'adminWeekLabel', 'adminTimeline', 'adminFilterRoom', 'adminFilterDate', 'adminFilterStatus', 'adminFilterSearch',
    'adminReservationCount', 'adminReservationsTable', 'adminRoomCount', 'adminRoomForm', 'adminRoomId', 'adminRoomName', 'adminRoomCapacity',
    'adminRoomEquipments', 'adminResetRoom', 'adminRoomsList', 'adminEmployeeCount', 'adminEmployeeForm', 'adminEmployeeId', 'adminEmployeeName',
    'adminEmployeeEmail', 'adminEmployeeDepartment', 'adminResetEmployee', 'adminEmployeesList', 'adminQueue',
  ].forEach((id) => {
    adminElements[id] = document.getElementById(id);
  });
}

function bindAdminEvents() {
  adminElements.adminFilterRoom.addEventListener('change', (event) => {
    adminState.filters.roomId = event.target.value;
    renderAdminAll();
  });
  adminElements.adminFilterDate.addEventListener('change', (event) => {
    adminState.filters.date = event.target.value;
    renderAdminAll();
  });
  adminElements.adminFilterStatus.addEventListener('change', (event) => {
    adminState.filters.status = event.target.value;
    renderAdminAll();
  });
  adminElements.adminFilterSearch.addEventListener('input', (event) => {
    adminState.filters.search = event.target.value.trim().toLowerCase();
    renderAdminAll();
  });

  adminElements.adminRoomForm.addEventListener('submit', handleAdminRoomSubmit);
  adminElements.adminResetRoom.addEventListener('click', () => resetAdminRoomForm());
  adminElements.adminEmployeeForm.addEventListener('submit', handleAdminEmployeeSubmit);
  adminElements.adminResetEmployee.addEventListener('click', () => resetAdminEmployeeForm());
}

function seedAdminDates() {
  adminElements.adminFilterDate.value = toInputDate(new Date());
}

function renderAdminAll() {
  syncAdminFormOptions();
  renderAdminStats();
  renderAdminReservationsTable();
  renderAdminRooms();
  renderAdminEmployees();
  renderAdminQueue();
}

function syncAdminFormOptions() {
  adminElements.adminFilterRoom.innerHTML = `<option value="all">Toutes les salles</option>${adminState.rooms.map((room) => `<option value="${room.id}">${room.nom}</option>`).join('')}`;
}

function renderAdminStats() {
  const pending = adminState.reservations.filter((item) => item.statut === 'en_attente').length;
  const confirmed = adminState.reservations.filter((item) => item.statut === 'confirmee').length;

  adminElements.adminStats.innerHTML = [
    { label: 'Salles', value: adminState.rooms.length },
    { label: 'Confirmées', value: confirmed },
    { label: 'En attente', value: pending },
  ].map((item) => `
    <div class="stat-card"><span>${item.label}</span><strong>${item.value}</strong></div>
  `).join('');

  adminElements.adminWeekLabel.textContent = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full' }).format(new Date());
  adminElements.adminTimeline.innerHTML = adminState.reservations.slice(0, 3).map((reservation) => `
    <div class="timeline-item">
      <span>${reservation.heure_debut} - ${reservation.heure_fin}</span>
      <div>
        <strong>${reservation.titre}</strong>
        <small>${getAdminRoomName(reservation.salle_id)} · ${getAdminEmployeeName(reservation.employe_id)}</small>
      </div>
    </div>
  `).join('');
}

function renderAdminReservationsTable() {
  const filtered = getAdminFilteredReservations();
  adminElements.adminReservationCount.textContent = `${filtered.length} réservation${filtered.length > 1 ? 's' : ''}`;
  adminElements.adminReservationsTable.innerHTML = filtered.map((reservation) => `
    <tr>
      <td>${formatDateLabel(new Date(reservation.date_reservation))}</td>
      <td>${reservation.heure_debut} - ${reservation.heure_fin}</td>
      <td>${getAdminRoomName(reservation.salle_id)}</td>
      <td>${getAdminEmployeeName(reservation.employe_id)}</td>
      <td><strong>${reservation.titre}</strong></td>
      <td><span class="status-pill status-${reservation.statut}">${labelStatus(reservation.statut)}</span></td>
      <td>
        <div class="row-actions">
          <button class="mini-action" type="button" data-action="confirm" data-id="${reservation.id}">Valider</button>
          <button class="mini-action" type="button" data-action="pending" data-id="${reservation.id}">En attente</button>
          <button class="mini-action" type="button" data-action="cancel" data-id="${reservation.id}">Annuler</button>
          <button class="mini-action" type="button" data-action="remove" data-id="${reservation.id}">Supprimer</button>
        </div>
      </td>
    </tr>
  `).join('');

  adminElements.adminReservationsTable.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => handleAdminReservationAction(button.dataset.action, Number(button.dataset.id)));
  });
}

function renderAdminRooms() {
  adminElements.adminRoomCount.textContent = `${adminState.rooms.length} salle${adminState.rooms.length > 1 ? 's' : ''}`;
  adminElements.adminRoomsList.innerHTML = adminState.rooms.map((room) => `
    <article class="room-card">
      <div class="room-card__media" style="background-image:url('${room.image}')"></div>
      <h4>${room.nom}</h4>
      <div class="badge-inline">${room.capacite} places</div>
      <div class="meta-row">${room.equipements}</div>
      <div class="card-actions" style="margin-top:0.8rem;">
        <button class="card-action" type="button" data-action="edit-room" data-id="${room.id}">Modifier</button>
        <button class="card-action" type="button" data-action="delete-room" data-id="${room.id}">Supprimer</button>
      </div>
    </article>
  `).join('');

  adminElements.adminRoomsList.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => handleAdminRoomAction(button.dataset.action, Number(button.dataset.id)));
  });
}

function renderAdminEmployees() {
  adminElements.adminEmployeeCount.textContent = `${adminState.employees.length} employé${adminState.employees.length > 1 ? 's' : ''}`;
  adminElements.adminEmployeesList.innerHTML = adminState.employees.map((employee) => `
    <article class="list-card">
      <h4>${employee.nom}</h4>
      <div class="meta-row">${employee.email}</div>
      <div class="meta-row">${employee.departement ?? 'Sans département'}</div>
      <div class="card-actions" style="margin-top:0.8rem;">
        <button class="card-action" type="button" data-action="edit-employee" data-id="${employee.id}">Modifier</button>
        <button class="card-action" type="button" data-action="delete-employee" data-id="${employee.id}">Supprimer</button>
      </div>
    </article>
  `).join('');

  adminElements.adminEmployeesList.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => handleAdminEmployeeAction(button.dataset.action, Number(button.dataset.id)));
  });
}

function renderAdminQueue() {
  const queue = adminState.reservations.filter((reservation) => reservation.statut !== 'annulee');
  adminElements.adminQueue.innerHTML = queue.map((reservation) => `
    <article class="admin-item">
      <h4>${reservation.titre}</h4>
      <div class="meta-row">${getAdminRoomName(reservation.salle_id)} · ${formatDateLabel(new Date(reservation.date_reservation))}</div>
      <div class="meta-row">${reservation.heure_debut} - ${reservation.heure_fin} · ${getAdminEmployeeName(reservation.employe_id)}</div>
      <div class="meta-row admin-status">${labelStatus(reservation.statut)}</div>
      <div class="card-actions" style="margin-top:0.8rem;">
        <button class="card-action" type="button" data-action="confirm" data-id="${reservation.id}">Valider</button>
        <button class="card-action" type="button" data-action="pending" data-id="${reservation.id}">Remettre en attente</button>
        <button class="card-action" type="button" data-action="cancel" data-id="${reservation.id}">Annuler</button>
      </div>
    </article>
  `).join('');

  adminElements.adminQueue.querySelectorAll('button').forEach((button) => {
    button.addEventListener('click', () => handleAdminReservationAction(button.dataset.action, Number(button.dataset.id)));
  });
}

function getAdminFilteredReservations() {
  return adminState.reservations.filter((reservation) => {
    const matchesRoom = adminState.filters.roomId === 'all' || String(reservation.salle_id) === String(adminState.filters.roomId);
    const matchesDate = !adminState.filters.date || reservation.date_reservation === adminState.filters.date;
    const matchesStatus = adminState.filters.status === 'all' || reservation.statut === adminState.filters.status;
    const searchBlob = `${reservation.titre} ${getAdminRoomName(reservation.salle_id)} ${getAdminEmployeeName(reservation.employe_id)}`.toLowerCase();
    const matchesSearch = !adminState.filters.search || searchBlob.includes(adminState.filters.search);
    return matchesRoom && matchesDate && matchesStatus && matchesSearch;
  });
}

function handleAdminReservationAction(action, id) {
  const reservation = adminState.reservations.find((item) => item.id === id);
  if (!reservation) return;

  if (action === 'confirm') reservation.statut = 'confirmee';
  if (action === 'pending') reservation.statut = 'en_attente';
  if (action === 'cancel') reservation.statut = 'annulee';
  if (action === 'remove') adminState.reservations = adminState.reservations.filter((item) => item.id !== id);
  renderAdminAll();
}

function handleAdminRoomSubmit(event) {
  event.preventDefault();
  const payload = {
    id: adminElements.adminRoomId.value ? Number(adminElements.adminRoomId.value) : null,
    nom: adminElements.adminRoomName.value.trim(),
    capacite: Number(adminElements.adminRoomCapacity.value),
    equipements: adminElements.adminRoomEquipments.value.trim(),
    image: selectRoomImage(),
  };

  if (payload.id) {
    adminState.rooms = adminState.rooms.map((room) => (room.id === payload.id ? { ...room, ...payload } : room));
  } else {
    adminState.rooms.push({ ...payload, id: nextAdminId(adminState.rooms) });
  }
  resetAdminRoomForm();
  renderAdminAll();
}

function handleAdminEmployeeSubmit(event) {
  event.preventDefault();
  const payload = {
    id: adminElements.adminEmployeeId.value ? Number(adminElements.adminEmployeeId.value) : null,
    nom: adminElements.adminEmployeeName.value.trim(),
    email: adminElements.adminEmployeeEmail.value.trim(),
    departement: adminElements.adminEmployeeDepartment.value.trim(),
  };

  if (payload.id) {
    adminState.employees = adminState.employees.map((employee) => (employee.id === payload.id ? { ...employee, ...payload } : employee));
  } else {
    adminState.employees.push({ ...payload, id: nextAdminId(adminState.employees) });
  }
  resetAdminEmployeeForm();
  renderAdminAll();
}

function handleAdminRoomAction(action, id) {
  const room = adminState.rooms.find((item) => item.id === id);
  if (!room) return;
  if (action === 'edit-room') {
    adminElements.adminRoomId.value = room.id;
    adminElements.adminRoomName.value = room.nom;
    adminElements.adminRoomCapacity.value = room.capacite;
    adminElements.adminRoomEquipments.value = room.equipements;
    return;
  }
  if (action === 'delete-room') {
    adminState.rooms = adminState.rooms.filter((item) => item.id !== id);
    adminState.reservations = adminState.reservations.filter((reservation) => reservation.salle_id !== id);
    renderAdminAll();
  }
}

function handleAdminEmployeeAction(action, id) {
  const employee = adminState.employees.find((item) => item.id === id);
  if (!employee) return;
  if (action === 'edit-employee') {
    adminElements.adminEmployeeId.value = employee.id;
    adminElements.adminEmployeeName.value = employee.nom;
    adminElements.adminEmployeeEmail.value = employee.email;
    adminElements.adminEmployeeDepartment.value = employee.departement;
    return;
  }
  if (action === 'delete-employee') {
    adminState.employees = adminState.employees.filter((item) => item.id !== id);
    adminState.reservations = adminState.reservations.filter((reservation) => reservation.employe_id !== id);
    renderAdminAll();
  }
}

function resetAdminRoomForm() {
  adminElements.adminRoomForm.reset();
  adminElements.adminRoomId.value = '';
}

function resetAdminEmployeeForm() {
  adminElements.adminEmployeeForm.reset();
  adminElements.adminEmployeeId.value = '';
}

function getAdminRoomName(id) {
  return adminState.rooms.find((room) => room.id === id)?.nom ?? 'Salle inconnue';
}

function getAdminEmployeeName(id) {
  return adminState.employees.find((employee) => employee.id === id)?.nom ?? 'Employé inconnu';
}

function labelStatus(status) {
  const labels = { en_attente: 'En attente', confirmee: 'Confirmée', annulee: 'Annulée' };
  return labels[status] ?? status;
}

function selectRoomImage() {
  const map = { 1: 'salle 1.png', 2: 'salle 2.png', 3: 'salle 3.png', 4: 'salle 2.png' };
  return map[adminState.rooms.length + 1] ?? 'salle 1.png';
}

function nextAdminId(collection) {
  return Math.max(0, ...collection.map((item) => item.id)) + 1;
}

function cloneSeed(key) {
  return (window.RoomBookSeed?.[key] ?? []).map((item) => ({ ...item }));
}

function toInputDate(date) {
  const value = new Date(date);
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDateLabel(date) {
  return new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}