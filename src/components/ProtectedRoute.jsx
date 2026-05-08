import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import Loader from './Loader';

const ProtectedRoute = ({ children }) => {
    const { currentUser, loading } = useAuthContext();
    if (loading) return <Loader />;
    if (!currentUser) return <Navigate to="/login" replace />;
    return children;
};

export default ProtectedRoute;
