import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import * as XLSX from "xlsx";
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
  Edit3,
  Search,
  Trash2,
  FileDown,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  AlertTriangle,
  Upload,
  Hash,
  LayoutGrid,
} from "lucide-react";

import {
  deleteHsCodeService,
  updateHsCodeService,
  importHsCodesService,
} from "./services/hscodeServices";
import { toast } from "sonner";
import { fixEncoding } from "@/lib/solve-charset-bug";

// --- PORTAL MODAL EPURÉ ---
const ModalPortal = ({ children, onClose, title }) => {
  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/20 backdrop-blur-[2px] p-4 animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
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

export function HsCodeList({ hsCodes, loadHsCodes }) {
  const [search, setSearch] = useState("");
  const [filteredCodes, setFilteredCodes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [codeToDelete, setCodeToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [codeToUpdate, setCodeToUpdate] = useState(null);
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [updateFormData, setUpdateFormData] = useState({ hsCode: "", libelleHsCode: "" });
  const [previewData, setPreviewData] = useState([]);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [importing, setImporting] = useState(false);

  useEffect(() => {
    const filtered = hsCodes.filter((item) => {
      const s = search.toLowerCase();
      return (
        item["HS_Code"]?.toLowerCase().includes(s) ||
        item["Libelle_HS_Code"]?.toLowerCase().includes(s)
      );
    });
    setFilteredCodes(filtered);
    setCurrentPage(1);
  }, [search, hsCodes]);

  const totalPages = Math.ceil(filteredCodes.length / rowsPerPage);
  const currentCodes = filteredCodes.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);

  const handleImportExcel = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const ws = wb.Sheets[wb.SheetNames[0]];
        const rawData = XLSX.utils.sheet_to_json(ws);
        const formattedData = rawData
          .map((row) => ({
            hsCode: (row.HS_CODE || row.CODE || row.hsCode)?.toString().trim(),
            libelleHsCode: fixEncoding((row.LIBELLE || row.DESCRIPTION || row.libelleHsCode)?.toString().trim()),
          }))
          .filter((item) => item.hsCode && item.libelleHsCode)
          .map((item) => ({
            ...item,
            exists: hsCodes.some((h) => h["HS_Code"].toString() === item.hsCode.toString()),
          }));
        setPreviewData(formattedData);
        setShowPreviewModal(true);
      } catch (error) { toast.error("Erreur Excel"); }
    };
    reader.readAsArrayBuffer(file);
    e.target.value = null;
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-4 pb-10 antialiased">
      {/* --- HEADER --- */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4 px-1">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <LayoutGrid className="w-5 h-5 text-slate-400" />
            Nomenclature Douanière
          </h1>
          <p className="text-xs text-slate-500 mt-1 font-medium italic">Gestion des codes du Système Harmonisé</p>
        </div>
        
        <div className="flex items-center gap-2">
          <input type="file" id="import-hs" accept=".xlsx, .xls" onChange={handleImportExcel} className="hidden" />
          <Button
            variant="outline"
            onClick={() => document.getElementById("import-hs").click()}
            className="h-9 px-4 border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold shadow-sm transition-all"
          >
            <Upload className="w-3.5 h-3.5 mr-2 text-slate-500" /> Importer
          </Button>
        </div>
      </div>

      {/* --- FILTRES --- */}
      <div className="flex flex-col md:flex-row items-center gap-4 bg-white border border-slate-200 p-2 rounded-lg shadow-sm">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-slate-600 transition-colors" />
          <input
            className="w-full pl-10 pr-4 py-2 bg-transparent text-sm placeholder:text-slate-400 focus:outline-none font-medium"
            placeholder="Rechercher par code ou description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="h-6 w-[1px] bg-slate-200 hidden md:block" />
        <div className="flex items-center gap-3 px-2">
          <Select value={rowsPerPage.toString()} onValueChange={(v) => { setRowsPerPage(parseInt(v)); setCurrentPage(1); }}>
            <SelectTrigger className="w-32 h-8 border-none bg-transparent shadow-none font-semibold text-slate-600 focus:ring-0">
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

      {/* --- TABLEAU --- */}
      <div className="bg-white border border-slate-200 rounded-lg shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-slate-50/50">
            <TableRow className="border-b border-slate-200 hover:bg-transparent uppercase tracking-wider">
              <TableHead className="w-16 text-center text-[10px] font-bold text-slate-500">Id</TableHead>
              <TableHead className="w-40 text-[10px] font-bold text-slate-500">Code HS</TableHead>
              <TableHead className="text-[10px] font-bold text-slate-500">Libellé officiel</TableHead>
              <TableHead className="w-32 text-right text-[10px] font-bold text-slate-500 pr-6 uppercase">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {currentCodes.map((item, index) => (
              <TableRow key={item["ID_HS_Code"]} className="border-b border-slate-100 hover:bg-slate-50/80 transition-all duration-150">
                <TableCell className="text-center font-mono text-[11px] text-slate-400">
                  {((currentPage - 1) * rowsPerPage + index + 1)}
                </TableCell>
                <TableCell>
                  <span className="inline-flex items-center px-2 py-0.5 rounded border border-blue-100 bg-blue-50/50 text-blue-700 text-xs font-bold font-mono">
                    {item["HS_Code"]}
                  </span>
                </TableCell>
                <TableCell>
                  <p className="text-sm font-medium text-slate-700 max-w-2xl truncate">
                    {item["Libelle_HS_Code"]}
                  </p>
                </TableCell>
                <TableCell className="text-right pr-6">
                  <div className="flex justify-end gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-slate-900 hover:bg-slate-200/50 transition-colors"
                      onClick={() => {
                        setCodeToUpdate(item);
                        setUpdateFormData({ hsCode: item["HS_Code"], libelleHsCode: item["Libelle_HS_Code"] });
                        setShowUpdateModal(true);
                      }}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                      onClick={() => { setCodeToDelete(item); setShowDeleteModal(true); }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {/* --- PAGINATION --- */}
        <div className="px-6 py-4 flex items-center justify-between bg-slate-50/30">
          <span className="text-xs font-medium text-slate-500 italic">
            Affichage de {currentCodes.length} sur {filteredCodes.length} enregistrements
          </span>
          <div className="flex items-center gap-4">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mr-2">
              Page {currentPage} / {totalPages || 1}
            </div>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded border-slate-200 bg-white"
                onClick={() => setCurrentPage((p) => p - 1)}
                disabled={currentPage === 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 rounded border-slate-200 bg-white"
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage === totalPages || totalPages === 0}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* --- MODALE SUPPRESSION --- */}
      {showDeleteModal && (
        <ModalPortal title="Confirmation de suppression" onClose={() => setShowDeleteModal(false)}>
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="h-10 w-10 bg-red-50 text-red-600 rounded flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Supprimer définitivement ?</p>
                <p className="text-sm text-slate-500 mt-1">
                  Vous êtes sur le point de retirer le code <span className="text-slate-900 font-bold">{codeToDelete?.["HS_Code"]}</span> de la nomenclature.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <Button variant="ghost" className="h-9 px-4 font-semibold text-slate-500" onClick={() => setShowDeleteModal(false)}>Annuler</Button>
              <Button className="h-9 px-4 bg-red-600 hover:bg-red-700 text-white font-semibold shadow-sm" onClick={async () => {
                await deleteHsCodeService(codeToDelete["ID_HS_Code"]);
                toast.success("Supprimé");
                setShowDeleteModal(false);
                loadHsCodes();
              }}>Supprimer</Button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* --- MODALE UPDATE --- */}
      {showUpdateModal && (
        <ModalPortal title="Éditer la nomenclature" onClose={() => setShowUpdateModal(false)}>
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter">Référence Code HS</label>
                <input
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm font-semibold focus:ring-1 focus:ring-slate-900 outline-none transition-all"
                  value={updateFormData.hsCode}
                  onChange={(e) => setUpdateFormData({ ...updateFormData, hsCode: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter">Libellé de la marchandise</label>
                <textarea
                  rows={4}
                  className="w-full bg-slate-50 border border-slate-200 rounded px-3 py-2 text-sm font-medium focus:ring-1 focus:ring-slate-900 outline-none transition-all resize-none"
                  value={updateFormData.libelleHsCode}
                  onChange={(e) => setUpdateFormData({ ...updateFormData, libelleHsCode: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
              <Button variant="ghost" className="h-9 px-4 font-semibold text-slate-500" onClick={() => setShowUpdateModal(false)}>Annuler</Button>
              <Button className="h-9 px-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold" onClick={async () => {
                 await updateHsCodeService(codeToUpdate["ID_HS_Code"], updateFormData);
                 toast.success("Mis à jour");
                 setShowUpdateModal(false);
                 loadHsCodes();
              }}>Enregistrer</Button>
            </div>
          </div>
        </ModalPortal>
      )}

      {/* --- MODALE IMPORT (Simplifiée) --- */}
      {showPreviewModal && (
        <ModalPortal title="Aperçu avant importation" onClose={() => setShowPreviewModal(false)}>
           <div className="space-y-4">
              <div className="max-h-[300px] overflow-auto rounded border border-slate-200 bg-slate-50/50">
                 <Table>
                    <TableHeader className="bg-white sticky top-0">
                       <TableRow className="h-8">
                          <TableHead className="text-[10px] font-bold px-4">Code</TableHead>
                          <TableHead className="text-[10px] font-bold">Status</TableHead>
                       </TableRow>
                    </TableHeader>
                    <TableBody>
                       {previewData.slice(0, 50).map((row, idx) => (
                          <TableRow key={idx} className="h-8">
                             <TableCell className="text-xs font-mono px-4">{row.hsCode}</TableCell>
                             <TableCell>
                                {row.exists ? 
                                   <span className="text-[9px] font-bold text-red-500 uppercase px-1.5 py-0.5 bg-red-50 rounded italic">Existant</span> : 
                                   <span className="text-[9px] font-bold text-emerald-600 uppercase px-1.5 py-0.5 bg-emerald-50 rounded italic">Nouveau</span>
                                }
                             </TableCell>
                          </TableRow>
                       ))}
                    </TableBody>
                 </Table>
              </div>
              <p className="text-[10px] text-slate-400 font-medium italic">* Affichage des 50 premières lignes...</p>
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
                 <Button variant="ghost" className="h-9 px-4 font-semibold text-slate-500" onClick={() => setShowPreviewModal(false)}>Annuler</Button>
                 <Button 
                    className="h-9 px-6 bg-blue-600 hover:bg-blue-700 text-white font-bold"
                    onClick={async () => {
                        const onlyNew = previewData.filter((p) => !p.exists);
                        setImporting(true);
                        try {
                           await importHsCodesService(onlyNew);
                           toast.success("Importation terminée");
                           setShowPreviewModal(false);
                           loadHsCodes();
                        } catch(e) { toast.error("Erreur import"); }
                        finally { setImporting(false); }
                    }}
                 >
                    {importing ? "Traitement..." : `Importer ${previewData.filter(p => !p.exists).length} codes`}
                 </Button>
              </div>
           </div>
        </ModalPortal>
      )}
    </div>
  );
}