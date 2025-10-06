import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { currentUser } = useAuth();

    if (!currentUser) {
        return <Navigate to="/" replace />;
    }
    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        return <Navigate to="/explore" replace />; 
    }
    return <Outlet />;
};

export default ProtectedRoute;