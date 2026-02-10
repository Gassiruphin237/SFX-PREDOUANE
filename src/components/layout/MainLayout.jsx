import { Outlet } from "react-router-dom";
import { useState } from "react";
import Sidebar from "../sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

export default function MainLayout() {
  const [sideOpen, setSideOpen] = useState(false);

  return (
    <div className="flex">
      <Sidebar isOpen={sideOpen} setIsOpen={setSideOpen} />
      <div className="flex-1 lg:ml-64">
        <Navbar toggleSidebar={() => setSideOpen(!sideOpen)} />
        <div className="p-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
