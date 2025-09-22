import React from 'react'
import { Link } from 'react-router-dom'

function NavBar2() {
  return (
        <header className="fixed top-0 left-0 right-0 z-30 px-4 sm:px-6 lg:px-8 pt-4">
        <div className="max-w-6xl mx-auto">
            <div className="relative h-14 flex items-center justify-between px-4 sm:px-6 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 shadow-sm">
                

                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2">
                        <Link to="/" className="flex items-center gap-2">
                            <div className="h-8 w-8 rounded-xl bg-white/10 ring-1 ring-white/10 flex items-center justify-center">
                                <Box className="h-5 w-5 text-white" />
                            </div>
                            <span className="hidden sm:block text-sm font-semibold text-white">WeHopp</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    </header>
  )
}

export default NavBar2