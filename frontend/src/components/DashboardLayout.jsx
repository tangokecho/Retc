import Sidebar from "./Sidebar";

const DashboardLayout = ({ children, title, subtitle }) => {
  return (
    <div className="dashboard-layout">
      <Sidebar />
      <main className="main-content">
        {(title || subtitle) && (
          <div className="mb-8">
            {title && <h1 className="font-heading text-3xl font-black tracking-tight">{title}</h1>}
            {subtitle && <p className="text-gray-400 mt-2">{subtitle}</p>}
          </div>
        )}
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
