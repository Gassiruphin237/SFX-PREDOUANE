import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export function Modal({ 
  triggerLabel = "Ouvrir", 
  title, 
  description, 
  children, 
  onConfirm,
  // Ajout du contrôle externe
  open, 
  onOpenChange 
}) {
  return (
    // On passe open et onOpenChange ici
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {/* N'afficher le Trigger que si un label est fourni */}
      {triggerLabel && (
        <AlertDialogTrigger asChild>
          <Button variant="outline">{triggerLabel}</Button>
        </AlertDialogTrigger>
      )}

      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          {description && <AlertDialogDescription>{description}</AlertDialogDescription>}
        </AlertDialogHeader>

        <div className="my-2">{children}</div>

        <AlertDialogFooter>
          <AlertDialogCancel>Annuler</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>Confirmer</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}