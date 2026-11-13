import { useEffect } from "react";
import { CloseI } from "../icons/Icons";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave?: () => void;
  title?: string;
  children: React.ReactNode;
  validator?: boolean;
  formId?: string;
  saveText?: string;
  cancelText?: string;
  submitButtonClassName?: string;
  maxWidth?: string;
  disabled?: boolean;
}

export default function ModalGeneral({
  isOpen,
  onClose,
  onSave,
  title,
  children,
  validator,
  formId,
  saveText = "Guardar",
  cancelText = "Cancelar",
  submitButtonClassName,
  maxWidth = "max-w-4xl",
  disabled = false,
}: ModalProps) {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 top-8 z-2500 flex items-center justify-center bg-black/60 dark:bg-black/80 p-4 sm:p-6 overflow-y-auto">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-general-title"
        className={`relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[95vh] flex flex-col overflow-hidden border border-gray-200 dark:border-gray-800`}
      >
        <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <h2
            id="modal-general-title"
            className="text-lg font-semibold text-gray-800 dark:text-gray-100"
          >
            {title || ""}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <CloseI className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 overflow-y-auto flex-1 w-full h-full text-gray-800 dark:text-gray-200">
          {children}
        </div>
        {onSave && (
          <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 flex justify-end gap-3 shrink-0 bg-gray-50 dark:bg-gray-900/50 rounded-b-2xl">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white rounded-xl transition-colors"
            >
              {cancelText}
            </button>

            <button
              type="submit"
              form={formId}
              onClick={formId ? undefined : onSave}
              disabled={validator || disabled}
              className={
                submitButtonClassName ||
                "px-6 py-2 text-xs font-semibold rounded-xl bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-1"
              }
            >
              {validator ? "Guardando..." : saveText}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
