import LoginForm from './LoginForm';
import { styles } from '@/lib/constants';
import { requireAdminSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { createMetadata } from '@/lib/metadata';
import type { Metadata } from 'next';

// Reachable without a session, so it must say noindex rather than rely on
// robots.txt: a blocked page's noindex can never be read.
export const metadata: Metadata = createMetadata({
  title: 'Admin Sign In',
  noIndex: true,
});

export default async function AdminLoginPage(){
  const session = await requireAdminSession();
  if (session) redirect('/admin');

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-16">
      <div className={`${styles.cardAdmin} ${styles.cardAdminPad} w-full max-w-md space-y-6`}>
        <div className="space-y-2 text-center">
          <h1 className="font-montserrat text-2xl font-semibold text-gray-900">
            Admin Access
          </h1>
          <p className="text-sm text-gray-600">
            Enter your credentials to manage properties and maintenance requests.
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
