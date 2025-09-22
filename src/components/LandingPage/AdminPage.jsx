import { Box, CalendarDays, Eye, EyeOff, Ticket } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import axios from 'axios';
import {Link, useLocation} from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';


const registerSchema = Yup.object().shape({
  username: Yup.string().required('Username is required.').matches(/^[a-zA-Z0-9_]{3,20}$/, 'Must be 3-20 characters (letters, numbers, underscores).'),
  email: Yup.string().email('Please enter a valid email address.').required('Email is required.'),
  phone: Yup.string().matches(/^\d{10}$/, 'Please enter a valid 10-digit phone number.').optional(),
  password: Yup.string().required('Password is required.').matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}\[\]|:;"'<,>.?/~`]).{8,}$/, 'Must be 8+ characters and include uppercase, lowercase, number, and a special character.'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match.').required('Password confirmation is required.'),
});
const loginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email format.').required('Email is required.'),
  password: Yup.string().required('Password is required.'),
});



const InputField = ({ id, label, type, placeholder, formik }) => (
    <div className="flex flex-col gap-1 w-full">
        <label htmlFor={id} className="text-sm font-medium" style={{ color: '#fbfdffff' }}>{label}</label>
        <input id={id} type={type} name={id} placeholder={placeholder || ''} {...formik.getFieldProps(id)}
            className={`w-full text-black px-4 py-2.5 border rounded-lg bg-white focus:outline-none focus:ring-2 ${
                formik.touched[id] && formik.errors[id] ? 'border-red-400 focus:ring-red-400' : 'border-white focus:ring-blue-400'
            }`} />
        {formik.touched[id] && formik.errors[id] ? (<div className="text-xs text-red-500 mt-1">{formik.errors[id]}</div>) : null}
    </div>
);
 
const PasswordField = ({ id, label, showPassword, setShowPassword, formik }) => (
    <div className="flex flex-col gap-1 w-full relative">
        <label htmlFor={id} className="text-sm font-medium" style={{ color: '#ffffffff' }}>{label}</label>
        <input id={id} type={showPassword ? 'text' : 'password'} name={id} placeholder="••••••••" {...formik.getFieldProps(id)}
            className={`w-full px-4 py-2.5 text-black border rounded-lg bg-white focus:outline-none focus:ring-2 pr-12 ${
                 formik.touched[id] && formik.errors[id] ? 'border-red-400 focus:ring-red-400' : 'border-white focus:ring-blue-400'
            }`} />
        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-9 right-3 text-white hover:text-white">
            {showPassword ? <Eye className="w-5 h-5 text-black" /> : <EyeOff className="w-5 h-5 text-black" />}
        </button>
        {formik.touched[id] && formik.errors[id] ? (<div className="text-xs text-red-500 mt-1">{formik.errors[id]}</div>) : null}
    </div>
);

const AdminPage = ({ initialMode }) => {
    const [isLogin, setIsLogin] = useState(initialMode === 'login');
    const { login, register } = useAuth();
    const location = useLocation();
    const [authMessage, setAuthMessage] = useState('');
    const [showPassword, setShowPassword] = useState(false); 

      const colors = {
        primary: '#8b5cf6',
        secondary: '#2563EB',
        textPrimary: '#ffffffff',
        textSecondary: '#ffffffff',
        accent: '#d81e5b',
        secondaryAccent:'#c10555'
    };

    useEffect(() => {
        setIsLogin(location.pathname === '/organizer-login');
    }, [location]);

    const formik = useFormik({
        initialValues: { username: '', email: '', phone: '', password: '', confirmPassword: '' },
        validationSchema: isLogin ? loginSchema : registerSchema,
        enableReinitialize: true,
        onSubmit: async (values, { setSubmitting, resetForm }) => {
            setAuthMessage('');
            let result;
            if (isLogin) {
                result = await login(values, 'organizer');
            } else {
                result = await register(values, 'organizer');
                if (result.success) {
                    resetForm();
                    setIsLogin(true);
                }
            }
            if (!result.success) {
                setAuthMessage(result.message);
            }
            setSubmitting(false);
        },
    });

    const toggleFormMode = () => {
        setIsLogin(!isLogin);
        formik.resetForm();
        setAuthMessage('');
    };


    // JSX remains the same as you provided...
    return (
        <div className="flex flex-col  md:flex-row min-h-screen font-sans bg-black text-white">
            {/* Left Side: Decorative Panel (Previously Right) */}
            <div className="hidden md:flex w-1/2 items-center justify-center p-12 lg:p-16 text-white relative overflow-hidden" style={{ backgroundColor: colors.primary }}>
                 <div className="absolute -bottom-32 -right-20 w-72 h-72 rounded-full bg-white/10"></div>
                 <div className="absolute -top-20 -left-32 w-80 h-80 rounded-full bg-white/10"></div>
                <div className="z-10 text-center">
                    <Ticket className="mx-auto h-16 w-16 mb-6 opacity-75" />
                    <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-4">Crafting Unforgettable Experiences</h2>
                    <p className="text-lg lg:text-xl max-w-md mx-auto opacity-80">The all-in-one platform to manage, promote, and grow your events seamlessly.</p>
                </div>
            </div>
 
 
            <div className="w-full md:w-1/2 flex flex-col items-center justify-center p-8 lg:p-12">
                <div className="w-full max-w-md">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="h-10 w-10 rounded-lg bg-pink-100 flex items-center justify-center">
                            <CalendarDays className="h-6 w-6" style={{ color: colors.accent }} />
                        </div>
                        <h1 className="text-2xl font-bold text-white" >EventMaster</h1>
                    </div>
 
                    <h2 className="text-3xl font-bold mb-2" style={{ color: colors.textPrimary }}>
                        {isLogin ? 'Welcome Back, Admin' : 'Create Your Account'}
                    </h2>
                    <p className="mb-8" style={{ color: colors.textSecondary }}>
                        {isLogin ? 'Log in to the control panel.' : 'Let\'s create your organizer account.'}
                    </p>
 
                    {authMessage && (
                        <div className={`w-full text-center p-3 mb-4 rounded-md text-sm ${
                            authMessage.includes('successful') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                        }`}>
                            <p>{authMessage}</p>
                        </div>
                    )}
 
                    <form onSubmit={formik.handleSubmit} className="w-full flex flex-col gap-4">
                        {!isLogin && (
                            <div className="flex flex-col sm:flex-row gap-4">
                                <InputField id="username" label="Username *" type="text" formik={formik} />
                                <InputField id="phone" label="Phone (Optional)" type="tel" formik={formik} />
                            </div>
                        )}
                        <InputField id="email" label="Email *" type="email" placeholder="you@example.com" formik={formik} />
                        <PasswordField id="password" label="Password *" showPassword={showPassword} setShowPassword={setShowPassword} formik={formik} />
                        {!isLogin && (
                            <PasswordField id="confirmPassword" label="Confirm Password *" showPassword={showPassword} setShowPassword={setShowPassword} formik={formik} />
                        )}
                        <button
                            type="submit"
                            className="w-full px-4 py-3 mt-2 rounded-lg text-white font-semibold transition-all duration-300 ease-in-out bg-primary hover:bg-secondary-accent focus:outline-none focus:ring-2 focus:ring-offset-2"
                            // style={{ backgroundColor: colors.primary}}
                            disabled={formik.isSubmitting}
                        >
                            {formik.isSubmitting ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>
 
                    <div className="mt-6 text-center text-sm" style={{ color: colors.textSecondary }}>
                        {isLogin ? "Don't have an account?" : 'Already have an account?'}
                        <span onClick={toggleFormMode} className="font-semibold cursor-pointer ml-1 text-secondary-accent" >
                            {isLogin ? 'Sign up' : 'Sign in'}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    );

    
};




export default AdminPage;