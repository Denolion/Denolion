export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth is enforced by middleware.ts (cookie presence) and by each protected
  // admin page via isAdminAuthenticated() (full token verification).
  // The login page is excluded from the middleware guard.
  return <div className="min-h-screen bg-background">{children}</div>;
}
