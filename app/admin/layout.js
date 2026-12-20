import { Suspense } from 'react';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Admin', robots: { index: false } };

// Every page under /admin is for CarePoly admins only.
export default function AdminRootLayout({ children }) {
  return (
    <Suspense fallback={<p style={{ padding: 40 }}>Checking access…</p>}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }) {
  await requireUser(['admin'], '/admin/queue');
  return children;
}
