'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getToken, logoutUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.push('/login');
      return;
    }
    setAuthenticated(true);
  }, [router]);

  // While checking, render nothing (avoids hydration mismatch)
  if (authenticated === null) {
    return <div className="p-6">Loading...</div>;
  }

  function handleLogout() {
    logoutUser();
    router.push('/login');
  }

  return (
    <div className="p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-blue-700">
          Welcome to my Dashboard
        </h1>
        
      </header>

      {children}
    </div>
  );
}