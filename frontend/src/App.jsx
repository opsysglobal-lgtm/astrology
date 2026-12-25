import { BrowserRouter, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ChatbotWidget from './components/ChatbotWidget';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import Contact from './pages/Contact';
import KundliResult from './pages/KundliResult';
import AdminLogin from './admin/AdminLogin';
import AdminDashboard from './admin/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <div className="flex min-h-screen flex-col bg-[#fffaf3] text-[#251418]">
        <Navbar />

        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/kundli/:reportToken" element={<KundliResult />} />
            <Route
              path="/admin/login"
              element={
                <div className="mx-auto max-w-5xl px-6 py-12">
                  <AdminLogin />
                </div>
              }
            />
            <Route
              path="/admin/dashboard"
              element={
                <div className="mx-auto max-w-5xl px-6 py-10">
                  <ProtectedRoute>
                    <AdminDashboard />
                  </ProtectedRoute>
                </div>
              }
            />
          </Routes>
        </main>

        <Footer />
        <ChatbotWidget />
      </div>
    </BrowserRouter>
  );
}

export default App;
