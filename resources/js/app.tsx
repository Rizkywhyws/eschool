import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AdminLayout from '@/layouts/admin/admin-layout';
import TeacherLayout from '@/layouts/teacher/teacher-layout';
import StudentLayout from '@/layouts/student/student-layout';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import LoginLayout from '@/layouts/auth/auth-login-layout';
import SettingsLayout from '@/layouts/settings/layout';
import SuccessDialog from '@/components/dialogs/success-dialog';
import { GlobalConfirmDialog } from '@/components/dialogs/confirm-dialog';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            case name === 'welcome':
                return null;
            case name.startsWith('admin/'):
                return AdminLayout;
            case name.startsWith('teacher/'):
                return TeacherLayout;
            case name === 'dashboard' || name.startsWith('student/'):
                return StudentLayout;
            case name === 'auth/login' ||
                name === 'auth/forgot-password' ||
                name === 'auth/activate':
                return LoginLayout;
            case name === 'auth/confirm-password':
                return SettingsLayout;
            case name.startsWith('auth/'):
                return AuthLayout;
            case name.startsWith('settings/'):
                return SettingsLayout;
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <SuccessDialog />
                <GlobalConfirmDialog />
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// This will set light / dark mode on load...
initializeTheme();
