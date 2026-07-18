import { Platform } from "react-native";

// Web-only: rasterizes a DOM element (via html2canvas) and drops it into a single custom-sized
// PDF page sized to exactly match the captured content. Deliberately NOT sliced across standard
// A4 pages -- a report can be dozens of rows long, and slicing risks cutting a row in half at a
// page boundary. One tall page guarantees every row is present and intact. This also sidesteps
// PDF font-embedding entirely: since the text is captured as pixels from the already-rendered
// page, Gujarati renders correctly with zero extra font setup (a vector-text PDF library like
// jsPDF's built-in text() or pdfmake would need a Gujarati font embedded and registered by hand).
export async function exportElementToPdf(element: HTMLElement | null, filename: string) {
  if (Platform.OS !== "web" || !element) return;

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([import("html2canvas"), import("jspdf")]);

  // Temporarily force full, unclipped layout (same idea as the print CSS) so html2canvas
  // captures the entire report -- not just whatever fits in the on-screen horizontal scrollbar.
  const prev = { overflow: element.style.overflow, width: element.style.width, maxWidth: element.style.maxWidth };
  element.style.overflow = "visible";
  element.style.width = "max-content";
  element.style.maxWidth = "none";

  let canvas: HTMLCanvasElement;
  try {
    canvas = await html2canvas(element, { scale: 2, backgroundColor: "#ffffff", useCORS: true });
  } finally {
    element.style.overflow = prev.overflow;
    element.style.width = prev.width;
    element.style.maxWidth = prev.maxWidth;
  }

  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF({
    orientation: canvas.width >= canvas.height ? "landscape" : "portrait",
    unit: "px",
    format: [canvas.width, canvas.height],
  });
  pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
  pdf.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}
