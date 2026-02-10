import { useEffect, useRef } from "react";
import { menuItems } from "./menus";
import UserSection from "./UserSection";
import Menu from "./MenuItem";

export default function Sidebar({ isOpen, setIsOpen }) {
  const sidebarRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, setIsOpen]);

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        ref={sidebarRef}
        className={`bg-white dark:bg-gray-900 shadow h-screen fixed top-0 left-0 z-40 w-64 
          flex flex-col justify-between3
          transform transition-transform duration-300
          ${isOpen ? "translate-x-0" : "-translate-x-full"}   2H
          lg:translate-x-0`}
      >
        <div className="p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Menu</h2>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {menuItems.map((item, index) => (
            <Menu key={index} item={item} />
          ))}
        </div>
        <UserSection />
      </aside>
    </>
  );
}
