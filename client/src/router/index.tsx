import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import CandidateLayout from '@/components/layout/CandidateLayout';
import HRLayout from '@/components/layout/HRLayout';
import AdminLayout from '@/components/layout/AdminLayout';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import AuthGuard from '@/router/AuthGuard';
import Loading from '@/components/common/Loading';
import { UserRole } from '@/types';

const LoginPage = lazy(() => import('@/pages/candidate/login'));
const RegisterPage = lazy(() => import('@/pages/candidate/register'));

const CompaniesPage = lazy(() => import('@/pages/candidate/companies'));
const CompanyDetailPage = lazy(() => import('@/pages/candidate/company-detail'));
const ResumesPage = lazy(() => import('@/pages/candidate/resume'));
const ResumeCreatePage = lazy(() => import('@/pages/candidate/resume/create'));
const ResumeEditPage = lazy(() => import('@/pages/candidate/resume/edit'));
const ApplicationsPage = lazy(() => import('@/pages/candidate/applications'));
const ApplicationDetailPage = lazy(() => import('@/pages/candidate/applications/detail'));
const OffersPage = lazy(() => import('@/pages/candidate/offers'));
const MessagesPage = lazy(() => import('@/pages/candidate/messages'));

const HRDashboardPage = lazy(() => import('@/pages/hr/dashboard'));
const HRCompanyPage = lazy(() => import('@/pages/hr/company'));
const HRCompanyEditPage = lazy(() => import('@/pages/hr/company/edit'));
const HRJobsPage = lazy(() => import('@/pages/hr/jobs'));
const HRJobCreatePage = lazy(() => import('@/pages/hr/jobs/create'));
const HRJobEditPage = lazy(() => import('@/pages/hr/jobs/edit'));
const HRApplicationsPage = lazy(() => import('@/pages/hr/applications'));
const HRApplicationDetailPage = lazy(() => import('@/pages/hr/applications/detail'));
const HRInterviewsPage = lazy(() => import('@/pages/hr/interviews'));
const HROffersPage = lazy(() => import('@/pages/hr/offers'));
const HRApprovalsPage = lazy(() => import('@/pages/hr/approvals'));
const HRMessagesPage = lazy(() => import('@/pages/hr/messages'));
const HRCompanyDisabledPage = lazy(() => import('@/pages/hr/company-disabled'));

const AdminDashboardPage = lazy(() => import('@/pages/admin/dashboard'));
const AdminCompaniesPage = lazy(() => import('@/pages/admin/companies'));
const AdminCompanyCreatePage = lazy(() => import('@/pages/admin/companies/create'));
const AdminCompanyEditPage = lazy(() => import('@/pages/admin/companies/edit'));
const AdminUsersPage = lazy(() => import('@/pages/admin/users'));

const ChangePasswordPage = lazy(() => import('@/pages/shared/change-password'));
const ForbiddenPage = lazy(() => import('@/pages/shared/Forbidden'));
const NotFoundPage = lazy(() => import('@/pages/shared/NotFound'));

function SuspenseWrap({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<Loading />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: (
      <SuspenseWrap>
        <LoginPage />
      </SuspenseWrap>
    ),
  },
  {
    path: '/register',
    element: (
      <SuspenseWrap>
        <RegisterPage />
      </SuspenseWrap>
    ),
  },
  {
    path: '/',
    element: <CandidateLayout />,
    errorElement: (
      <ErrorBoundary>
        <SuspenseWrap>
          <NotFoundPage />
        </SuspenseWrap>
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <CompaniesPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'companies',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <CompaniesPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'companies/:id',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <CompanyDetailPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'resumes',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <ResumesPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'resumes/create',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <ResumeCreatePage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'resumes/:id/edit',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <ResumeEditPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'applications',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <ApplicationsPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'applications/:id',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <ApplicationDetailPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'offers',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <OffersPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'messages',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <MessagesPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'settings/password',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.CANDIDATE]}>
              <ChangePasswordPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
    ],
  },
  {
    path: '/hr',
    element: <HRLayout />,
    errorElement: (
      <ErrorBoundary>
        <SuspenseWrap>
          <NotFoundPage />
        </SuspenseWrap>
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRDashboardPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRDashboardPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'company',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRCompanyPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'company/edit',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRCompanyEditPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'jobs',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRJobsPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'jobs/create',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRJobCreatePage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'jobs/:id/edit',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRJobEditPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'applications',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRApplicationsPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'applications/:id',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRApplicationDetailPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'interviews',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRInterviewsPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'offers',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HROffersPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'approvals',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRApprovalsPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'messages',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRMessagesPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'settings/password',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <ChangePasswordPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'company-disabled',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.HR]} requireCompany>
              <HRCompanyDisabledPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    errorElement: (
      <ErrorBoundary>
        <SuspenseWrap>
          <NotFoundPage />
        </SuspenseWrap>
      </ErrorBoundary>
    ),
    children: [
      {
        index: true,
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.ADMIN]}>
              <AdminDashboardPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.ADMIN]}>
              <AdminDashboardPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'companies',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.ADMIN]}>
              <AdminCompaniesPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'companies/create',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.ADMIN]}>
              <AdminCompanyCreatePage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'companies/:id/edit',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.ADMIN]}>
              <AdminCompanyEditPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
      {
        path: 'users',
        element: (
          <SuspenseWrap>
            <AuthGuard roles={[UserRole.ADMIN]}>
              <AdminUsersPage />
            </AuthGuard>
          </SuspenseWrap>
        ),
      },
    ],
  },
  {
    path: '/403',
    element: (
      <SuspenseWrap>
        <ForbiddenPage />
      </SuspenseWrap>
    ),
  },
  {
    path: '*',
    element: (
      <SuspenseWrap>
        <NotFoundPage />
      </SuspenseWrap>
    ),
  },
]);
