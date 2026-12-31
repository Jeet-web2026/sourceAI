import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { useIsRestoring } from '@tanstack/react-query';
import { authService } from '../../../services/auth/auth';
import { resetQueryCache } from '../../../lib/queryClient';
import FullScreenLoader from '../../common/fullscreenLoader';

export default function AuthCallbackCatch() {
    const navigate = useNavigate();
    const isRestoring = useIsRestoring();

    useEffect(() => {
        if (isRestoring) return;

        const completeLogin = async () => {
            await resetQueryCache();
            const user = await authService.restoreSession();
            navigate(user ? '/dashboard' : '/signin', { replace: true });
        };

        completeLogin().catch(() => navigate('/signin', { replace: true }));
    }, [isRestoring, navigate]);

    return <FullScreenLoader />;
}