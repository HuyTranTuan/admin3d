import { useToastStore, type ToastType } from "@/store/toastStore";

// RN port of admin/src/hooks/useToast.js — same call shape (toastTopRight/toastBottomRight),
// backed by useToastStore + <ToastHost/> (react-toastify has no RN equivalent).
const AUTO_CLOSE_MS = 4000;

export const useToast = () => {
  const push = useToastStore((s) => s.push);

  const toastTopRight = (type: ToastType, message: string) => {
    push({ type, message, position: "top", duration: AUTO_CLOSE_MS });
  };
  const toastBottomRight = (type: ToastType, message: string) => {
    push({ type, message, position: "bottom", duration: AUTO_CLOSE_MS });
  };

  return { toastTopRight, toastBottomRight };
};

export default useToast;
