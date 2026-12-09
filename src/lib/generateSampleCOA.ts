import { jsPDF } from 'jspdf';

/**
 * Generates and downloads a representative ISO-accredited Certificate of Analysis (COA) PDF
 * for Oikonomakos Apiaries' single-origin Laconia Wild Thyme Honey.
 */
export function downloadSampleCOAPdf(): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Header Background
  doc.setFillColor(20, 14, 8);
  doc.rect(0, 0, pageWidth, 42, 'F');

  // Gold Accent Rule
  doc.setDrawColor(200, 134, 10);
  doc.setLineWidth(0.8);
  doc.line(18, 42, pageWidth - 18, 42);

  // Header Typography
  doc.setTextColor(200, 134, 10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('OIKONOMAKOS APIARIES · LACONIA, GREECE', 18, 15);

  doc.setTextColor(255, 253, 245);
  doc.setFont('times', 'normal');
  doc.setFontSize(22);
  doc.text('Certificate of Analysis (Sample COA)', 18, 26);

  doc.setTextColor(200, 190, 175);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.text('ISO/IEC 17025 Accredited Apicultural Laboratory Report · EU Directive 2024/1438 Traceability', 18, 34);

  // Batch Metadata Grid
  let y = 54;
  doc.setTextColor(42, 27, 10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('1. SAMPLE & BATCH IDENTIFICATION', 18, y);

  y += 6;
  doc.setDrawColor(200, 134, 10);
  doc.setLineWidth(0.3);
  doc.rect(18, y, pageWidth - 36, 34);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const metaLeft = [
    ['Product Name:', 'Raw Greek Wild Thyme Honey (Single-Origin)'],
    ['Botanical Origin:', 'Thymus capitatus (Laconia Highlands)'],
    ['Batch / LOT Code:', 'LOT-GR-2026-THY-04 (Representative Sample)'],
    ['Producer:', 'Oikonomakos Family Apiaries (Sparta, Laconia)'],
  ];
  const metaRight = [
    ['Harvest Window:', 'Summer 2026 (July Extraction)'],
    ['Extraction Method:', 'Cold-Spun (< 30°C), Unfiltered'],
    ['EU Origin Declaration:', 'Origin: Greece (Peloponnese)'],
    ['Compliance Standard:', 'Council Directive 2001/110/EC & (EU) 2024/1438'],
  ];

  metaLeft.forEach(([label, val], idx) => {
    const rowY = y + 7 + idx * 7;
    doc.setFont('helvetica', 'bold');
    doc.text(label, 22, rowY);
    doc.setFont('helvetica', 'normal');
    doc.text(val, 54, rowY);
  });

  metaRight.forEach(([label, val], idx) => {
    const rowY = y + 7 + idx * 7;
    doc.setFont('helvetica', 'bold');
    doc.text(label, 110, rowY);
    doc.setFont('helvetica', 'normal');
    doc.text(val, 146, rowY);
  });

  // Physicochemical Parameters Table
  y += 46;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('2. PHYSICOCHEMICAL & ENZYMATIC ANALYSIS', 18, y);

  y += 5;
  doc.setFillColor(254, 247, 230);
  doc.rect(18, y, pageWidth - 36, 9, 'F');
  doc.setDrawColor(200, 134, 10);
  doc.rect(18, y, pageWidth - 36, 9);

  doc.setFontSize(8);
  doc.text('PARAMETER', 22, y + 6);
  doc.text('METHOD', 76, y + 6);
  doc.text('RESULT', 118, y + 6);
  doc.text('EU LEGAL LIMIT', 148, y + 6);
  doc.text('STATUS', 176, y + 6);

  const rows = [
    ['Moisture Content', 'Refractometry (IHC)', '16.8 %', '< 20.0 %', 'PASS'],
    ['HMF (Hydroxymethylfurfural)', 'HPLC-UV (DIN 10751)', '4.2 mg/kg', '< 40.0 mg/kg', 'PASS (RAW)'],
    ['Diastase Activity', 'Schade Method (Phadebas)', '22.4 Schade', '> 8.0 Schade', 'PASS (HIGH)'],
    ['Electrical Conductivity', 'Conductometry (IHC)', '0.41 mS/cm', '< 0.80 mS/cm', 'PASS'],
    ['Free Acidity', 'Titrimetric (IHC)', '24.0 meq/kg', '< 50.0 meq/kg', 'PASS'],
    ['Fructose + Glucose', 'HPLC-RI', '73.6 g/100g', '> 60.0 g/100g', 'PASS'],
    ['Sucrose Content', 'HPLC-RI', '1.1 g/100g', '< 5.0 g/100g', 'PASS'],
  ];

  rows.forEach((row, idx) => {
    const rowY = y + 9 + idx * 8.5;
    doc.setDrawColor(230, 220, 200);
    doc.rect(18, rowY, pageWidth - 36, 8.5);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(42, 27, 10);
    doc.text(row[0], 22, rowY + 5.5);
    doc.text(row[1], 76, rowY + 5.5);
    doc.setFont('helvetica', 'bold');
    doc.text(row[2], 118, rowY + 5.5);
    doc.setFont('helvetica', 'normal');
    doc.text(row[3], 148, rowY + 5.5);
    doc.setTextColor(158, 96, 0);
    doc.setFont('helvetica', 'bold');
    doc.text(row[4], 176, rowY + 5.5);
  });

  // Botanical & Residue Screening
  y += 9 + rows.length * 8.5 + 12;
  doc.setTextColor(42, 27, 10);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('3. MELISSOPALYNOLOGICAL & RESIDUE SCREENING', 18, y);

  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  const notes = [
    '• Botanical / Pollen Verification: Melissopalynological microscopy confirms dominant Thymus capitatus pollen profile consistent with Peloponnese coastal & mountain thyme honey.',
    '• Antibiotic & Acaricide Residues: LC-MS/MS multi-residue screening — Not Detected (< LOQ) for tetracyclines, sulfonamides, chloramphenicol, coumaphos, and amitraz.',
    '• Adulteration / Authenticity: C4 sugar test (EA-IRMS) & NMR profiling available per commercial contract — 100% pure floral origin, zero exogenous syrup.',
  ];

  notes.forEach((line) => {
    const split = doc.splitTextToSize(line, pageWidth - 38);
    doc.text(split, 18, y);
    y += split.length * 4.5 + 2.5;
  });

  // Trade & Traceability Footer Box
  y += 6;
  doc.setFillColor(254, 247, 230);
  doc.setDrawColor(200, 134, 10);
  doc.rect(18, y, pageWidth - 36, 26, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(42, 27, 10);
  doc.text('B2B WHOLESALE & EXPORT COMPLIANCE', 22, y + 7);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    'This representative COA illustrates standard analytical tolerances for Oikonomakos wholesale batches.',
    22,
    y + 13
  );
  doc.text(
    'Lot-specific signed COAs are issued with every commercial pallet or drum shipment. EU VIES & myDATA compliant.',
    22,
    y + 19
  );

  // Bottom Footer
  doc.setTextColor(120, 100, 80);
  doc.setFontSize(7.5);
  doc.text(
    'wholesale.oikonomakos.gr · info@oikonomakos.gr · Sparta, Laconia, Peloponnese, Greece',
    pageWidth / 2,
    284,
    { align: 'center' }
  );

  doc.save('Oikonomakos_Sample_COA_Thyme_Batch.pdf');
}
