import { config } from '../config/config.js';
import { AuthUtils } from './auth-utils.js';
import type { HttpResult } from '../types/index.js';

export class HttpUtils {
    static async request<T = any>(
        url: string,
        method: string = 'GET',
        useAuth: boolean = true,
        body: unknown = null,
    ): Promise<HttpResult<T>> {
        const result: HttpResult<T> = {
            error: false,
            response: null,
            redirect: null,
        };

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
            Accept: 'application/json',
        };

        let token: string | null = null;
        if (useAuth) {
            token = AuthUtils.getAccessToken();
            if (token) {
                headers['x-auth-token'] = token;
            }
        }

        const params: RequestInit = {
            method: method,
            headers: headers,
        };

        if (body) {
            params.body = JSON.stringify(body);
        }

        let response: Response;
        try {
            response = await fetch(config.api + url, params);
            result.response = await response.json();
        } catch (error) {
            result.error = true;
            return result;
        }

        if (response.status < 200 || response.status >= 300) {
            result.error = true;

            if (useAuth && response.status === 401) {
                if (!token) {
                    result.redirect = '/login';
                } else {
                    const updated = await AuthUtils.updateRefreshToken();
                    if (updated) {
                        return this.request<T>(url, method, useAuth, body);
                    }
                    result.redirect = '/login';
                }
            }
        }

        return result;
    }
}
