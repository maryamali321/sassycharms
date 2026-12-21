import { cookies } from 'next/headers';
import { ADMIN_COOKIE, isValidSessionToken } from './admin-auth';

export async function isAdminRequest(request?: Request): Promise<boolean> {
  if (request?.method !== 'GET') {
    const origin = request?.headers.get('origin');
    if (origin && origin !== new URL(request!.url).origin) return false;
  }
  return isValidSessionToken((await cookies()).get(ADMIN_COOKIE)?.value);
}
