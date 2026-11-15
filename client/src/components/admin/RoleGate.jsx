import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

function Denied({ title = 'You do not have access to this section.' }) {
  return (
    <div className="mx-auto max-w-xl py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-700">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="mt-5 text-2xl">Access restricted</h1>
      <p className="mt-3 text-sm leading-7 text-forest-900/60">{title}</p>
      <p className="mt-1 text-sm leading-7 text-forest-900/60">
        Your account role does not include this area. Ask a super administrator if you need access.
      </p>
      <Link to="/admin" className="btn-outline btn-sm mt-6">
        Back to overview
      </Link>
    </div>
  );
}

export function ManagerOnly({ children }) {
  const { canManage } = useAuth();
  if (!canManage) return <Denied title="School profile, admissions, settings and other management pages are limited to administrators." />;
  return children;
}

export function SuperAdminOnly({ children }) {
  const { isSuperAdmin } = useAuth();
  if (!isSuperAdmin) return <Denied title="Administrator accounts can only be managed by a super administrator." />;
  return children;
}
