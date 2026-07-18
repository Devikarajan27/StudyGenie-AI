function Navbar() {
  return (
    <nav className="w-full px-6 py-4 flex items-center justify-between bg-white/10 backdrop-blur-md fixed top-0 left-0 right-0 z-50">
      <div className="flex items-center gap-2">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
          <span className="text-white font-bold text-xl">S</span>
        </div>
        <span className="text-white font-semibold text-xl">StudyGenie AI</span>
      </div>
      <button className="px-6 py-2.5 bg-white text-purple-900 font-semibold rounded-full hover:bg-purple-50 transition-colors duration-200">
        Get Started
      </button>
    </nav>
  )
}

export default Navbar
