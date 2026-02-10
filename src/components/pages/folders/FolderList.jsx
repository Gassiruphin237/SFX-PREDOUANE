import { useEffect, useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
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
import {
  FileText,
  ChevronLeft,
  ChevronRight,
  Search,
  Hash,
  Clock,
  MapPin,
  Plus,
  Eye,
  FolderArchive,
  Loader2,
  LayoutGrid,
} from "lucide-react";
import folderService from "./services/folderServices";
import { CreateFolderModal } from "./CreateFolderModal";

export function FolderList() {
  const navigate = useNavigate();

  // --- ÉTATS ---
  const [dossiers, setDossiers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // --- CHARGEMENT DES DONNÉES ---
  useEffect(() => {
    const fetchDossiers = async () => {
      try {
        setLoading(true);
        const response = await folderService.getAllFolders();
        if (response.success) {
          setDossiers(response.data);
        }
      } catch (error) {
        console.error("Erreur:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDossiers();
  }, []);

  // --- FILTRAGE ---
  const filteredData = useMemo(() => {
    const s = search.toLowerCase();
    return dossiers.filter(
      (item) =>
        item.No_Dossier?.toLowerCase().includes(s) ||
        item.Nom_Client?.toLowerCase().includes(s) ||
        item.Libelle_Etape_Actuelle?.toLowerCase().includes(s) ||
        item.No_OT?.toLowerCase().includes(s)
    );
  }, [search, dossiers]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const currentItems = useMemo(() => {
    const start = (currentPage - 1) * rowsPerPage;
    return filteredData.slice(start, start + rowsPerPage);
  }, [filteredData, currentPage, rowsPerPage]);

  // --- HELPERS STYLE ---
  const getStatusColor = (statut) => {
    const s = statut?.toLowerCase() || "";
    if (s.includes("clôturé") || s.includes("termine"))
      return "bg-emerald-50 text-emerald-700 border-emerald-100";
    if (s.includes("annulé") || s.includes("bloqué"))
      return "bg-red-50 text-red-600 border-red-100";
    if (s.includes("cours"))
      return "bg-blue-50 text-blue-700 border-blue-100";
    return "bg-slate-50 text-slate-500 border-slate-200";
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-4 pb-10 antialiased text-left animate-in fade-in duration-500">
      
      {/* --- HEADER (STYLE HSCODE) --- */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 px-1">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-slate-400" />
            Opérations Transit
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium italic">
            Suivi des dossiers et flux logistiques
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsModalOpen(true)}
            className="h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-sm transition-all"
          >
            <Plus className="w-4 h-4 mr-2" /> Nouveau Dossier
          </Button>
          <CreateFolderModal
            open={isModalOpen}
            onOpenChange={setIsModalOpen}
            onSuccess={() => window.location.reload()}
          />
        </div>
      </div>

      {/* --- RECHERCHE ET FILTRES (STYLE HSCODE) --- */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white border border-slate-200 p-2 rounded-lg shadow-sm">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
          <input
            className="w-full pl-10 pr-4 py-2 bg-transparent text-sm placeholder:text-slate-400 focus:outline-none font-medium"
            placeholder="Rechercher par N° Dossier, Client, OT..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="h-6 w-[1px] bg-slate-200 hidden md:block" />
        <div className="flex items-center gap-3 px-2">
          <Select
            value={rowsPerPage.toString()}
            onValueChange={(v) => {
              setRowsPerPage(parseInt(v));
              setCurrentPage(1);
            }}
          >
            <SelectTrigger className="w-32 h-8 border-none bg-transparent shadow-none font-semibold text-slate-600 focus:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["10", "20", "50"].map((v) => (
                <SelectItem key={v} value={v} className="text-xs font-medium">
                  {v} par page
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* --- TABLEAU (STYLE HSCODE) --- */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50/50">
              <TableRow className="border-b border-slate-200 uppercase tracking-wider">
                <TableHead className="w-16 text-center text-[10px] font-bold text-slate-500">ID</TableHead>
                <TableHead className="w-48 text-[10px] font-bold text-slate-500">Référence Dossier</TableHead>
                <TableHead className="text-[10px] font-bold text-slate-500">Client / Logistique</TableHead>
                <TableHead className="text-[10px] font-bold text-slate-500">Étape Actuelle</TableHead>
                <TableHead className="w-24 text-right text-[10px] font-bold text-slate-500 pr-6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-20">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="w-6 h-6 text-slate-300 animate-spin" />
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Chargement...</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : currentItems.length > 0 ? (
                currentItems.map((dossier, index) => (
                  <TableRow
                    key={dossier.ID_Dossier}
                    className="border-b border-slate-100 hover:bg-slate-50/80 transition-all cursor-pointer"
                    onClick={() => navigate(`/dossiers/${dossier.ID_Dossier}`)}
                  >
                    <TableCell className="text-center font-mono text-[11px] text-slate-400">
                      {((currentPage - 1) * rowsPerPage + index + 1)}
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="inline-flex items-center w-fit px-2 py-0.5 rounded border border-blue-100 bg-blue-50/50 text-blue-700 text-xs font-bold font-mono">
                          {dossier.No_Dossier}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-1 uppercase">
                          OT: <span className="text-slate-600">{dossier.No_OT || '---'}</span>
                        </span>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="space-y-1">
                        <p className="text-sm font-semibold text-slate-700 uppercase leading-tight">
                          {dossier.Nom_Client}
                        </p>
                        <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 uppercase">
                          <span className="text-slate-500">{dossier.Libelle_Sens_Trafic}</span>
                          <span className="text-slate-300">•</span>
                          <span className="text-blue-600/70">{dossier.Libelle_Mode_Transport}</span>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <div className={`h-1.5 w-1.5 rounded-full ${dossier.Retard_Etape_Actuelle > 0 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-emerald-500'}`} />
                          <span className="text-[11px] font-bold text-slate-700 uppercase truncate max-w-[180px]">
                            {dossier.Libelle_Etape_Actuelle || 'En attente'}
                          </span>
                        </div>
                        <span className={`w-fit px-2 py-0.5 rounded border text-[9px] font-bold uppercase ${getStatusColor(dossier.Libelle_Statut_Dossier)}`}>
                          {dossier.Libelle_Statut_Dossier}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="text-right pr-6" onClick={(e) => e.stopPropagation()}>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-slate-400 hover:text-blue-600 hover:bg-blue-50"
                        onClick={() => navigate(`/dossiers/${dossier.ID_Dossier}`)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-20 text-slate-400">
                    <FolderArchive className="w-10 h-10 mx-auto mb-2 opacity-20" />
                    <p className="text-[10px] font-bold uppercase tracking-widest">Aucun dossier trouvé</p>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* --- PAGINATION (STYLE HSCODE) --- */}
        <div className="px-6 py-4 flex items-center justify-between bg-slate-50/30 border-t border-slate-100">
          <span className="text-xs font-medium text-slate-500 italic">
            Total : {filteredData.length} dossiers actifs
          </span>
          <div className="flex items-center gap-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mr-2">
              Page {currentPage} / {totalPages || 1}
            </div>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded border-slate-200 bg-white shadow-sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded border-slate-200 bg-white shadow-sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}