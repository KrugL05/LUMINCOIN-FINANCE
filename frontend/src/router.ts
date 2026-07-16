import { AuthUtils } from './services/auth-utils.js';
import { HttpUtils } from './services/http-utils.js';
import { openNewRoute } from './utils/open-route.js';
import { refreshBalance } from './utils/balance.js';
import * as bootstrap from 'bootstrap';
import { Login } from './components/login.js';
import { Signup } from './components/signup.js';
import { Main } from './components/main.js';
import { CategoriesList } from './components/categories-list.js';
import { CategoryEdit } from './components/category-edit.js';
import { OperationsList } from './components/operations-list.js';
import { OperationEdit } from './components/operation-edit.js';
import type { Route, Balance } from './types/index.js';

export class Router {
    private contentElement: HTMLElement | null;
    private layoutHtml: string | null;
    private routes: Route[];

    constructor() {
        this.contentElement = document.getElementById('content');
        this.layoutHtml = null;

        this.routes = [
            { route: '/login', title: 'Вход', template: '/templates/pages/login.html', useLayout: false, load: () => new Login() },
            { route: '/signup', title: 'Регистрация', template: '/templates/pages/signup.html', useLayout: false, load: () => new Signup() },
            { route: '/', title: 'Главная', template: '/templates/pages/main.html', useLayout: true, active: 'main', load: () => new Main() },
            { route: '/operations', title: 'Доходы и расходы', template: '/templates/pages/operations.html', useLayout: true, active: 'operations', load: () => new OperationsList() },
            { route: '/operations/create', title: 'Создание дохода/расхода', template: '/templates/pages/operation-create.html', useLayout: true, active: 'operations', load: () => new OperationEdit('create') },
            { route: '/operations/edit', title: 'Редактирование дохода/расхода', template: '/templates/pages/operation-edit.html', useLayout: true, active: 'operations', load: () => new OperationEdit('edit') },
            { route: '/income', title: 'Доходы', template: '/templates/pages/income.html', useLayout: true, active: 'income', expand: true, load: () => new CategoriesList('income') },
            { route: '/income/create', title: 'Создание категории доходов', template: '/templates/pages/income-create.html', useLayout: true, active: 'income', expand: true, load: () => new CategoryEdit('income', 'create') },
            { route: '/income/edit', title: 'Редактирование категории доходов', template: '/templates/pages/income-edit.html', useLayout: true, active: 'income', expand: true, load: () => new CategoryEdit('income', 'edit') },
            { route: '/expenses', title: 'Расходы', template: '/templates/pages/expenses.html', useLayout: true, active: 'expenses', expand: true, load: () => new CategoriesList('expense') },
            { route: '/expenses/create', title: 'Создание категории расходов', template: '/templates/pages/expenses-create.html', useLayout: true, active: 'expenses', expand: true, load: () => new CategoryEdit('expense', 'create') },
            { route: '/expenses/edit', title: 'Редактирование категории расходов', template: '/templates/pages/expenses-edit.html', useLayout: true, active: 'expenses', expand: true, load: () => new CategoryEdit('expense', 'edit') },
        ];
    }

    init(): void {
        window.addEventListener('popstate', this.activateRoute.bind(this));
        document.addEventListener('click', this.handleClick.bind(this));
        this.activateRoute();
    }

    handleClick(event: MouseEvent): void {
        const link = (event.target as HTMLElement | null)?.closest('a');
        if (!link) {
            return;
        }

        const href = link.getAttribute('href');
        if (!href || !href.startsWith('/') || link.hasAttribute('data-bs-toggle')) {
            return;
        }

        event.preventDefault();
        openNewRoute(href);
    }

    async activateRoute(): Promise<void> {
        const path = window.location.pathname;
        const route = this.routes.find((r) => r.route === path);
        const token = AuthUtils.getAccessToken();

        if (!route) {
            openNewRoute(token ? '/' : '/login');
            return;
        }

        const isAuthRoute = route.route === '/login' || route.route === '/signup';
        if (!isAuthRoute && !token) {
            openNewRoute('/login');
            return;
        }
        if (isAuthRoute && token) {
            openNewRoute('/');
            return;
        }

        document.title = 'Lumincoin Finance | ' + route.title;
        this.clearOverlays();

        const pageHtml = await fetch(route.template).then((response) => response.text());

        if (route.useLayout) {
            if (!this.layoutHtml) {
                this.layoutHtml = await fetch('/templates/layout.html').then((response) => response.text());
            }
            if (this.contentElement) {
                this.contentElement.innerHTML = this.layoutHtml ?? '';
            }
            const contentLayout = document.getElementById('content-layout');
            if (contentLayout) {
                contentLayout.innerHTML = pageHtml;
            }
            this.initLayout(route);
        } else if (this.contentElement) {
            this.contentElement.innerHTML = pageHtml;
        }

        if (route.load) {
            route.load();
        }
    }

    clearOverlays(): void {
        document.querySelectorAll('.offcanvas-backdrop, .modal-backdrop').forEach((el) => el.remove());
        document.body.classList.remove('modal-open');
        document.body.style.removeProperty('overflow');
        document.body.style.removeProperty('padding-right');
    }

    initLayout(route: Route): void {
        document.querySelectorAll('.sidebar-nav .nav-link').forEach((link) => link.classList.remove('active'));

        const selectors: Record<string, string> = {
            main: 'a[href="/"]',
            operations: 'a[href="/operations"]',
            income: 'a[href="/income"]',
            expenses: 'a[href="/expenses"]',
        };
        if (route.active && selectors[route.active]) {
            const activeLink = document.querySelector('.sidebar-nav ' + selectors[route.active]);
            if (activeLink) {
                activeLink.classList.add('active');
            }
        }

        if (route.expand) {
            const menu = document.getElementById('categoriesMenu');
            const toggle = document.querySelector('.categories-toggle');
            if (menu) {
                menu.classList.add('show');
            }
            if (toggle) {
                toggle.setAttribute('aria-expanded', 'true');
            }
        }

        const userNameElement = document.getElementById('userName');
        const userInfo = AuthUtils.getUserInfo();
        if (userNameElement && userInfo) {
            userNameElement.innerText = `${userInfo.name} ${userInfo.lastName}`;
        }

        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', async (event) => {
                event.preventDefault();
                await HttpUtils.request('/logout', 'POST', true, {
                    refreshToken: AuthUtils.getRefreshToken(),
                });
                AuthUtils.removeTokens();
                openNewRoute('/login');
            });
        }

        refreshBalance();
        this.initBalanceModal();
    }

    initBalanceModal(): void {
        const modalElement = document.getElementById('editBalanceModal');
        const balanceValue = document.getElementById('balanceValue');
        const newBalanceInput = document.getElementById('newBalanceInput') as HTMLInputElement | null;
        const saveButton = document.getElementById('saveBalanceBtn');
        if (!modalElement || !newBalanceInput || !saveButton) {
            return;
        }

        modalElement.addEventListener('show.bs.modal', () => {
            newBalanceInput.value = balanceValue ? balanceValue.innerText : '';
        });

        saveButton.addEventListener('click', async () => {
            const result = await HttpUtils.request<Balance>('/balance', 'PUT', true, {
                newBalance: Number(newBalanceInput.value),
            });
            if (!result.error && result.response && result.response.balance !== undefined && balanceValue) {
                balanceValue.innerText = String(result.response.balance);
            }
            bootstrap.Modal.getOrCreateInstance(modalElement).hide();
        });
    }
}
