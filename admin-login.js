document.addEventListener('DOMContentLoaded', () => {
	if (isAdminAuthenticated()) {
		window.location.href = 'admin.html';
		return;
	}

	const form = document.getElementById('adminLoginForm');
	const emailInput = document.getElementById('adminEmail');
	const passwordInput = document.getElementById('adminPassword');
	const rememberMeInput = document.getElementById('adminRememberMe');
	const notice = document.getElementById('adminLoginNotice');

	form.addEventListener('submit', (event) => {
		event.preventDefault();

		const success = signInAdmin(emailInput.value, passwordInput.value, rememberMeInput.checked);
		if (!success) {
			notice.textContent = 'Identifiants invalides.';
			notice.style.background = 'rgba(179, 87, 87, 0.1)';
			notice.style.color = 'var(--bad)';
			return;
		}

		window.location.href = 'admin.html';
	});
});