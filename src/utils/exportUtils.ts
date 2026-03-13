import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const exportToExcel = (data: any[], fileName: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${fileName}.xlsx`);
};

export const exportToPDF = (title: string, headers: string[][], data: any[][], fileName: string) => {
  const doc = new jsPDF('l', 'mm', 'a4');
  doc.text(title, 14, 15);
  autoTable(doc, {
    head: headers,
    body: data,
    startY: 20,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [234, 179, 8] }, // Yellow-500
  });
  doc.save(`${fileName}.pdf`);
};
