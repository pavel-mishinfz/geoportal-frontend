import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getMe, logout } from '../api/auth';

const useAuth = () => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        getMe()
            .then(setCurrentUser)
            .catch(() => {})
            .finally(() => setLoading(false));
    }, []);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            console.error('Ошибка при выходе:', error);
        } finally {
            sessionStorage.clear();
            navigate('/login', { replace: true });
        }
    };

    return { currentUser, loading, handleLogout };
};

export default useAuth;
