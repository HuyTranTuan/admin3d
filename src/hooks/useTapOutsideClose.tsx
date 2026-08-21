import { useEffect, useMemo, type ReactElement } from "react";
import { BackHandler, TouchableWithoutFeedback, View } from "react-native";

export interface UseTapOutsideCloseResult {
  /** Wrap this around the full-screen backdrop so a tap outside the panel calls onClose. */
  OutsideTap: (props: { children: ReactElement }) => ReactElement;
}

// RN analogue of admin/src/hooks/useClickOutsideClose.js. RN has no DOM event bubbling, so
// outside-tap detection can't just watch document clicks — instead this hook hands back an
// <OutsideTap> wrapper built on TouchableWithoutFeedback: wrap it around the full-screen
// backdrop behind the panel, and any tap that lands on the backdrop (not the panel content
// itself) fires onClose. Also wires the Android hardware back button as the Escape-key
// equivalent from the web version.
export const useTapOutsideClose = (onClose?: () => void): UseTapOutsideCloseResult => {
  useEffect(() => {
    if (typeof onClose !== "function") return undefined;

    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      onClose();
      return true;
    });

    return () => sub.remove();
  }, [onClose]);

  const OutsideTap = useMemo(() => {
    return function OutsideTapWrapper({ children }: { children: ReactElement }) {
      return (
        <TouchableWithoutFeedback onPress={onClose} accessible={false}>
          <View style={{ flex: 1 }}>{children}</View>
        </TouchableWithoutFeedback>
      );
    };
  }, [onClose]);

  return { OutsideTap };
};

export default useTapOutsideClose;
