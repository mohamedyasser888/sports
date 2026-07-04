'use client';

import { AdminShell } from '@/components/admin/AdminShell';
import { useAdmin } from '@/hooks/useAdmin';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';
  const { isAdmin, loading } = useAdmin();
  const router = useRouter();

  useEffect(() => {
    if (!isLoginPage && !loading && !isAdmin) {
      router.push('/admin/login');
    }
  }, [isAdmin, loading, router, isLoginPage]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500" />
      </div>
    );
  }

  if (!isAdmin) return null;

  return <AdminShell>{children}</AdminShell>;
}
