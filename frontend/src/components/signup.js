import { AuthUtils } from '../services/auth-utils.js';
import { HttpUtils } from '../services/http-utils.js';
import { openNewRoute } from '../utils/open-route.js';

export class Signup {
    constructor() {
        this.emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        this.nameInput = document.getElementById('name');
        this.lastNameInput = document.getElementById('lastName');
        this.emailInput = document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.passwordRepeatInput = document.getElementById('passwordRepeat');
        this.commonError = document.getElementById('commonError');
        this.form = document.getElementById('signupForm');

        this.inputs = [
            this.nameInput,
            this.lastNameInput,
            this.emailInput,
            this.passwordInput,
            this.passwordRepeatInput,
        ];

        this.fieldByKey = {
            name: this.nameInput,
            lastName: this.lastNameInput,
            email: this.emailInput,
            password: this.passwordInput,
            passwordRepeat: this.passwordRepeatInput,
        };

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
        this.inputs.forEach((input) => input.classList.remove('is-invalid'));
        this.commonError.classList.add('d-none');
        this.commonError.innerText = '';
    }

    validate() {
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

    async handleSubmit(event) {
        event.preventDefault();
        this.clearErrors();

        if (!this.validate()) {
            return;
        }

        const result = await HttpUtils.request('/signup', 'POST', false, {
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
