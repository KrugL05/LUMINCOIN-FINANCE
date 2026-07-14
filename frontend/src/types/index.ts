export type OperationType = 'income' | 'expense';
export type EditMode = 'create' | 'edit';
export type FilterPeriod = 'today' | 'week' | 'month' | 'year' | 'all' | 'interval';

export interface HttpResult<T = any> {
    error: boolean;
    response: T | null;
    redirect: string | null;
}

export interface Tokens {
    accessToken: string;
    refreshToken: string;
}

export interface UserInfo {
    id?: number;
    name: string;
    lastName: string;
}

export interface ValidationItem {
    key: string;
    message: string;
}

export interface AuthResponse {
    tokens?: Tokens;
    user?: UserInfo;
    validation?: ValidationItem[];
    message?: string;
}

export interface RefreshResponse {
    tokens?: Tokens;
}

export interface Category {
    id: number;
    title?: string;
    validation?: ValidationItem[];
    message?: string;
}

export interface Operation {
    id: number;
    type: OperationType;
    amount: number;
    date: string;
    comment?: string;
    category?: string;
    category_id?: number;
}

export interface Balance {
    balance: number;
}

export interface Route {
    route: string;
    title: string;
    template: string;
    useLayout: boolean;
    active?: string;
    expand?: boolean;
    load: () => void;
}
