import AdminNav from '@/components/admin/AdminNav';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, isValidSessionToken } from '@/lib/admin-auth';

// Admin data is private and must be fetched at request time, never during builds.
export const dynamic = 'force-dynamic';

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!isValidSessionToken(token)) redirect('/studio-access-x7p9/login');
  return (
    <div className="admin-shell">
      <AdminNav />
      <main className="admin-main">{children}</main>
    </div>
  );
}
