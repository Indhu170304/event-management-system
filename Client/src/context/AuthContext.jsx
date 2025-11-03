import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {api} from '../utils/api'

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const user = sessionStorage.getItem('wehopp_user');
            return user ? JSON.parse(user) : null;
        } catch (error) {
            return null;
        }
    });
    const [token, setToken] = useState(()=> sessionStorage.getItem('wehopp_token'));
    const navigate = useNavigate();
    useEffect(()=>{
        if(token)
        {
            sessionStorage.setItem('wehopp_token', token);
            api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        } else {
            sessionStorage.removeItem('wehopp_token');
            delete api.defaults.headers.common['Authorization'];
        }
    }, [token]);

    useEffect(()=>{
        if(currentUser)
        {
            sessionStorage.setItem('wehopp_user', JSON.stringify(currentUser));
        } else {
            sessionStorage.removeItem('wehopp_user')
        }
    }, [currentUser]);
    const login = async (values, role) => {
        try {
            const response = await api.post(`/auth/login`, {
                email: values.email,
                password: values.password,
            });

            const {jwt, user} = response.data;
            setToken(jwt);
            setCurrentUser(user);

            if (user.role === 'ORGANIZER' && role === 'ORGANIZER') {
                navigate('/organizer'); 
            } else {
                navigate('/explore');
            }
            
            return { success: true };
        } catch (error) {
            
            const message = error.response?.data || 'Login failed. Please try again.';
            console.error("Login failed:", message);
            return { success: false, message };
        }
    };
    
    const register = async (values, role) => {
        try {
            const newUser = {
                username: values.username,
                email: values.email,
                phone : values.phone,
                password: values.password,
                role: role.toUpperCase()
            }

            await api.post(`/auth/register`, newUser);
            return { success: true, message: 'Registration successful. Please log in.' };
        } catch (error) {
            return { success: false, message: error.response?.data || 
                'Registration failed. Please try again.' };
        }
    };

    const logout = () => {
        setToken(null);
        setCurrentUser(null);
        navigate('/');
    };

    const updateUser = async (partial) => {
        if(!currentUser) return { success:false, message:'Not authenticated'};
        try {
            const response = await api.put(`/users/${currentUser.id}`, partial);
            
            const updatedUser = response.data;
            updateUser.password = null;
            setCurrentUser(updatedUser);
            return { success: true, user: updatedUser };
        } catch {
            return { success:false, message:'Update failed'};
        }
    };


    const changePassword = async ({ currentPassword, newPassword }) => {
        if(!currentUser) return { success:false, message:'Not authenticated'};

        try {
            await api.put(`/users/${currentUser.id}/change-password`, { 
                currentPassword, 
                newPassword 
            });
            return { success: true };
        } catch {
            return { success:false, message:'Password change failed'};
        }
    };

    const value = { currentUser, login, register, logout, updateUser, changePassword };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);