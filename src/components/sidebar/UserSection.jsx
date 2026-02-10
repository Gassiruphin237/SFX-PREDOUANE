import { useState, useEffect } from "react";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import * as Icons from "lucide-react";
import { logOut } from "../pages/login/services/loginService";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
export default function UserSection() {
  const [openMenu, setOpenMenu] = useState(false);
  const [user, setUser] = useState(null);

  const navigate = useNavigate();
 const LogOut = async () => {

    const toastId = toast.loading("Déconnexion en cours...");
    console.log(toastId)
    try {
      await logOut();
      
      toast.success("Déconnecté avec succès", { id: toastId });
    } catch (error) {
      console.error("Erreur backend logout:", error);
      toast.error("Session fermée localement", { id: toastId });
    } finally {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  if (!user) return null;

  // Fonction pour générer les initiales à partir de Nom_Utilisateur
  const getInitials = (name) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="border-t p-4 flex items-center justify-between relative dark:border-gray-700 bg-white dark:bg-gray-900">
      <div className="flex items-center gap-3">
        <Avatar className="h-9 w-9 border">
          {user.image ? (
            <AvatarImage src={user.image} alt={user.Nom_Utilisateur} />
          ) : (
            <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">
              {getInitials(user.Nom_Utilisateur)}
            </AvatarFallback>
          )}
        </Avatar>

        <div className="overflow-hidden">
          <p className="font-semibold text-sm truncate w-32">
            {user.Nom_Utilisateur}
          </p>
          <p className="text-[10px] text-gray-400">
            Membre depuis : {new Date(user.Date_Creation).toLocaleDateString()}
          </p>
        </div>
      </div>

      <button
        onClick={() => setOpenMenu(!openMenu)}
        className="p-1 hover:bg-gray-100 rounded-full transition-colors"
      >
        <Icons.MoreVertical className="w-5 h-5 text-gray-400" />
      </button>

      {openMenu && (
        <div className="absolute right-4 bottom-16 bg-white dark:bg-gray-800 shadow-xl border border-gray-100 dark:border-gray-700 rounded-lg w-48 py-2 z-50 animate-in fade-in slide-in-from-bottom-2">
          <div className="px-4 py-2 border-bottom mb-1">
            <p className="text-[10px] text-gray-400">ID: #{user.id}</p>
          </div>

          <button className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors">
            <Icons.User className="w-4 h-4" /> Profil
          </button>

          <hr className="my-1 border-gray-100 dark:border-gray-700" />

          <button
            className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm transition-colors"
            onClick={() => {
              LogOut()
            }}
          >
            <Icons.LogOut className="w-4 h-4" /> Déconnexion
          </button>
        </div>
      )}
    </div>
  );
}