import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import './MainLayout.css';

const MainLayout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const toggleSidebar = () => setCollapsed((prev) => !prev);
  const toggleMobileSidebar = () => setMobileOpen((prev) => !prev);

  const role = location.pathname.startsWith('/admin')
    ? 'admin'
    : location.pathname.startsWith('/recruiter')
      ? 'company'
      : location.pathname.startsWith('/organizer')
        ? 'organizer'
        : 'student';

  return (
    <div className="main-layout">
      {mobileOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-md-none"
          style={{ zIndex: 990, backgroundColor: 'var(--hv-backdrop)' }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <Sidebar
        collapsed={collapsed}
        toggleSidebar={toggleSidebar}
        mobileOpen={mobileOpen}
        onNavigate={() => setMobileOpen(false)}
        role={role}
      />

      <div className="main-wrapper">
        <Navbar toggleMobileSidebar={toggleMobileSidebar} role={role} />

        <main className="main-content">
          <div className="main-content-inner">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
