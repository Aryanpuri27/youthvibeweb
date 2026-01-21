import { useState } from "react";
import { Toaster } from "react-hot-toast";
import AdminLayout from "./admin/AdminLayout";
import DashboardOverview from "./admin/DashboardOverview";
import TeamsManagement from "./admin/TeamsManagement";
import EventsManagement from "./admin/EventsManagement";
import PaymentsManagement from "./admin/PaymentsManagement";
import AnnouncementsManagement from "./admin/AnnouncementsManagement";
import JudgesAndScores from "./admin/JudgesAndScores";
import ReportsAnalytics from "./admin/ReportsAnalytics";
import AdminSettings from "./admin/AdminSettings";

const AdminDashboard = () => {
  const [currentPage, setCurrentPage] = useState("dashboard");

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardOverview />;
      case "teams":
        return <TeamsManagement />;
      case "events":
        return <EventsManagement />;
      case "payments":
        return <PaymentsManagement />;
      case "announcements":
        return <AnnouncementsManagement />;
      case "judges":
        return <JudgesAndScores />;
      case "reports":
        return <ReportsAnalytics />;
      case "settings":
        return <AdminSettings />;
      default:
        return <DashboardOverview />;
    }
  };

  return (
    <>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#222123",
            color: "#faeade",
            fontFamily: "Antonio, sans-serif",
          },
          success: {
            iconTheme: {
              primary: "#e3a458",
              secondary: "#222123",
            },
          },
          error: {
            iconTheme: {
              primary: "#a02128",
              secondary: "#faeade",
            },
          },
        }}
      />
      <AdminLayout currentPage={currentPage} onPageChange={setCurrentPage}>
        {renderPage()}
      </AdminLayout>
    </>
  );
};

export default AdminDashboard;
