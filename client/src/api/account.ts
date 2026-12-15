import { sendJson } from './request';

// same as AccountViewModel on backend
export interface Account {
    username: string;
    email: string;
    apiKey: string;
    sensorCount: number;
    measurementCount: number;
}

export async function getAccount(): Promise<Account> {
    return sendJson<Account>('/api/account', 'GET');
}

export async function updateAccount(username: string): Promise<Account> {
    return sendJson<Account>('/api/account', 'PUT', { username }, {
        400: 'Username cannot be empty.',
    });
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await sendJson('/api/account/password', 'PUT', { currentPassword, newPassword }, {
        400: 'New password must have at least 8 characters.',
        403: 'Current password is wrong.',
    });
}

// generates new api key, old one stops working
export async function regenerateApiKey(): Promise<Account> {
    return sendJson<Account>('/api/account/api-key', 'POST');
}

// deletes account with all sensors and measurements
export async function deleteAccount(): Promise<void> {
    await sendJson('/api/account', 'DELETE');
}
