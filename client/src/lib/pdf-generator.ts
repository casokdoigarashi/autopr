declare global {
  interface Window {
    jsPDF: any;
  }
}

interface PressReleaseData {
  title: string;
  company: string;
  date: string;
  content: string;
  contact: string;
}

export function generatePDF(data: PressReleaseData): Promise<void> {
  return new Promise<void>(async (resolve, reject) => {
    try {
      // Ensure jsPDF is loaded
      await ensureJsPDFLoaded();
      
      const { jsPDF } = window;
      
      if (!jsPDF) {
        throw new Error('PDF生成ライブラリの読み込みに失敗しました');
      }

      const doc = new jsPDF('p', 'mm', 'a4');
      
      // Page settings
      const pageWidth = 210;
      const pageHeight = 297;
      const margin = 20;
      const contentWidth = pageWidth - (margin * 2);
      let yPosition = 30;
      
      // Helper function to add new page if needed
      const checkPageBreak = (requiredSpace: number) => {
        if (yPosition + requiredSpace > pageHeight - 30) {
          doc.addPage();
          yPosition = 30;
          // Add header on new page
          doc.setFontSize(10);
          doc.text(data.date || '', margin, 15);
          doc.text(data.company || '', pageWidth - margin, 15, { align: 'right' });
          yPosition = 40;
        }
      };

      // Page 1 Header
      doc.setFontSize(10);
      doc.text(data.date || '', margin, 15);
      doc.text(data.company || '', pageWidth - margin, 15, { align: 'right' });

      // Main Title
      yPosition = 50;
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      const titleLines = doc.splitTextToSize(data.title || '', contentWidth);
      doc.text(titleLines, margin, yPosition);
      yPosition += titleLines.length * 8 + 15;

      // Summary section
      checkPageBreak(30);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      const summaryContent = data.content ? data.content.substring(0, 200) + '...' : '';
      const summaryLines = doc.splitTextToSize(summaryContent, contentWidth);
      doc.text(summaryLines, margin, yPosition);
      yPosition += summaryLines.length * 6 + 20;

      // Main content
      checkPageBreak(50);
      doc.setFontSize(11);
      const mainContent = data.content || '';
      const contentLines = doc.splitTextToSize(mainContent, contentWidth);
      
      contentLines.forEach((line: string) => {
        checkPageBreak(10);
        doc.text(line, margin, yPosition);
        yPosition += 6;
      });

      yPosition += 20;

      // Contact Information
      checkPageBreak(40);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('お問い合わせ先', margin, yPosition);
      yPosition += 10;
      
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text('取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。', margin, yPosition);
      yPosition += 8;
      
      doc.setFontSize(10);
      if (data.contact) {
        const contactLines = doc.splitTextToSize(data.contact, contentWidth);
        contactLines.forEach((line: string) => {
          checkPageBreak(8);
          doc.text(line, margin, yPosition);
          yPosition += 6;
        });
      }

      // Save the PDF
      const safeTitle = (data.title || 'プレスリリース').replace(/[^\w\s]/gi, '').substring(0, 30);
      const filename = `${safeTitle}_${data.company || 'プレスリリース'}.pdf`;
      doc.save(filename);
      
      resolve();
    } catch (error) {
      console.error('PDF generation failed:', error);
      reject(new Error(`PDF生成に失敗しました: ${error instanceof Error ? error.message : 'Unknown error'}`));
    }
  });
}

// Load jsPDF if not already loaded
export function ensureJsPDFLoaded(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.jsPDF) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    script.onload = () => {
      if (window.jsPDF) {
        resolve();
      } else {
        reject(new Error('Failed to load jsPDF'));
      }
    };
    script.onerror = () => reject(new Error('Failed to load jsPDF script'));
    document.head.appendChild(script);
  });
}

// Initialize PDF generator
if (typeof window !== 'undefined') {
  ensureJsPDFLoaded().catch(console.error);
}
