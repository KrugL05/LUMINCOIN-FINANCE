import { config } from '../config/config.js';
import { AuthUtils } from './auth-utils.js';

export class HttpUtils {
    static async request(url, method = 'GET', useAuth = true, body = null) {
        const result = {
            error: false,
            response: null,
            redirect: null,
        };

        const params = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
            },
        };

        let token = null;
        if (useAuth) {
            token = AuthUtils.getAccessToken();
            if (token) {
                params.headers['x-auth-token'] = token;
            }
        }

        if (body) {
            params.body = JSON.stringify(body);
        }

        let response = null;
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
                        return this.request(url, method, useAuth, body);
                    }
                    result.redirect = '/login';
                }
            }
        }

        return result;
    }
}
