import { useState } from "react";
import { useLocation, Link } from "react-router-dom";
import * as Icons from "lucide-react";

export default function Menu({ item }) {
  const location = useLocation();

  const isActive = location.pathname === item.path;

  const childActive = item.children?.some(
    (child) => child.path === location.pathname
  );

  const [open, setOpen] = useState(childActive || false);

  const Icon = Icons[item.icon];

  return (
    <div>
      <div
        onClick={() => item.children && setOpen(!open)}
        className={`w-full flex items-center justify-between px-3 py-2 rounded cursor-pointer
          hover:bg-gray-100 dark:hover:bg-gray-800
          ${isActive || childActive ? "bg-gray-200 dark:bg-gray-700 font-semibold" : ""}
        `}
      >
        <div className="flex items-center gap-3">
          <Icon className="w-5 h-5" />
          <Link to={item.path}>{item.title}</Link>
        </div>

        {item.children && (
          <Icons.ChevronDown
            className={`w-4 h-4 transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </div>
      {item.children && open && (
        <div className="ml-9 mt-1 flex flex-col gap-1 cursor-pointer">
          {item.children.map((child, i) => {
            const ChildIcon = Icons[child.icon];
            const isChildActive = location.pathname === child.path;

            return (
              <Link
                key={i}
                to={child.path}
                className={`flex items-center gap-2 text-sm px-2 py-3 rounded
                  hover:bg-gray-100 dark:hover:bg-gray-800
                  ${isChildActive ? "bg-gray-200 dark:bg-gray-700 font-semibold" : ""}
                `}
              >
                {ChildIcon && <ChildIcon className="w-4 h-4" />}
                {child.title}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
