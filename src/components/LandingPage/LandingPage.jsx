import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, BarChart3, Calendar, CreditCard, Globe, Globe2, MessageSquare, Rotate3D, Shield, Smartphone, Sparkles, Star, User, Users } from 'lucide-react';
import exportImage from '../../assets/icon.png'

 
const LandingPage = () => {
    const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        delayChildren: 0.3,
        staggerChildren: 0.2
      }
    }
  };

  return (
    <>
    <div className='relative bg-black min-h-screen flex item-center justify-center overflow-hidden'>
        <div className='absolute inset-0 bg-gradient-br from-violet-50 via-blue-50 to-purple-50'>
            <div className='inset-0 absolute'>
              <motion.div
                className='absolute top-20 left-10 w-72 h-72 bg-gradient-to-r from-purple-400 to-pink-400  rounded-full opacity-20'
                animate={{ scale: [1, 1.2, 1], x:[0, 30, 0], y:[0, -20, 0] }} 
                transition={{ duration: 8, repeat: Infinity, repeatType: "reverse" }}
              />
              <motion.div
                className='absolute bottom-20 right-10 w-72 h-72 bg-blue-400  rounded-full opacity-20'
                animate={{ scale: [1, 1, 1], x:[0, -40, 0], y:[0, 20, 0] }} 
                transition={{ duration: 10, repeat: Infinity, repeatType: "reverse" }}
              />
              <motion.div 
                className='absolute top-1/2 left-1/2 w-64 h-64 bg-gradient-to-r from-yellow-400 to-red-400 rounded-full opacity-20'
                animate={{rotate:[0,360]}}
                transition={{duration:20, repeat:Infinity, ease:"linear"}}
              />             
            </div>
            <div className='relative top-24 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center'>
                <motion.div variants={containerVariants} initial="hidden" animate="visible" className='space-y-8'>
                
                    
                     <h1 className='text-7xl lg:text-6xl font-bold text-white leading-tight flex items-center justify-center'>
                      
                      <img src={exportImage} alt="WeHopp Logo" className='w-16 h-16 mr-4'/>
                      We<span className='text-pink-600'>Hopp</span>
                     </h1>
                  
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm border border-violet-200 rounded-full text-violet-700 text-sm font-medium">
                      <Star className="w-4 h-4 text-violet-500" />
                              Join thousands of event creators
                  </div>
                  <h1 className='text-4xl lg:text-5xl font-bold text-white leading-tight'>
                    Create {' '}
                    <span className="bg-gradient-to-r from-pink-400 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                      Unforgettable 
                    </span>
                    <br/>
                    Events
                  </h1>
              <p className="text-lg md:text-xl text-white leading-relaxed">
                  Born from the vision of making extraordinary events accessible to everyone, <br/>
                  WeHopp bridges the gap between ambitious event creators and eager participants.
              </p>
                  <div className='flex flex-col sm:flex-row gap-4 justify-center items-center'>
                       <Link 
                          to="/organizer-login" 
                          className="flex item-center justify-center bg-pink-500
                          hover:bg-purple-700  px-8 py-3 text-lg font-medium shadow-xl hover:shadow-2xl 
                          transition-all duration-300 group rounded-lg"
                        >
                          <Calendar className='w-5 h-5 mr-2'/>
                          Create your Event
                          <ArrowRight className='w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform' />
                        </Link>
                        <Link
                          to="/login"
                          className='border-violet-200 text-violet-700 hover:bg-violet-50 hover:border-pink-300 hover:text-pink-700
                          px-8 py-3 text-lg font-medium backdrop-blur-sm bg-white/80 flex items-center justify-center
                          rounded-lg'
                        >
                        <User className='w-5 h-5 mr-2'/>
                        Explore Events
                        </Link>
                  </div>
                </motion.div>
            </div>
            <motion.div
              className="absolute bottom-20 left-20 hidden lg:block"
              animate={{
                y: [0, -10, 0],
                rotate: [0, -5, 0]
              }}
              transition={{duration: 6, repeat: Infinity, repeatType: "reverse"}}
            >
              <div className="w-20 h-20 bg-gradient-to-r from-pink-500 to-purple-500 rounded-3xl flex items-center justify-center shadow-xl ">
                <Calendar className="w-10 h-10 " />
              </div>
            </motion.div>
            <motion.div
        className="absolute top-20 right-20 hidden lg:block"
        animate={{
          y: [0, -10, 0],
          rotate: [0, 5, 0]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          repeatType: "reverse"
        }}
      >
        <div className="w-16 h-16 bg-gradient-to-r from-violet-500 to-blue-500 rounded-2xl flex items-center justify-center shadow-xl">
          <Sparkles className="w-8 h-8 " />
        </div>
      </motion.div>
        </div>
    
    </div>      
    </>
  );
};
 
export default LandingPage;