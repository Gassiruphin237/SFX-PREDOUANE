import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import { createConversionService, getConversions } from "./services/conversionService";
import { useNavigate } from "react-router-dom";

const ModalPortal = ({ children, onClose, title }) => {
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/20 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <h3 className="text-sm font-semibold text-slate-900 uppercase tracking-wider">{title}</h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>,
    document.body
  );
};

export function Conversion() {
  const [conversions, setConversions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDate, setNewDate] = useState("");
  const navigate = useNavigate();
  // --- CHARGEMENT ---
  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getConversions();
      setConversions(data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // --- ACTIONS ---
  const handleCreate = async () => {
    if (!newDate) return toast.error("Veuillez sélectionner une date");

    try {
      // On force l'envoi des champs numériques attendus par tes triggers
      await createConversionService({
        dateConversion: newDate,
        entite: 1,  // Valeur par défaut pour l'entité
        session: 0  // Valeur par défaut pour la session
      });

      toast.success("Conversion enregistrée en base de données");
      setShowAddModal(false);
      setNewDate("");
      loadData();
    } catch (e) {
      toast.error(e.message);
    }
  };

  // --- FILTRE & PAGINATION ---
  const filteredData = conversions.filter((c) =>
    c.dateConversion?.includes(search)
  );

  const totalPages = Math.ceil(filteredData.length / rowsPerPage);
  const currentRows = filteredData.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className="max-w-[1600px] mx-auto space-y-4 pb-10 antialiased p-4">

      <div className="flex flex-col md:flex-row justify-between items-end gap-4 px-1">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-slate-400" />
            Mes Conversions
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium italic">Historique et gestion des taux de conversion</p>
        </div>

        <Button
          onClick={() => setShowAddModal(true)}
          className="h-9 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-sm transition-all"
        >
          <Plus className="w-4 h-4 mr-2" /> Nouvelle Conversion
        </Button>
      </div>

      <div className="flex flex-col md:flex-row items-center gap-4 bg-white border border-slate-200 p-2 rounded-lg shadow-sm">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
          <input
            className="w-full pl-10 pr-4 py-2 bg-transparent text-sm placeholder:text-slate-400 focus:outline-none font-medium"
            placeholder="Rechercher par date (AAAA-MM-JJ)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="h-6 w-[1px] bg-slate-200 hidden md:block" />
        <div className="flex items-center gap-3 px-2">
          <Select value={rowsPerPage.toString()} onValueChange={(v) => { setRowsPerPage(parseInt(v)); setCurrentPage(1); }}>
            <SelectTrigger className="w-40 h-8 border-none bg-transparent shadow-none font-semibold text-slate-600 focus:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[10, 20, 50].map((v) => (
                <SelectItem key={v} value={v.toString()} className="text-xs font-medium">{v} par page</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-b border-slate-200 hover:bg-transparent uppercase tracking-wider">
              <TableHead className="text-[10px] font-bold text-slate-500 px-6">Date Convertion</TableHead>
              <TableHead className="text-[10px] font-bold text-slate-500">Créé le</TableHead>
              <TableHead className="text-[10px] font-bold text-slate-500 text-right pr-6 uppercase">Statut</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow><TableCell colSpan={3} className="text-center py-10">Chargement...</TableCell></TableRow>
            ) : currentRows.map((row) => (
              <TableRow
                key={row.id}
                className="border-b border-slate-100 hover:bg-slate-50/80 cursor-pointer transition-all"
                onClick={() => navigate(`/conversions/${row.id}`)}
              >
                <TableCell className="px-6">
                  <span className="text-sm font-bold text-slate-900 hover:underline decoration-slate-400 underline-offset-4">
                    {new Date(row.dateConversion).toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </span>
                </TableCell>
                <TableCell className="text-xs text-slate-500 font-medium">
                  {new Date(row.dateCreation).toLocaleString('fr-FR')}
                </TableCell>
                <TableCell className="text-right pr-6">
                  <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded font-bold border border-emerald-100 uppercase">
                    Actif
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="px-6 py-4 flex items-center justify-between bg-slate-50/30">
          <span className="text-xs font-medium text-slate-500 italic">Affichage de {currentRows.length} sur {filteredData.length}</span>
          <div className="flex items-center gap-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mr-2">Page {currentPage} / {totalPages || 1}</div>
            <div className="flex gap-1">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(p => p - 1)} disabled={currentPage === 1}><ChevronLeft className="w-4 h-4" /></Button>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setCurrentPage(p => p + 1)} disabled={currentPage === totalPages || totalPages === 0}><ChevronRight className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>
      </div>

      {showAddModal && (
        <ModalPortal title="Nouveau Convertion" onClose={() => setShowAddModal(false)}>
          <div className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter">Date de conversion*</label>
              <input
                type="date"
                className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm font-semibold focus:ring-1 focus:ring-slate-900 outline-none transition-all"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <Button variant="ghost" className="h-10 px-4 font-semibold text-slate-500" onClick={() => setShowAddModal(false)}>Annuler</Button>
              <Button className="h-10 px-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold shadow-md" onClick={handleCreate}>Créer</Button>
            </div>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}