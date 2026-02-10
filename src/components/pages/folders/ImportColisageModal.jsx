import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { AlertCircle, Check, Loader2, X } from "lucide-react";
import { toast } from "sonner";

export function ImportColisageModal({ open, onOpenChange, file, dossierId, onSuccess }) {
    const [previewData, setPreviewData] = useState([]);
    const [isUploading, setIsUploading] = useState(false);

    // Lecture du fichier dès qu'il est reçu
    React.useEffect(() => {
        if (file && open) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];
                const json = XLSX.utils.sheet_to_json(worksheet);
                setPreviewData(json);
            };
            reader.readAsArrayBuffer(file);
        }
    }, [file, open]);

    const handleConfirmImport = async () => {
        setIsUploading(true);
        try {
            // Ici tu appelleras ton service : 
            // await folderService.importColisages(dossierId, previewData);
            toast.success(`${previewData.length} lignes importées avec succès`);
            onSuccess();
            onOpenChange(false);
        } catch (error) {
            toast.error("Erreur lors de l'importation");
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col p-0 rounded-none border-slate-900">
                <DialogHeader className="p-6 border-b border-slate-100">
                    <DialogTitle className="text-xl font-black uppercase tracking-tighter">
                        Prévisualisation de l'import
                    </DialogTitle>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest">
                        {previewData.length} lignes détectées dans le fichier
                    </p>
                </DialogHeader>

                <div className="flex-1 overflow-auto p-6 bg-slate-50">
                    <div className="border border-slate-200 bg-white">
                        <table className="w-full border-collapse text-[10px]">
                            <thead className="sticky top-0 bg-slate-900 text-white z-10">
                                <tr>
                                    <th className="p-3 text-left font-black uppercase tracking-widest border-r border-slate-700">Fournisseur</th>
                                    <th className="p-3 text-left font-black uppercase tracking-widest border-r border-slate-700">N° Facture</th>
                                    <th className="p-3 text-left font-black uppercase tracking-widest border-r border-slate-700">Code HS</th>
                                    <th className="p-3 text-left font-black uppercase tracking-widest border-r border-slate-700">Désignation</th>
                                    <th className="p-3 text-right font-black uppercase tracking-widest">Qté</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {previewData.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-3 font-bold text-slate-900 uppercase">{row.Supplier_Name}</td>
                                        <td className="p-3 font-mono text-slate-500">{row.Invoice_No}</td>
                                        <td className="p-3 font-mono font-bold text-slate-900">{row.HS_Code}</td>
                                        <td className="p-3 text-slate-600 uppercase truncate max-w-[200px]">{row.Descr}</td>
                                        <td className="p-3 text-right font-black text-slate-900">{row.Qty}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <DialogFooter className="p-6 border-t border-slate-100 bg-white">
                    <Button 
                        variant="outline" 
                        onClick={() => onOpenChange(false)}
                        className="rounded-none border-slate-200 uppercase text-[10px] font-black"
                    >
                        Annuler
                    </Button>
                    <Button 
                        onClick={handleConfirmImport}
                        disabled={isUploading || previewData.length === 0}
                        className="rounded-none bg-slate-900 text-white uppercase text-[10px] font-black px-8"
                    >
                        {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Confirmer l'importation"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}