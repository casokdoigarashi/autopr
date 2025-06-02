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
  logo?: File | null;
  images?: File[];
  website?: string;
  subtitle?: string;
}

// Helper function to convert file to base64
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function generatePDF(data: PressReleaseData): Promise<void> {
  return new Promise<void>(async (resolve) => {
    try {
      // Convert files to base64 for embedding
      const logoBase64 = data.logo ? await fileToBase64(data.logo) : null;
      const imageBase64s = data.images ? await Promise.all(
        data.images.map(file => fileToBase64(file))
      ) : [];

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
        .logo {
            max-height: 40px;
            max-width: 150px;
        }
        .photo {
            max-width: 300px;
            max-height: 200px;
            margin: 20px auto;
            display: block;
            border: 1px solid #ddd;
        }
        .photo-small {
            max-width: 200px;
            max-height: 150px;
            margin: 10px;
            border: 1px solid #ddd;
        }
        .two-column {
            display: grid;
            grid-template-columns: 1fr 200px;
            gap: 30px;
            margin: 20px 0;
        }
        .features-section {
            margin: 20px 0;
        }
        .feature-item {
            margin: 10px 0;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 5px;
        }
        .feature-title {
            font-weight: bold;
            margin-bottom: 5px;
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
        <div style="display: flex; align-items: center; gap: 10px;">
            ${logoBase64 ? `<img src="${logoBase64}" alt="Company Logo" class="logo">` : ''}
            <span>${data.company || ''}</span>
        </div>
    </div>
    
    <div class="title">${data.title || ''}</div>
    
    ${data.subtitle ? `<div style="text-align: center; font-size: 14px; margin: 10px 0; color: #666;">${data.subtitle}</div>` : ''}
    
    <div class="summary">
        <strong>概要</strong><br>
        ${data.content ? data.content.substring(0, 200) + '...' : ''}
    </div>
    
    ${imageBase64s.length > 0 ? `
    <div style="text-align: center; margin: 20px 0;">
        ${imageBase64s.slice(0, 2).map((img: string, index: number) => 
          `<img src="${img}" alt="Photo ${index + 1}" class="photo">`
        ).join('')}
    </div>
    ` : ''}
    
    <div class="content">
        ${data.content || ''}
    </div>
    
    ${imageBase64s.length > 2 ? `
    <div style="text-align: center; margin: 20px 0;">
        ${imageBase64s.slice(2, 4).map((img: string, index: number) => 
          `<img src="${img}" alt="Photo ${index + 3}" class="photo-small" style="display: inline-block;">`
        ).join('')}
    </div>
    ` : ''}
    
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
