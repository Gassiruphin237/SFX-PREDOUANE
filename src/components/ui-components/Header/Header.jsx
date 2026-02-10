import { Modal } from "../Modal/Modal";
export function Header({
  title = "Mon Application",
  modalTriggerLabel = "Ouvrir",
  modalTitle = "",
  modalDescription = "",
  modalChildren = null,
  onModalConfirm = () => { },
  open,          
  onOpenChange   
}) {
  return (
    <header className="w-full flex items-center justify-between mb-4 p-4 bg-white rounded-xl shadow-sm">
      <h1 className="text-xl font-bold text-gray-800">{title}</h1>
      <div>
        <Modal
          triggerLabel={modalTriggerLabel}
          title={modalTitle}
          description={modalDescription}
          onConfirm={onModalConfirm}
          open={open}
          onOpenChange={onOpenChange}
        >
          {modalChildren}
        </Modal>
      </div>
    </header>
  );
}