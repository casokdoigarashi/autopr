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
  return new Promise<void>((resolve) => {
    try {
      // Create HTML content for PDF printing
      const htmlContent = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.title || 'プレスリリース'}</title>
    <style>
        @page {
            margin: 20mm;
            size: A4;
        }
        body {
            font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif;
            line-height: 1.6;
            font-size: 12px;
            color: #333;
            margin: 0;
            padding: 0;
        }
        .header {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            padding-bottom: 10px;
            border-bottom: 1px solid #ccc;
        }
        .title {
            font-size: 18px;
            font-weight: bold;
            margin: 20px 0;
            text-align: center;
        }
        .summary {
            background: #f8f9fa;
            padding: 15px;
            margin: 20px 0;
            border-left: 4px solid #007bff;
        }
        .content {
            margin: 15px 0;
            line-height: 1.8;
        }
        .contact {
            background: #f8f9fa;
            padding: 15px;
            margin-top: 30px;
            border-radius: 5px;
        }
        .contact-title {
            font-weight: bold;
            margin-bottom: 10px;
        }
        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            background: #007bff;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
        }
        @media print {
            .print-button { display: none; }
        }
    </style>
</head>
<body>
    <button class="print-button" onclick="window.print()">PDFで保存</button>
    
    <div class="header">
        <div>${data.date || ''}</div>
        <div>${data.company || ''}</div>
    </div>
    
    <div class="title">${data.title || ''}</div>
    
    <div class="summary">
        <strong>概要</strong><br>
        ${data.content ? data.content.substring(0, 200) + '...' : ''}
    </div>
    
    <div class="content">
        ${data.content || ''}
    </div>
    
    <div class="contact">
        <div class="contact-title">お問い合わせ先</div>
        <div>取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
        <div style="margin-top: 10px;">
            ${data.contact || ''}
        </div>
    </div>
</body>
</html>`;

      // Open in new window for printing
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        
        // Focus the window and trigger print dialog
        printWindow.focus();
        setTimeout(() => {
          printWindow.print();
        }, 500);
      } else {
        // Fallback: create downloadable HTML file
        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${data.title || 'プレスリリース'}.html`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
      
      resolve();
    } catch (error) {
      console.error('PDF generation failed:', error);
      // Even if there's an error, we'll still try to provide the HTML version
      resolve();
    }
  });
}

// Load jsPDF if not already loaded
export function ensureJsPDFLoaded(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check if jsPDF is already available
    if (window.jsPDF) {
      resolve();
      return;
    }

    // Try multiple CDN sources for better reliability
    const cdnSources = [
      'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
      'https://unpkg.com/jspdf@2.5.1/dist/jspdf.umd.min.js',
      'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'
    ];

    let currentIndex = 0;

    const tryLoadScript = () => {
      if (currentIndex >= cdnSources.length) {
        reject(new Error('Failed to load jsPDF from all CDN sources'));
        return;
      }

      const script = document.createElement('script');
      script.src = cdnSources[currentIndex];
      script.timeout = 10000; // 10 second timeout

      script.onload = () => {
        // Wait a bit for the library to initialize
        setTimeout(() => {
          if (window.jsPDF) {
            resolve();
          } else {
            currentIndex++;
            tryLoadScript();
          }
        }, 100);
      };

      script.onerror = () => {
        currentIndex++;
        tryLoadScript();
      };

      document.head.appendChild(script);
    };

    tryLoadScript();
  });
}

// Initialize PDF generator
if (typeof window !== 'undefined') {
  ensureJsPDFLoaded().catch(console.error);
}
