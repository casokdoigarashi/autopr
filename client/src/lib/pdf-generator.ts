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

export function generatePDF(data: PressReleaseData) {
  // Import jsPDF from global window object
  const { jsPDF } = window;
  
  if (!jsPDF) {
    throw new Error('jsPDF is not loaded');
  }

  const doc = new jsPDF();
  
  // Set font (Note: jsPDF has limited Japanese font support)
  // For production, you would need to add a Japanese font
  try {
    doc.setFont('Arial', 'normal');
  } catch (error) {
    console.warn('Font setting failed, using default font');
  }

  let yPosition = 20;
  const lineHeight = 10;
  const margin = 20;
  const pageWidth = doc.internal.pageSize.width;
  const contentWidth = pageWidth - (margin * 2);

  // Title
  doc.setFontSize(16);
  doc.setFont('Arial', 'bold');
  const titleLines = doc.splitTextToSize(data.title, contentWidth);
  doc.text(titleLines, margin, yPosition);
  yPosition += titleLines.length * lineHeight + 10;

  // Company and Date
  doc.setFontSize(12);
  doc.setFont('Arial', 'normal');
  if (data.company) {
    doc.text(`会社名: ${data.company}`, margin, yPosition);
    yPosition += lineHeight;
  }
  
  if (data.date) {
    doc.text(`発表日: ${data.date}`, margin, yPosition);
    yPosition += lineHeight + 5;
  }

  // Content
  doc.setFontSize(11);
  if (data.content) {
    const contentLines = doc.splitTextToSize(data.content, contentWidth);
    
    // Check if content fits on current page
    contentLines.forEach((line: string, index: number) => {
      if (yPosition > doc.internal.pageSize.height - 30) {
        doc.addPage();
        yPosition = 20;
      }
      
      doc.text(line, margin, yPosition);
      yPosition += lineHeight;
    });
  }

  // Contact
  if (data.contact) {
    yPosition += 10;
    if (yPosition > doc.internal.pageSize.height - 40) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(10);
    doc.text(`お問い合わせ: ${data.contact}`, margin, yPosition);
  }

  // Save the PDF
  const filename = `${data.company || 'プレスリリース'}_${data.title || '無題'}.pdf`;
  doc.save(filename);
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
