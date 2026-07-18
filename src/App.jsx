import Navbar from './components/Navbar'
import Hero from './components/Hero'
import UploadSection from './components/UploadSection'

function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Navbar />
      <Hero />
      <UploadSection />
    </div>
  )
}

export default App
