// import React, { createContext, useState, useContext } from 'react';
// import axios from 'axios';
// import { useNavigate } from 'react-router-dom';

// const AuthContext = createContext(null);

// export const AuthProvider = ({ children }) => {
//     const [currentUser, setCurrentUser] = useState(() => {
//         try {
//             const user = sessionStorage.getItem('wehopp_user');
//             return user ? JSON.parse(user) : null;
//         } catch (error) {
//             return null;
//         }
//     });
//     const navigate = useNavigate();

//     console.log('Current User on Tickets Page:', currentUser);


//     const login = async (values, role) => {
//         try {
//             const { data } = await axios.get('http://localhost:3001/users', {
//                 params: { email: values.email, password: values.password, role }
//             });

//             if (data.length > 0) {
//                 const user = data[0];
//                 sessionStorage.setItem('wehopp_user', JSON.stringify(user));
//                 setCurrentUser(user);

//                 // THE FIX: Redirect based on the user's role
//                 if (user.role === 'organizer') {
//                     navigate('/organizer');
//                 } else {
//                     navigate('/explore');
//                 }
                
//                 return { success: true };
//             }
//             return { success: false, message: 'Invalid credentials or role.' };
//         } catch (error) {
//             console.error("Login failed:", error);
//             return { success: false, message: 'Login failed. Please try again.' };
//         }
//     };
    
//     const register = async (values, role) => {
//         // ... (register logic remains the same)
//         try {
//             const { data } = await axios.get('http://localhost:3001/users', { params: { email: values.email } });
//             if (data.length > 0) {
//                 return { success: false, message: 'User already exists with this email.' };
//             }
//             const newUser = { username: values.username, email: values.email, phone: values.phone, password: values.password, role };
//             await axios.post('http://localhost:3001/users', newUser);
//             return { success: true, message: 'Registration successful! Please log in.' };
//         } catch(error) {
//             console.error("Registration failed:", error);
//             return { success: false, message: 'Registration failed. Please try again.'};
//         }
//     };

//     const logout = () => {
//         sessionStorage.removeItem('wehopp_user');
//         setCurrentUser(null);
//         navigate('/');
//     };

//     const value = { currentUser, login, register, logout };

//     return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
// };

// export const useAuth = () => useContext(AuthContext);



// //area to improve
// //Proper Logger : 
// //securities : autheticated routes
// //DB placeholders for security 



import React, { createContext, useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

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
    const navigate = useNavigate();


    const login = async (values, role) => {
        try {
            const { data } = await axios.get('http://localhost:3001/users', {
                params: { email: values.email, password: values.password, role }
            });

            if (data.length > 0) {
                const user = data[0];
                sessionStorage.setItem('wehopp_user', JSON.stringify(user));
                setCurrentUser(user);

                if (user.role === 'organizer') {
                    navigate('/organizer');
                } else {
                    navigate('/explore');
                }
                
                return { success: true };
            }
            return { success: false, message: 'Invalid credentials or role.' };
        } catch (error) {
            console.error("Login failed:", error);
            return { success: false, message: 'Login failed. Please try again.' };
        }
    };
    
    const register = async (values, role) => {

        try {
            const { data } = await axios.get('http://localhost:3001/users', { params: { email: values.email } });
            if (data.length > 0) {
                return { success: false, message: 'User already exists with this email.' };
            }
            const newUser = { username: values.username, email: values.email, phone: values.phone, password: values.password, role };
            await axios.post('http://localhost:8888/users/register', newUser);
            return { success: true, message: 'Registration successful! Please log in.' };
        } catch(error) {
            console.error("Registration failed:", error);
            return { success: false, message: 'Registration failed. Please try again.'};
        }
    };

    const logout = () => {
        sessionStorage.removeItem('wehopp_user');
        setCurrentUser(null);
        navigate('/');
    };

    const updateUser = async (partial) => {
        if(!currentUser) return { success:false, message:'Not authenticated'};
        try {
            const updated = { ...currentUser, ...partial };
            await axios.patch(`http://localhost:3001/users/${currentUser.id}`, partial);
            sessionStorage.setItem('wehopp_user', JSON.stringify(updated));
            setCurrentUser(updated);
            return { success:true, user: updated };
        } catch {
            return { success:false, message:'Update failed'};
        }
    };
    const changePassword = async ({ currentPassword, newPassword }) => {
        if(!currentUser) return { success:false, message:'Not authenticated'};
        if(currentPassword !== currentUser.password) return { success:false, message:'Current password incorrect'};
        try {
            await axios.patch(`http://localhost:3001/users/${currentUser.id}`, { password: newPassword });
            const updated = { ...currentUser, password: newPassword };
            sessionStorage.setItem('wehopp_user', JSON.stringify(updated));
            setCurrentUser(updated);
            return { success:true };
        } catch {
            return { success:false, message:'Password change failed'};
        }
    };

    const value = { currentUser, login, register, logout, updateUser, changePassword };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);