'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter, usePathname } from 'next/navigation';
import { useEffect } from 'react';

const PUBLIC_ROUTES = ['/auth', '/login', '/signup', '/forgot-password', '/update-password', '/landing', '/features', '/pricing', '/faq', '/support', '/api', '/privacy', '/terms', '/crew-setup', '/auth/confirm', '/customer-portal', '/estimate/', '/unsubscribe', '/quote/', '/book/'];

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  // All /admin routes are protected by their own requireAdmin() server-side guard — exclude them here entirely
  const isPublicRoute = PUBLIC_ROUTES.some(route => pathname.startsWith(route)) || pathname === '/' || pathname.startsWith('/admin');

  useEffect(() => {
    if (isLoading) return;
    // If not logged in and trying to access protected route, redirect to login
    if (!user && !isPublicRoute) {
      router.push('/login');
    }
  }, [user, isLoading, isPublicRoute, router]);

  // Marketing and other public pages render straight away (no spinner), so
  // visitors and search engines see the content in the first HTML.
  if (pathname.startsWith('/landing')) return children;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return children;
}
