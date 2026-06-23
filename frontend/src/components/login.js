import { AuthUtils } from '../services/auth-utils.js';
import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';

export class Login {
    constructor() {
        this.emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        this.form = document.getElementById('loginForm');
        this.emailInput = document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.rememberInput = document.getElementById('remember');
        this.commonError = document.getElementById('commonError');

        this.form.addEventListener('submit', this.handleSubmit.bind(this));
    }

    setFieldError(input, message) {
        input.classList.add('is-invalid');
        const feedback = input.parentElement.querySelector('.invalid-feedback');
        if (feedback) {
            feedback.innerText = message;
        }
    }

    clearErrors() {
        [this.emailInput, this.passwordInput].forEach((input) => input.classList.remove('is-invalid'));
        this.commonError.classList.add('d-none');
        this.commonError.innerText = '';
    }

    validate() {
        let valid = true;

        if (!this.emailInput.value || this.emailInput.value.length < 6 || !this.emailRegex.test(this.emailInput.value)) {
            this.setFieldError(this.emailInput, 'Введите корректный email');
            valid = false;
        }

        if (!this.passwordInput.value || this.passwordInput.value.length < 6) {
            this.setFieldError(this.passwordInput, 'Пароль должен быть не короче 6 символов');
            valid = false;
        }

        return valid;
    }

    async handleSubmit(event) {
        event.preventDefault();
        this.clearErrors();

        if (!this.validate()) {
            return;
        }

        const result = await HttpUtils.request('/login', 'POST', false, {
            email: this.emailInput.value,
            password: this.passwordInput.value,
            rememberMe: this.rememberInput.checked,
        });

        const response = result.response;

        if (!result.error && response && response.tokens) {
            AuthUtils.setTokens(response.tokens.accessToken, response.tokens.refreshToken);
            AuthUtils.setUserInfo(response.user);
            openNewRoute('/');
            return;
        }

        if (response && Array.isArray(response.validation)) {
            response.validation.forEach((item) => {
                if (item.key === 'email') {
                    this.setFieldError(this.emailInput, item.message);
                } else if (item.key === 'password') {
                    this.setFieldError(this.passwordInput, item.message);
                }
            });
            return;
        }

        this.emailInput.classList.add('is-invalid');
        this.passwordInput.classList.add('is-invalid');
        this.commonError.innerText = (response && response.message) || 'Неверный email или пароль';
        this.commonError.classList.remove('d-none');
    }
}
