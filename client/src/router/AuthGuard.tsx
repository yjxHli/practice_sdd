import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import Loading from '@/components/common/Loading';
import { UserRole, CompanyStatus } from '@/types';
import type { User } from '@/types';

interface AuthGuardProps {
  children: React.ReactNode;
  roles?: UserRole[];
  requireCompany?: boolean;
}

export default function AuthGuard({ children, roles, requireCompany }: AuthGuardProps) {
  const navigate = useNavigate();
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let cancelled = false;

    const verify = async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        navigate('/login', { replace: true });
        return;
      }

      try {
        const store = useAuthStore.getState();
        let currentUser = store.user;

        if (!currentUser) {
          await store.fetchProfile();
          if (cancelled) return;
          currentUser = useAuthStore.getState().user;
        }

        if (!currentUser) {
          navigate('/login', { replace: true });
          return;
        }

        if (roles && roles.length > 0 && !roles.includes(currentUser.role)) {
          navigate('/403', { replace: true });
          return;
        }

        if (requireCompany && !currentUser.companyId) {
          navigate('/403', { replace: true });
          return;
        }

        if (currentUser.role === UserRole.HR && currentUser.companyId) {
          const companyStatus = (
            currentUser as User & { companyStatus?: CompanyStatus }
          ).companyStatus;
          if (companyStatus === CompanyStatus.DISABLED) {
            navigate('/hr/company-disabled', { replace: true });
            return;
          }
        }
      } catch {
        if (!cancelled) {
          navigate('/login', { replace: true });
        }
        return;
      }

      if (!cancelled) {
        setChecking(false);
      }
    };

    verify();

    return () => {
      cancelled = true;
    };
  }, [navigate, roles, requireCompany]);

  if (checking) {
    return <Loading fullscreen />;
  }

  return <>{children}</>;
}
