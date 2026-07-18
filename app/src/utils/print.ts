import { Platform } from "react-native";

// Web-only: hides anything tagged data-print-hide, and lets anything tagged data-print-area
// expand to full width/overflow-visible, so wide report tables aren't clipped by the on-screen
// scroll container when the browser's print dialog opens (native print/share is a separate
// concern -- expo-print would be the mobile equivalent, out of scope while this ships as a web app).
let injected = false;

export function ensurePrintStylesInjected() {
  if (Platform.OS !== "web" || injected) return;
  injected = true;
  const style = document.createElement("style");
  style.setAttribute("data-app-print-styles", "true");
  style.textContent = `
    @media print {
      [data-print-hide="true"] { display: none !important; }
      [data-print-area="true"] {
        overflow: visible !important;
        width: auto !important;
        max-width: none !important;
      }
      html, body, #root { height: auto !important; overflow: visible !important; }
    }
  `;
  document.head.appendChild(style);
}

export function triggerPrint() {
  if (Platform.OS !== "web") return;
  window.print();
}

// Spread onto a View's props to tag it for the print CSS above (react-native-web forwards
// `dataSet` to `data-*` DOM attributes).
export const printHide = { dataSet: { printHide: "true" } } as const;
export const printArea = { dataSet: { printArea: "true" } } as const;
