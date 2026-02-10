import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Edit3,
  Search,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  LayoutGrid,
  Link2,
  Users,
  ShieldCheck,
} from "lucide-react";

// --- SERVICES ---
import {
  deleteClientService,
  updateClientService,
  assignRegimeService,
  getRegimesService,
  getAllRegimeClientService,
} from "./services/clientService";

// --- PORTAL MODAL EPURÉ (COPIÉ DE TON HSCODE) ---
const ModalPortal = ({ children, onClose, title }) => {
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/20 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">
            {title}
          </h3>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export function ClientList({ clients = [], loadClients }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("clients");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  // Données techniques
  const [regimes, setRegimes] = useState([]);
  const [allRegimesClients, setAllRegimesClients] = useState([]);
  const [filteredData, setFilteredData] = useState([]);

  // États Modales
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  const [itemSelected, setItemSelected] = useState(null);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [selectedRegimeId, setSelectedRegimeId] = useState("");
  const [updateFormData, setUpdateFormData] = useState({ nomClient: "" });

  // --- CHARGEMENT ---
  const fetchData = async () => {
    try {
      const [resRegimes, resAll] = await Promise.all([
        getRegimesService(),
        getAllRegimeClientService(),
      ]);
      setRegimes(resRegimes || []);
      setAllRegimesClients(resAll || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- FILTRAGE (LOGIQUE HSCODE) ---
  useEffect(() => {
    const s = search.toLowerCase();
    const dataToFilter = activeTab === "clients" ? clients : allRegimesClients;

    const filtered = dataToFilter.filter((item) => {
      if (activeTab === "clients") {
        return (
          item["Nom Client"]?.toLowerCase().includes(s) ||
          item["ID Client"]?.toString().includes(s)
        );
      }
      return (
        item.Nom_Client?.toLowerCase().includes(s) ||
        item.Libelle_Regime_Declaration?.toLowerCase().includes(s)
      );
    });

    setFilteredData(filtered);
    setCurrentPage(1);
  }, [search, clients, allRegimesClients, activeTab]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const currentItems = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  // --- HANDLERS ---
  const handleAssignRegime = async () => {
    if (!selectedClientId || !selectedRegimeId) {
      return toast.error("Veuillez sélectionner un client et un régime");
    }
    try {
      await assignRegimeService(selectedClientId, parseInt(selectedRegimeId));
      toast.success("Régime lié avec succès");
      setShowAssignModal(false);
      fetchData();
    } catch (err) {
      toast.error("Erreur lors de la liaison");
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-4 pb-10 antialiased text-left">
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 px-1">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-slate-400" />
            Portefeuille Clients
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium italic">
            Gestion des entités et des régimes douaniers associés
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="mb-1">
          <TabsList className="bg-slate-100 border border-slate-200 h-10 p-1">
            <TabsTrigger value="clients" className="text-[10px] font-bold uppercase px-6 data-[state=active]:bg-white">
              <Users className="w-3.5 h-3.5 mr-2" /> Clients
            </TabsTrigger>
            <TabsTrigger value="regimes" className="text-[10px] font-bold uppercase px-6 data-[state=active]:bg-white">
              <ShieldCheck className="w-3.5 h-3.5 mr-2" /> Régimes Actifs
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* --- FILTRES (STYLE HSCODE) --- */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white border border-slate-200 p-2 rounded-lg shadow-sm">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            className="w-full pl-10 pr-4 py-2 bg-transparent text-sm placeholder:text-slate-400 focus:outline-none font-medium"
            placeholder="Rechercher un client..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="h-6 w-[1px] bg-slate-200 hidden md:block" />
        <Button
          variant="outline"
          onClick={() => setShowAssignModal(true)}
          className="h-9 px-4 border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm transition-all"
        >
          <Link2 className="w-3.5 h-3.5 mr-2 text-blue-500" /> Lier un régime
        </Button>
      </div>

      {/* --- TABLEAU --- */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-b border-slate-200 uppercase tracking-wider">
              <TableHead className="w-16 text-center text-[10px] font-bold text-slate-500">Id</TableHead>
              <TableHead className="text-[10px] font-bold text-slate-500">Nom du Client</TableHead>
              {activeTab === "regimes" && (
                <TableHead className="text-[10px] font-bold text-slate-500">Régime Assigné</TableHead>
              )}
              <TableHead className="w-32 text-right text-[10px] font-bold text-slate-500 pr-6">Actions</TableHead>
            </TableRow>
          </TableHeader>
          {/* --- TABLEAU --- */}
<TableBody>
  {currentItems.map((item, index) => {
    // On détermine l'ID pour la navigation
    const clientId = activeTab === "clients" ? item["ID Client"] : item.ID_Client;
    
    return (
      <TableRow
        key={index}
        className="border-b border-slate-100 hover:bg-slate-50/80 transition-all duration-150 cursor-pointer"
        onClick={() => navigate(`/constante/client/${clientId}`)}
      >
        <TableCell className="text-center font-mono text-[11px] text-slate-400">
          {activeTab === "clients" ? item["ID Client"] : item.ID_Regime_Client}
        </TableCell>
        <TableCell>
          <span className="text-sm font-semibold text-slate-700 uppercase">
            {activeTab === "clients" ? item["Nom Client"] : item.Nom_Client}
          </span>
        </TableCell>
        
        {activeTab === "regimes" && (
          <TableCell>
            <span className="inline-flex items-center px-2 py-0.5 rounded border border-blue-100 bg-blue-50/50 text-blue-700 text-[10px] font-bold">
              {item.Libelle_Regime_Declaration}
            </span>
          </TableCell>
        )}

        <TableCell className="text-right pr-6">
          <div className="flex justify-end gap-1" onClick={(e) => e.stopPropagation()}> 
            {/* BOUTON UPDATE : CORRIGÉ ICI */}
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-slate-900 hover:bg-slate-200/50"
              onClick={() => {
                const name = activeTab === "clients" ? item["Nom Client"] : item.Nom_Client;
                setItemSelected(item);
                setUpdateFormData({ nomClient: name || "" });
                setShowUpdateModal(true); // Déclenchement forcé
              }}
            >
              <Edit3 className="w-3.5 h-3.5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50"
              onClick={() => {
                setItemSelected(item);
                setShowDeleteModal(true);
              }}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        </TableCell>
      </TableRow>
    );
  })}
</TableBody>

{/* --- MODALE : UPDATE (Vérifie bien que le titre s'affiche) --- */}
{showUpdateModal && (
  <ModalPortal title="Édition du Client" onClose={() => setShowUpdateModal(false)}>
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter">
          Nom de l'entité
        </label>
        <input
          className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm font-semibold focus:ring-1 focus:ring-slate-900 outline-none transition-all"
          value={updateFormData.nomClient}
          onChange={(e) => setUpdateFormData({ nomClient: e.target.value })}
          autoFocus
        />
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
        <Button 
          variant="ghost" 
          className="h-9 px-4 font-semibold text-slate-500" 
          onClick={() => setShowUpdateModal(false)}
        >
          Annuler
        </Button>
        <Button 
          className="h-9 px-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold"
          onClick={async () => {
            try {
              const id = activeTab === "clients" ? itemSelected["ID Client"] : itemSelected.ID_Client;
              await updateClientService(id, updateFormData);
              toast.success("Client mis à jour");
              setShowUpdateModal(false);
              loadClients(); // Recharge la liste
            } catch (e) {
              toast.error("Erreur lors de la mise à jour");
            }
          }}
        >
          Enregistrer
        </Button>
      </div>
    </div>
  </ModalPortal>
)}
        </Table>

        {/* --- PAGINATION (STYLE HSCODE) --- */}
        <div className="px-6 py-4 flex items-center justify-between bg-slate-50/30">
          <div className="flex items-center gap-4">
            <span className="text-xs font-medium text-slate-500 italic">
              {filteredData.length} entités au total
            </span>
            <Select value={rowsPerPage.toString()} onValueChange={(v) => { setRowsPerPage(parseInt(v)); setCurrentPage(1); }}>
              <SelectTrigger className="w-24 h-7 border-none bg-transparent shadow-none font-bold text-slate-600 focus:ring-0 text-[11px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[10, 20, 50].map((v) => (
                  <SelectItem key={v} value={v.toString()} className="text-xs font-medium">{v} lignes</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mr-2">
              Page {currentPage} / {totalPages || 1}
            </div>
            <div className="flex gap-1">
              <Button
                variant="outline" size="icon" className="h-8 w-8 rounded border-slate-200 bg-white"
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline" size="icon" className="h-8 w-8 rounded border-slate-200 bg-white"
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    {/* --- MODALE : LIER RÉGIME (FIXÉ) --- */}
{showAssignModal && (
  <ModalPortal title="Nouvelle Liaison Régime" onClose={() => setShowAssignModal(false)}>
    <div className="space-y-5">
      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase">Sélectionner le Client</label>
        <Select 
          onValueChange={setSelectedClientId} 
          value={selectedClientId}
        >
          <SelectTrigger className="w-full bg-slate-50 border border-slate-200 h-11 font-semibold text-slate-900">
            <SelectValue placeholder="Choisir un client..." />
          </SelectTrigger>
          <SelectContent className="z-10001">
            {clients?.map((c) => (
              <SelectItem key={c["ID Client"]} value={c["ID Client"]?.toString()} className="font-semibold text-xs uppercase">
                {c["Nom Client"]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label className="text-[11px] font-bold text-slate-500 uppercase">Régime Douanier</label>
        <Select 
          onValueChange={(value) => setSelectedRegimeId(value)} 
          value={selectedRegimeId}
        >
          <SelectTrigger className="w-full bg-slate-50 border border-slate-200 h-11 font-semibold text-slate-900">
            {/* Le SelectValue affichera automatiquement le libellé de l'item correspondant à selectedRegimeId */}
            <SelectValue placeholder="Choisir un régime..." />
          </SelectTrigger>
          <SelectContent className="z-[10001]">
            {regimes?.map((r) => {
              // On centralise la définition de l'ID
              const rId = (r.ID_Regime_Declaration || r.ID_Regime || r.id)?.toString();
              return (
                <SelectItem key={rId} value={rId} className="font-semibold text-xs uppercase">
                  {r.Libelle_Regime_Declaration || r.label}
                </SelectItem>
              );
            })}
          </SelectContent>
        </Select>
      </div>

      <Button 
        className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white font-bold uppercase text-[11px] tracking-wider mt-2"
        onClick={handleAssignRegime}
        disabled={!selectedClientId || !selectedRegimeId} // Empêche le clic si vide
      >
        Confirmer l'assignation
      </Button>
    </div>
  </ModalPortal>
)}

      {/* --- MODALE : DELETE --- */}
      {showDeleteModal && (
        <ModalPortal title="Confirmer la suppression" onClose={() => setShowDeleteModal(false)}>
          <div className="space-y-6">
             <div className="flex items-start gap-4">
                <div className="h-10 w-10 bg-red-50 text-red-600 rounded flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <p className="text-sm text-slate-500">
                  Voulez-vous supprimer <span className="font-bold text-slate-900">{activeTab === "clients" ? itemSelected?.["Nom Client"] : itemSelected?.Nom_Client}</span> ?
                </p>
             </div>
             <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <Button variant="ghost" onClick={() => setShowDeleteModal(false)}>Annuler</Button>
                <Button className="bg-red-600 hover:bg-red-700 text-white" onClick={async () => {
                   const id = activeTab === "clients" ? itemSelected["ID Client"] : itemSelected.ID_Regime_Client;
                   await deleteClientService(id);
                   toast.success("Supprimé");
                   setShowDeleteModal(false);
                   loadClients();
                   fetchData();
                }}>Supprimer</Button>
             </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}