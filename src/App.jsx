import { BrowserRouter, Route, Routes } from 'react-router-dom';
import CustomCursor from './components/CustomCursor';
import Header from './components/Header';
import AdminPage from './pages/AdminPage';
import CategoryPage from './pages/CategoryPage';
import ContactPage from './pages/ContactPage';
import HomePage from './pages/HomePage';
import ImprintPage from './pages/ImprintPage';
import WorkPage from './pages/WorkPage';

export default function App() {
  return (
    <BrowserRouter>
      {/* Seamless diagonal drifting checker texture across all pages */}
      <div
        aria-hidden="true"
        className="checker-bg fixed top-0 left-0 w-screen h-screen pointer-events-none z-0"
      />
      <CustomCursor />
      <Header />
      <div className="relative z-10">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/work" element={<WorkPage />} />
          <Route path="/work/:category" element={<CategoryPage />} />
          <Route path="/work/:category/:photo" element={<CategoryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/imprint" element={<ImprintPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
