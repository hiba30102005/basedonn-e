const state = {
	currentWeekStart: startOfWeek(new Date()),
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

const elements = {};

document.addEventListener('DOMContentLoaded', () => {
	bindElements();
	bindEvents();
	syncFormOptions();
	seedDates();
	renderAll();
});

function bindElements() {
	const ids = [
		'statsStrip', 'selectedWeekLabel', 'timelinePreview', 'filterRoom', 'filterDate', 'filterStatus', 'filterSearch', 'reservationForm',
		'reservationId', 'reservationTitle', 'reservationRoom', 'reservationEmployee', 'reservationDate', 'reservationStart', 'reservationEnd',
		'reservationNotes', 'reservationNotice', 'submitReservation', 'resetReservation', 'plannerRoomLabel', 'plannerHint', 'plannerGrid',
		'prevWeek', 'todayWeek', 'nextWeek', 'reservationsTable', 'filteredCountChip', 'formModeChip',
	];

	ids.forEach((id) => {
		elements[id] = document.getElementById(id);
	});
}

function bindEvents() {
	elements.filterRoom.addEventListener('change', (event) => {
		state.filters.roomId = event.target.value;
		renderAll();
	});
	elements.filterDate.addEventListener('change', (event) => {
		state.filters.date = event.target.value;
		renderAll();
	});
	elements.filterStatus.addEventListener('change', (event) => {
		state.filters.status = event.target.value;
		renderAll();
	});
	elements.filterSearch.addEventListener('input', (event) => {
		state.filters.search = event.target.value.trim().toLowerCase();
		renderAll();
	});

	elements.reservationForm.addEventListener('submit', handleReservationSubmit);
	elements.resetReservation.addEventListener('click', resetReservationForm);
	elements.prevWeek.addEventListener('click', () => {
		state.currentWeekStart = addDays(state.currentWeekStart, -7);
		renderPlanner();
	});
	elements.todayWeek.addEventListener('click', () => {
		state.currentWeekStart = startOfWeek(new Date());
		renderPlanner();
	});
	elements.nextWeek.addEventListener('click', () => {
		state.currentWeekStart = addDays(state.currentWeekStart, 7);
		renderPlanner();
	});
}

function syncFormOptions() {
	const roomOptions = state.rooms.map((room) => `<option value="${room.id}">${room.nom} • ${room.capacite} places</option>`).join('');
	const employeeOptions = state.employees.map((employee) => `<option value="${employee.id}">${employee.nom}</option>`).join('');
	const imageOptions = state.rooms.map((room) => `<option value="${room.image}">${room.image}</option>`).join('');

	elements.filterRoom.innerHTML = `<option value="all">Toutes les salles</option>${roomOptions}`;
	elements.reservationRoom.innerHTML = roomOptions;
	elements.reservationEmployee.innerHTML = employeeOptions;
	elements.roomImage.innerHTML = imageOptions;
}

function seedDates() {
	const today = toInputDate(new Date());
	elements.filterDate.value = state.filters.date || today;
	elements.reservationDate.value = today;
}

function renderAll() {
	syncFormOptions();
	renderStats();
	renderPlanner();
	if (elements.reservationsTable && elements.filteredCountChip) {
		renderReservationsTable();
	}
}

function renderStats() {
	const confirmed = state.reservations.filter((item) => item.statut === 'confirmee').length;
	const pending = state.reservations.filter((item) => item.statut === 'en_attente').length;
	const rooms = state.rooms.length;

	elements.statsStrip.innerHTML = [
		{ label: 'Salles', value: rooms },
		{ label: 'Confirmées', value: confirmed },
		{ label: 'En attente', value: pending },
	].map((item) => `
		<div class="stat-card">
			<span>${item.label}</span>
			<strong>${item.value}</strong>
		</div>
	`).join('');

	const weekDays = getWeekDays(state.currentWeekStart).map((date) => formatDateLabel(date)).join(' • ');
	elements.selectedWeekLabel.textContent = weekDays;
	elements.timelinePreview.innerHTML = state.reservations.slice(0, 3).map((reservation) => `
		<div class="timeline-item">
			<span>${reservation.heure_debut} - ${reservation.heure_fin}</span>
			<div>
				<strong>${reservation.titre}</strong>
				<small>${getRoomName(reservation.salle_id)} · ${getEmployeeName(reservation.employe_id)}</small>
			</div>
		</div>
	`).join('');
}

function renderPlanner() {
	const weekDays = getWeekDays(state.currentWeekStart);
	const timeSlots = buildTimeSlots();
	const selectedRoomId = elements.filterRoom.value === 'all' ? String(state.rooms[0]?.id ?? '') : elements.filterRoom.value;
	const selectedRoom = state.rooms.find((room) => String(room.id) === String(selectedRoomId)) || state.rooms[0];

	elements.plannerRoomLabel.textContent = selectedRoom ? `${selectedRoom.nom} · ${selectedRoom.capacite} places` : 'Aucune salle';
	elements.plannerHint.textContent = 'Cliquez sur un créneau libre pour pré-remplir le formulaire.';

	let html = '<div class="planner-cell header time-label">Heures</div>';
	weekDays.forEach((day) => {
		html += `<div class="planner-cell header">${formatWeekday(day)}<br><small>${toInputDate(day)}</small></div>`;
	});

	timeSlots.forEach((slot) => {
		html += `<div class="planner-cell time-label">${slot.label}</div>`;
		weekDays.forEach((day) => {
			const dateValue = toInputDate(day);
			const reservation = findReservationForCell(dateValue, slot.start, selectedRoom?.id);
			if (reservation) {
				html += `
					<div class="planner-cell">
						<div class="slot-busy">Indispo</div>
						<div><strong>${reservation.titre}</strong></div>
						<small>${getEmployeeName(reservation.employe_id)}</small>
					</div>
				`;
				return;
			}

			html += `
				<button class="planner-cell slot-button slot-free" type="button" data-date="${dateValue}" data-start="${slot.start}" data-end="${slot.end}" data-room="${selectedRoom?.id ?? ''}">
					Libre
					<br /><small>${slot.start} - ${slot.end}</small>
				</button>
			`;
		});
	});

	elements.plannerGrid.innerHTML = html;
	elements.plannerGrid.querySelectorAll('.slot-button').forEach((button) => {
		button.addEventListener('click', () => {
			const { date, start, end, room } = button.dataset;
			fillReservationForm({ date, start, end, roomId: room });
			elements.reservationNotice.textContent = 'Créneau libre pré-rempli dans le formulaire de réservation.';
			document.querySelector('#reservation').scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	});

	elements.timelinePreview.innerHTML = state.reservations.slice(0, 3).map((reservation) => `
		<div class="timeline-item">
			<span>${reservation.heure_debut} - ${reservation.heure_fin}</span>
			<div>
				<strong>${reservation.titre}</strong>
				<small>${getRoomName(reservation.salle_id)} · ${getEmployeeName(reservation.employe_id)}</small>
			</div>
		</div>
	`).join('');
}

function renderReservationsTable() {
	if (!elements.reservationsTable || !elements.filteredCountChip) {
		return;
	}

	const filtered = getFilteredReservations();
	elements.filteredCountChip.textContent = `${filtered.length} réservation${filtered.length > 1 ? 's' : ''}`;
	elements.reservationsTable.innerHTML = filtered.map((reservation) => `
		<tr>
			<td>${formatDateLabel(new Date(reservation.date_reservation))}</td>
			<td>${reservation.heure_debut} - ${reservation.heure_fin}</td>
			<td>${getRoomName(reservation.salle_id)}</td>
			<td>${getEmployeeName(reservation.employe_id)}</td>
			<td>
				<strong>${reservation.titre}</strong><br />
				<small>${reservation.notes ?? ''}</small>
			</td>
			<td><span class="status-pill status-${reservation.statut}">${labelStatus(reservation.statut)}</span></td>
		</tr>
	`).join('');
}

function getFilteredReservations() {
	return state.reservations.filter((reservation) => {
		const matchesRoom = state.filters.roomId === 'all' || String(reservation.salle_id) === String(state.filters.roomId);
		const matchesDate = !state.filters.date || reservation.date_reservation === state.filters.date;
		const matchesStatus = state.filters.status === 'all' || reservation.statut === state.filters.status;
		const searchBlob = `${reservation.titre} ${getRoomName(reservation.salle_id)} ${getEmployeeName(reservation.employe_id)} ${reservation.notes ?? ''}`.toLowerCase();
		const matchesSearch = !state.filters.search || searchBlob.includes(state.filters.search);
		return matchesRoom && matchesDate && matchesStatus && matchesSearch;
	});
}

function handleReservationSubmit(event) {
	event.preventDefault();

	const existingReservation = elements.reservationId.value
		? state.reservations.find((reservation) => reservation.id === Number(elements.reservationId.value))
		: null;

	const payload = {
		id: existingReservation?.id ?? null,
		salle_id: Number(elements.reservationRoom.value),
		employe_id: Number(elements.reservationEmployee.value),
		date_reservation: elements.reservationDate.value,
		heure_debut: elements.reservationStart.value,
		heure_fin: elements.reservationEnd.value,
		titre: elements.reservationTitle.value.trim(),
		notes: elements.reservationNotes.value.trim(),
	};

	const validation = validateReservation(payload);
	if (!validation.ok) {
		elements.reservationNotice.textContent = validation.message;
		elements.reservationNotice.style.background = 'rgba(179, 63, 63, 0.1)';
		elements.reservationNotice.style.color = 'var(--bad)';
		return;
	}

	const record = {
		...payload,
		heure_debut: normalizeTime(payload.heure_debut),
		heure_fin: normalizeTime(payload.heure_fin),
		statut: existingReservation?.statut ?? 'en_attente',
	};

	if (payload.id) {
		state.reservations = state.reservations.map((reservation) => (reservation.id === payload.id ? { ...reservation, ...record, id: payload.id } : reservation));
		elements.reservationNotice.textContent = 'Réservation mise à jour avec succès.';
	} else {
		state.reservations.push({ ...record, id: nextId(state.reservations) });
		elements.reservationNotice.textContent = record.statut === 'confirmee' ? 'Réservation confirmée.' : 'Réservation ajoutée en attente de validation.';
	}

	elements.reservationNotice.style.background = 'rgba(31, 77, 73, 0.08)';
	elements.reservationNotice.style.color = 'var(--accent-2)';
	resetReservationForm();
	renderAll();
}

function validateReservation(payload) {
	if (!payload.titre || !payload.date_reservation || !payload.heure_debut || !payload.heure_fin) {
		return { ok: false, message: 'Tous les champs de réservation sont obligatoires.' };
	}

	if (payload.heure_debut >= payload.heure_fin) {
		return { ok: false, message: 'L’heure de fin doit être après l’heure de début.' };
	}

	const conflict = state.reservations.find((reservation) => {
		if (payload.id && reservation.id === payload.id) {
			return false;
		}

		if (reservation.salle_id !== payload.salle_id || reservation.date_reservation !== payload.date_reservation || reservation.statut === 'annulee') {
			return false;
		}

		return timeOverlaps(payload.heure_debut, payload.heure_fin, reservation.heure_debut, reservation.heure_fin);
	});

	if (conflict) {
		return {
			ok: false,
			message: `Créneau indisponible: ${getRoomName(conflict.salle_id)} est déjà réservé de ${conflict.heure_debut} à ${conflict.heure_fin}.`,
		};
	}

	return { ok: true };
}

function fillReservationForm({ id = '', title = '', roomId = '', employeeId = '', date = '', start = '', end = '', notes = '' }) {
	elements.reservationId.value = id;
	elements.reservationTitle.value = title;
	elements.reservationRoom.value = String(roomId || state.rooms[0]?.id || '');
	elements.reservationEmployee.value = String(employeeId || state.employees[0]?.id || '');
	elements.reservationDate.value = date;
	elements.reservationStart.value = start;
	elements.reservationEnd.value = end;
	elements.reservationNotes.value = notes;
	elements.formModeChip.textContent = id ? 'Modification' : 'Nouvelle demande';
}

function resetReservationForm() {
	elements.reservationForm.reset();
	elements.reservationId.value = '';
	elements.reservationDate.value = toInputDate(new Date());
	elements.reservationStart.value = '09:00';
	elements.reservationEnd.value = '10:00';
	elements.reservationRoom.value = String(state.rooms[0]?.id || '');
	elements.reservationEmployee.value = String(state.employees[0]?.id || '');
	elements.formModeChip.textContent = 'Nouvelle demande';
}

function findReservationForCell(dateValue, start, roomId) {
	return state.reservations.find((reservation) => (
		String(reservation.salle_id) === String(roomId)
		&& reservation.date_reservation === dateValue
		&& reservation.statut !== 'annulee'
		&& timeOverlaps(start, addMinutes(start, 60), reservation.heure_debut, reservation.heure_fin)
	));
}

function buildTimeSlots() {
	return [
		{ label: '08:00', start: '08:00', end: '09:00' },
		{ label: '09:00', start: '09:00', end: '10:00' },
		{ label: '10:00', start: '10:00', end: '11:00' },
		{ label: '11:00', start: '11:00', end: '12:00' },
		{ label: '12:00', start: '12:00', end: '13:00' },
		{ label: '13:00', start: '13:00', end: '14:00' },
		{ label: '14:00', start: '14:00', end: '15:00' },
		{ label: '15:00', start: '15:00', end: '16:00' },
		{ label: '16:00', start: '16:00', end: '17:00' },
		{ label: '17:00', start: '17:00', end: '18:00' },
	];
}

function getRoomName(id) {
	return state.rooms.find((room) => room.id === id)?.nom ?? 'Salle inconnue';
}

function getEmployeeName(id) {
	return state.employees.find((employee) => employee.id === id)?.nom ?? 'Employé inconnu';
}

function labelStatus(status) {
	const map = {
		en_attente: 'En attente',
		confirmee: 'Confirmée',
		annulee: 'Annulée',
	};
	return map[status] ?? status;
}

function timeOverlaps(startA, endA, startB, endB) {
	return startA < endB && endA > startB;
}

function normalizeTime(value) {
	return value.length === 5 ? value : value.slice(0, 5);
}

function addDays(date, amount) {
	const next = new Date(date);
	next.setDate(next.getDate() + amount);
	return next;
}

function addMinutes(time, amount) {
	const [hours, minutes] = time.split(':').map(Number);
	const totalMinutes = hours * 60 + minutes + amount;
	const nextHours = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
	const nextMinutes = String(totalMinutes % 60).padStart(2, '0');
	return `${nextHours}:${nextMinutes}`;
}

function startOfWeek(date) {
	const result = new Date(date);
	const day = result.getDay();
	const delta = day === 0 ? -6 : 1 - day;
	result.setDate(result.getDate() + delta);
	result.setHours(0, 0, 0, 0);
	return result;
}

function getWeekDays(startDate) {
	return Array.from({ length: 7 }, (_, index) => addDays(startDate, index));
}

function formatDateLabel(date) {
	return new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function formatWeekday(date) {
	return new Intl.DateTimeFormat('fr-FR', { weekday: 'long' }).format(date);
}

function toInputDate(date) {
	const value = new Date(date);
	const year = value.getFullYear();
	const month = String(value.getMonth() + 1).padStart(2, '0');
	const day = String(value.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

function cloneSeed(key) {
	return (window.RoomBookSeed?.[key] ?? []).map((item) => ({ ...item }));
}
