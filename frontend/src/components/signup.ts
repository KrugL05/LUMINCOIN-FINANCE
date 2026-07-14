import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';
import type { AuthResponse } from '../types/index.js';

export class Signup {
    private emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    private nameInput = document.getElementById('name') as HTMLInputElement;
    private lastNameInput = document.getElementById('lastName') as HTMLInputElement;
    private emailInput = document.getElementById('email') as HTMLInputElement;
    private passwordInput = document.getElementById('password') as HTMLInputElement;
    private passwordRepeatInput = document.getElementById('passwordRepeat') as HTMLInputElement;
    private commonError = document.getElementById('commonError') as HTMLElement;
    private form = document.getElementById('signupForm') as HTMLFormElement;

    private inputs: HTMLInputElement[] = [
        this.nameInput,
        this.lastNameInput,
        this.emailInput,
        this.passwordInput,
        this.passwordRepeatInput,
    ];

    private fieldByKey: Record<string, HTMLInputElement> = {
        name: this.nameInput,
        lastName: this.lastNameInput,
        email: this.emailInput,
        password: this.passwordInput,
        passwordRepeat: this.passwordRepeatInput,
    };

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
        this.inputs.forEach((input) => input.classList.remove('is-invalid'));
        this.commonError.classList.add('d-none');
        this.commonError.innerText = '';
    }

    validate(): boolean {
        let valid = true;

        if (!this.nameInput.value || this.nameInput.value.length < 3) {
            this.setFieldError(this.nameInput, 'Имя должно быть не короче 3 символов');
            valid = false;
        }

        if (!this.lastNameInput.value || this.lastNameInput.value.length < 3) {
            this.setFieldError(this.lastNameInput, 'Фамилия должна быть не короче 3 символов');
            valid = false;
        }

        if (!this.emailInput.value || this.emailInput.value.length < 6 || !this.emailRegex.test(this.emailInput.value)) {
            this.setFieldError(this.emailInput, 'Введите корректный email');
            valid = false;
        }

        if (!this.passwordInput.value || this.passwordInput.value.length < 6) {
            this.setFieldError(this.passwordInput, 'Пароль должен быть не короче 6 символов');
            valid = false;
        }

        if (this.passwordRepeatInput.value !== this.passwordInput.value) {
            this.setFieldError(this.passwordRepeatInput, 'Пароли не совпадают');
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

        const result = await HttpUtils.request<AuthResponse>('/signup', 'POST', false, {
            name: this.nameInput.value,
            lastName: this.lastNameInput.value,
            email: this.emailInput.value,
            password: this.passwordInput.value,
            passwordRepeat: this.passwordRepeatInput.value,
        });

        const response = result.response;

        if (!result.error && response && response.user) {
            openNewRoute('/login');
            return;
        }

        if (response && Array.isArray(response.validation)) {
            response.validation.forEach((item) => {
                if (this.fieldByKey[item.key]) {
                    this.setFieldError(this.fieldByKey[item.key], item.message);
                }
            });
            return;
        }

        if (response && response.message) {
            if (response.message.toLowerCase().includes('email')) {
                this.emailInput.classList.add('is-invalid');
            }
            this.commonError.innerText = response.message;
            this.commonError.classList.remove('d-none');
        }
    }
}
