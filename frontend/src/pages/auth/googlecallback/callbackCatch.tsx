import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { authService } from '../../../services/auth/auth';
import FullScreenLoader from '../../common/fullscreenLoader';

export default function AuthCallbackCatch() {
    const navigate = useNavigate();

    useEffect(() => {
        authService.restoreSession().then((user) => {
            navigate(user ? '/dashboard' : '/signin', { replace: true });
        });
    }, [navigate]);

    return <FullScreenLoader />;
}