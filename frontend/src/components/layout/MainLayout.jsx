import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "./Sidebar";
import Header from "./Header";


export default function MainLayout() {

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  return (
    <div className="min-h-screen bg-[#080f1e]">

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="min-h-screen lg:ml-72">

        <Header
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="page-container p-4 sm:p-6 lg:p-8">

          <Outlet />

        </main>

        <footer className="px-6 py-5 text-center
          text-xs leading-relaxed text-slate-500">

          WinterShield AI · Team WinterByte

          <br />

          Forecast-based decision support.
          Not a guarantee of activity safety.

        </footer>

      </div>

    </div>
  );
}