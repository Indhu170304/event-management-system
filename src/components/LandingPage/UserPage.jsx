import React, { useState } from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { Eye, EyeOff, CalendarDays, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext'; 

const registerSchema = Yup.object().shape({
    username: Yup.string()
        .required('Username is required.')
        .matches(/^[a-zA-Z0-9_]{3,20}$/, 'Must be 3-20 characters (letters, numbers, underscores).'),
    email: Yup.string()
        .email('Please enter a valid email address.')
        .required('Email is required.'),
    phone: Yup.string()
        .matches(/^\d{10}$/, 'Please enter a valid 10-digit phone number.')
        .optional(),
    password: Yup.string()
        .required('Password is required.')
        .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+={}\[\]|:;"'<,>.?/~`]).{8,}$/, 'Must be 8+ characters and include uppercase, lowercase, number, and a special character.'),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref('password'), null], 'Passwords must match.')
        .required('Password confirmation is required.'),
});
 
const loginSchema = Yup.object().shape({
    email: Yup.string()
        .email('Invalid email format.')
        .required('Email is required.'),
    password: Yup.string()
        .required('Password is required.'),
});
 
const quotes = {
    login: {
        title: 'Hey, Countdown has Begun!',
        subtitle: "We're not just planning events; we're designing experiences that will be talked about for years to come."
    },
    register: {
        title: 'Start Your Journey With Us!',
        subtitle: 'Sign up to create, join, and enjoy unforgettable events. Your story begins here.'
    }
};
 
// --- Main User Page Component ---
const UserPage = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [showPassword, setShowPassword] = useState(false);
    const [authMessage, setAuthMessage] = useState('');
 
    const { login, register } = useAuth();
 
    const colors = {
        primary: '#d81e5b', 
        secondary: '#8b5cf6', 
        textPrimary: '#210124', 
        textSecondary: '#6b7280', 
        accent: '#2563eb', 
        secondaryAccent: '#3993dd' 
    };
 
    const formik = useFormik({
        initialValues: { username: '', email: '', phone: '', password: '', confirmPassword: '' },
        validationSchema: isLogin ? loginSchema : registerSchema,
        enableReinitialize: true,
        onSubmit: async (values, { setSubmitting, resetForm }) => {
            setAuthMessage('');
            let result;
            if (isLogin) {
                result = await login(values, 'user');
            } else {
                result = await register(values, 'user');
                if (result.success) {
                    resetForm();
                    setAuthMessage(result.message || 'Registration successful! Please log in.');
                    setIsLogin(true);
                }
            }
            if (result && !result.success) {
                setAuthMessage(result.message);
            }
            setSubmitting(false);
        },
    });
 
    const toggleFormMode = () => {
        setIsLogin(!isLogin);
        setAuthMessage('');
        formik.resetForm();
    };
 
    return (
        <div className="flex flex-col md:flex-row min-h-screen font-sans bg-gradient-to-r from-blue-50 via-purple-50 to-pink-50 transition-all duration-700">
            {/* Left Side: Form Panel (now on left) */}
            <div className="w-full md:w-1/2 flex flex-col bg-black items-center justify-center p-8 lg:p-12 animate-fade-in">
                <div className="w-full max-w-md">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="h-10 w-10 rounded-lg bg-pink-100 flex items-center justify-center animate-spin-slow">
                            <CalendarDays className="h-6 w-6 " style={{ color: colors.accent }} />
                        </div>
                        <h1 className="text-2xl font-bold transition-colors duration-500 text-white" >{'weHopp'}</h1>
                    </div>
                    <h2 className="text-3xl font-bold mb-2 transition-colors duration-500 text-white" >
                        {isLogin ? 'Welcome Back !' : 'Create Your Account'}
                    </h2>
                    <p className="mb-8 transition-colors duration-500 text-white">
                        {isLogin ? 'Kindly Login, Lets Begin!' : 'The path to eventful life begins here!'}
                    </p>
                    {authMessage && (
                        <div className={`w-full text-center p-3 mb-4 rounded-md text-sm transition-all duration-500 ${
                            authMessage.includes('successful') ? 'bg-green-100 text-green-700 animate-fade-in' : 'bg-red-100 text-red-700 animate-fade-in'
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
                            className="w-full bg-accent px-4 py-3 mt-2 rounded-lg text-white font-semibold transition-all duration-300 ease-in-out hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 hover:bg-primary"
                            disabled={formik.isSubmitting}
                        >
                            {formik.isSubmitting ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')}
                        </button>
                    </form>
 
                    <div className="mt-6 text-center text-sm" style={{ color: colors.textSecondary }}>
                        {isLogin ? "Don't have an account?" : 'Already have an account?'}
                        <span onClick={toggleFormMode} className="font-semibold cursor-pointer ml-1" style={{ color: colors.secondary }}>
                            {isLogin ? 'Sign up' : 'Sign in'}
                        </span>
                    </div>
                </div>
            </div>
            {/* Right Side: Decorative Panel (now on right) */}
            <div className="hidden md:flex w-1/2 items-center justify-center p-12 lg:p-16 relative overflow-hidden animate-fade-in" style={{ backgroundColor: colors.primary }}>
                <div className="z-10 text-center w-full flex flex-col items-center">
                     <div className="absolute -bottom-32 -right-20 w-72 h-72 rounded-full bg-white/10"></div>
                                     <div className="absolute -top-20 -left-32 w-80 h-80 rounded-full bg-white/10"></div>
                    <div className="flex justify-center items-center mb-6 w-full" style={{ minHeight: '64px' }}>
                        <Users className="h-16 w-16 text-white opacity-90" />
                    </div>
                    <h2 className="text-4xl lg:text-5xl font-bold leading-tight mb-4 transition-colors duration-500" style={{ color: '#F3F4F6', textShadow: '0 2px 8px #0006' }}>{isLogin ? quotes.login.title : quotes.register.title}</h2>
                    <p className="text-lg lg:text-xl max-w-md mx-auto opacity-90 transition-opacity duration-700" style={{ color: '#F3F4F6', textShadow: '0 2px 8px #0004' }}>{isLogin ? quotes.login.subtitle : quotes.register.subtitle}</p>
                </div>
            </div>
        </div>
    );
};
 
const InputField = ({ id, label, type, placeholder, formik }) => (
    <div className="flex flex-col gap-1 w-full">
        <label htmlFor={id} className="text-sm font-medium text-white" >{label}</label>
        <input id={id} type={type} name={id} placeholder={placeholder || ''} {...formik.getFieldProps(id)}
            className={`w-full px-4 py-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 ${
                formik.touched[id] && formik.errors[id] ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-blue-400'
            }`} />
        {formik.touched[id] && formik.errors[id] ? (<div className="text-xs text-red-500 mt-1">{formik.errors[id]}</div>) : null}
    </div>
);
 
const PasswordField = ({ id, label, showPassword, setShowPassword, formik }) => (
    <div className="flex flex-col gap-1 w-full relative">
        <label htmlFor={id} className="text-sm font-medium text-white">{label}</label>
        <input id={id} type={showPassword ? 'text' : 'password'} name={id} placeholder="••••••••" {...formik.getFieldProps(id)}
            className={`w-full px-4 py-2.5 border rounded-lg bg-gray-50 focus:outline-none focus:ring-2 pr-12 ${
                 formik.touched[id] && formik.errors[id] ? 'border-red-400 focus:ring-red-400' : 'border-gray-200 focus:ring-blue-400'
            }`} />
        <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute top-9 right-3 text-gray-400 hover:text-gray-600">
            {showPassword ? <Eye className="w-5 h-5" /> : <EyeOff className="w-5 h-5" />}
        </button>
        {formik.touched[id] && formik.errors[id] ? (<div className="text-xs text-red-500 mt-1">{formik.errors[id]}</div>) : null}
    </div>
);
 
export default UserPage;
 