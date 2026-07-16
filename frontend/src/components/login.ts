import { AuthUtils } from '../services/auth-utils.js';
import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';
import type { AuthResponse, UserInfo } from '../types/index.js';

export class Login {
    private emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    private form = document.getElementById('loginForm') as HTMLFormElement;
    private emailInput = document.getElementById('email') as HTMLInputElement;
    private passwordInput = document.getElementById('password') as HTMLInputElement;
    private rememberInput = document.getElementById('remember') as HTMLInputElement;
    private commonError = document.getElementById('commonError') as HTMLElement;

    constructor() {
        this.form.addEventListener('submit', this.handleSubmit.bind(this));
    }

    setFieldError(input: HTMLElement, message: string): void {
        input.classList.add('is-invalid');
        const feedback = input.parentElement?.querySelector('.invalid-feedback') as HTMLElement | null;
        if (feedback) {
            feedback.innerText = message;
        }
    }

    clearErrors(): void {
        [this.emailInput, this.passwordInput].forEach((input) => input.classList.remove('is-invalid'));
        this.commonError.classList.add('d-none');
        this.commonError.innerText = '';
    }

    validate(): boolean {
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

    async handleSubmit(event: Event): Promise<void> {
        event.preventDefault();
        this.clearErrors();

        if (!this.validate()) {
            return;
        }

        const result = await HttpUtils.request<AuthResponse>('/login', 'POST', false, {
            email: this.emailInput.value,
            password: this.passwordInput.value,
            rememberMe: this.rememberInput.checked,
        });

        const response = result.response;

        if (!result.error && response && response.tokens) {
            AuthUtils.setTokens(response.tokens.accessToken, response.tokens.refreshToken);
            AuthUtils.setUserInfo(response.user as UserInfo);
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
