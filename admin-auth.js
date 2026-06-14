const ADMIN_SESSION_KEY = 'roombook_admin_session';
const ADMIN_SESSION_EXPIRES_KEY = 'roombook_admin_session_expires';
const ADMIN_CREDENTIALS = {
	email: 'admin@roombook.ma',
	password: 'Admin@2026',
};
const ADMIN_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

function isAdminAuthenticated() {
	const sessionValue = localStorage.getItem(ADMIN_SESSION_KEY);
	const expiresAt = Number(localStorage.getItem(ADMIN_SESSION_EXPIRES_KEY) || '0');

	if (sessionValue !== 'true' || !expiresAt || Number.isNaN(expiresAt) || Date.now() > expiresAt) {
		signOutAdmin();
		return false;
	}

	return true;
}

function requireAdminAuth(redirectTarget = 'admin-login.html') {
	if (!isAdminAuthenticated()) {
		window.location.href = redirectTarget;
		return false;
	}

	return true;
}

function signInAdmin(email, password, rememberMe = true) {
	const normalizedEmail = String(email).trim().toLowerCase();
	const normalizedPassword = String(password);

	if (normalizedEmail === ADMIN_CREDENTIALS.email && normalizedPassword === ADMIN_CREDENTIALS.password) {
		localStorage.setItem(ADMIN_SESSION_KEY, 'true');
		localStorage.setItem(ADMIN_SESSION_EXPIRES_KEY, String(Date.now() + ADMIN_SESSION_TTL_MS));

		if (!rememberMe) {
			sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
		}
		return true;
	}

	return false;
}

function signOutAdmin() {
	localStorage.removeItem(ADMIN_SESSION_KEY);
	localStorage.removeItem(ADMIN_SESSION_EXPIRES_KEY);
	sessionStorage.removeItem(ADMIN_SESSION_KEY);
}