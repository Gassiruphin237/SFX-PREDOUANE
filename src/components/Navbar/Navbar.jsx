import { useState, useEffect } from "react";
import { Menu, Sun, Moon } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export default function Navbar({ toggleSidebar }) {
  const [theme, setTheme] = useState("light"); 
  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme);
    applyTheme(savedTheme);
  }, []);

  const handleThemeChange = (value) => {
    setTheme(value);
    localStorage.setItem("theme", value);
    applyTheme(value);
  };

  const applyTheme = (theme) => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  };

  return (
    <nav className="w-full h-16 bg-white shadow flex items-center justify-between px-4 dark:bg-gray-800">
      <div className="flex items-center gap-3">
        <Button variant="ghost" className="lg:hidden p-2" onClick={toggleSidebar}>
          <Menu className="w-6 h-6 text-gray-700 dark:text-gray-200" />
        </Button>
        <h1 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
         Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-4">
        {/* Sélecteur thème */}
        <Select value={theme} onValueChange={handleThemeChange}>
          <SelectTrigger className="w-32">
            <SelectValue className="flex items-center gap-2">
              {theme === "light" ? (
                <Sun className="w-4 h-4 text-yellow-500" />
              ) : (
                <Moon className="w-4 h-4 text-gray-200" />
              )}
              {theme.charAt(0).toUpperCase() + theme.slice(1)}
            </SelectValue>
          </SelectTrigger>

          <SelectContent>
            <SelectItem value="light" className="flex items-center gap-2">
              <Sun className="w-4 h-4 text-yellow-500" /> Light
            </SelectItem>
            <SelectItem value="dark" className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-gray-200" /> Dark
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </nav>
  );
}
