import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ allowedRoles }) => {
    const { currentUser } = useAuth();

    if (!currentUser) {
        // If not logged in, redirect to the landing page
        return <Navigate to="/" replace />;
    }

    // If roles are specified and the user's role is not included, redirect
    if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
        return <Navigate to="/explore" replace />; // Redirect to a safe default page
    }

    // If logged in and has the correct role, show the page
    return <Outlet />;
};

export default ProtectedRoute;