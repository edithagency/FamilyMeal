import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './store'
import BottomNav from './components/BottomNav'
import Dashboard from './pages/Dashboard'
import Presences from './pages/Presences'
import Plan from './pages/Plan'
import Courses from './pages/Courses'
import Notifications from './pages/Notifications'
import Settings from './pages/Settings'

function Layout() {
  return (
    <div className="flex flex-col min-h-svh bg-[#f9fafb]">
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/presences" element={<Presences />} />
          <Route path="/plan" element={<Plan />} />
          <Route path="/courses" element={<Courses />} />
          <Route path="/notifs" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </main>
      <BottomNav />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <Layout />
      </AppProvider>
    </BrowserRouter>
  )
}
