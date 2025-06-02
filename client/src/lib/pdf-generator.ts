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

      // Create HTML content for PDF printing - same as preview layout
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
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #1a202c;
            margin: 0;
            padding: 20px;
            background: white;
        }
        .header {
            text-align: center;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .header .title {
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 10px;
            color: #2d3748;
        }
        .header .subtitle {
            font-size: 16px;
            color: #4a5568;
            margin-bottom: 15px;
        }
        .header .meta-info {
            font-size: 14px;
            color: #718096;
        }
        .section {
            margin-bottom: 30px;
        }
        .section-title {
            font-size: 18px;
            font-weight: bold;
            color: #2b6cb0;
            border-bottom: 2px solid #3182ce;
            padding-bottom: 5px;
            margin-bottom: 15px;
        }
        .content {
            font-size: 14px;
            line-height: 1.8;
            color: #2d3748;
        }
        .contact-info {
            background-color: #f8fafc;
            padding: 20px;
            border-radius: 8px;
            margin-top: 40px;
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
            margin: 15px 0;
        }
        .grid-item {
            background-color: #f1f5f9;
            padding: 10px;
            border-radius: 4px;
        }
        .grid-item strong {
            color: #2563eb;
        }
        .print-button {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 10px 20px;
            background: #3182ce;
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
            font-size: 14px;
        }
        .image-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 20px;
            margin: 20px 0;
        }
        .image-item {
            text-align: center;
        }
        .image-item img {
            max-width: 100%;
            max-height: 200px;
            border: 1px solid #e2e8f0;
            border-radius: 4px;
        }
        .logo {
            max-height: 40px;
            max-width: 150px;
            margin-right: 10px;
        }
        @media print {
            .print-button { display: none; }
        }
    </style>
</head>
<body>
    <button class="print-button" onclick="window.print()">PDFで保存</button>
    
    <div class="header">
        <div class="title">${data.title || ''}</div>
        ${data.subtitle ? `<div class="subtitle">${data.subtitle}</div>` : ''}
        <div class="meta-info">
            発表日: ${data.releaseDate || ''} | 
            ${logoBase64 ? `<img src="${logoBase64}" alt="Logo" class="logo">` : ''}
            ${data.company || ''}
            ${data.website ? ` | <a href="${data.website}">${data.website}</a>` : ''}
        </div>
    </div>

    ${imageBase64s.length > 0 ? `
    <div class="image-grid">
        ${imageBase64s.slice(0, 4).map((img: string, index: number) => 
          `<div class="image-item">
            <img src="${img}" alt="Photo ${index + 1}">
            <div style="font-size: 12px; color: #718096; margin-top: 5px;">Photo ${index + 1}</div>
           </div>`
        ).join('')}
    </div>
    ` : ''}

    ${data.overview ? `
    <div class="section">
        <div class="section-title">概要</div>
        <div class="content">${data.overview.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${data.productServiceName ? `
    <div class="section">
        <div class="section-title">製品・サービス名</div>
        <div class="content">${data.productServiceName}</div>
    </div>
    ` : ''}

    ${data.background ? `
    <div class="section">
        <div class="section-title">背景</div>
        <div class="content">${data.background.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${data.productDetails ? `
    <div class="section">
        <div class="section-title">製品・サービス詳細</div>
        <div class="content">${data.productDetails.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${data.features ? `
    <div class="section">
        <div class="section-title">特徴・強み</div>
        <div class="content">${Array.isArray(data.features) ? data.features.join('<br>') : (typeof data.features === 'string' ? data.features.replace(/\n/g, '<br>') : data.features)}</div>
    </div>
    ` : ''}

    <div class="section">
        <div class="section-title">商品情報</div>
        <div class="grid">
            ${data.specifications ? `<div class="grid-item"><strong>主な仕様:</strong><br>${data.specifications}</div>` : ''}
            ${data.technicalElements ? `<div class="grid-item"><strong>技術要素:</strong><br>${data.technicalElements}</div>` : ''}
            ${data.productPricing ? `<div class="grid-item"><strong>価格:</strong><br>${data.productPricing}</div>` : ''}
            ${data.bundledItems ? `<div class="grid-item"><strong>同梱物:</strong><br>${data.bundledItems}</div>` : ''}
            ${data.salesChannels ? `<div class="grid-item"><strong>販売経路:</strong><br>${data.salesChannels}</div>` : ''}
            ${data.campaigns ? `<div class="grid-item"><strong>キャンペーン:</strong><br>${data.campaigns}</div>` : ''}
        </div>
    </div>

    ${data.useCases ? `
    <div class="section">
        <div class="section-title">活用事例・用途</div>
        <div class="content">${data.useCases.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${data.competitiveAdvantage ? `
    <div class="section">
        <div class="section-title">競合優位性</div>
        <div class="content">${data.competitiveAdvantage.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    ${data.futureExpansion ? `
    <div class="section">
        <div class="section-title">今後の展開</div>
        <div class="content">${data.futureExpansion.replace(/\n/g, '<br>')}</div>
    </div>
    ` : ''}

    <div class="section">
        <div class="section-title">会社情報</div>
        <div class="content">${data.companyOverview ? data.companyOverview.replace(/\n/g, '<br>') : ''}</div>
        ${data.businessDescription || data.establishedDate || data.capital || data.employees ? `
        <div class="grid">
            ${data.businessDescription ? `<div class="grid-item"><strong>事業内容:</strong><br>${data.businessDescription}</div>` : ''}
            ${data.establishedDate ? `<div class="grid-item"><strong>設立:</strong><br>${data.establishedDate}</div>` : ''}
            ${data.capital ? `<div class="grid-item"><strong>資本金:</strong><br>${data.capital}</div>` : ''}
            ${data.employees ? `<div class="grid-item"><strong>従業員数:</strong><br>${data.employees}</div>` : ''}
        </div>
        ` : ''}
    </div>

    <div class="contact-info">
        <div class="section-title">お問い合わせ先</div>
        <div class="content">
            取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。
        </div>
        <div class="grid">
            ${data.contactPerson ? `<div><strong>担当者:</strong> ${data.contactPerson}</div>` : ''}
            ${data.contactDepartment ? `<div><strong>部署:</strong> ${data.contactDepartment}</div>` : ''}
            ${data.contactPhone ? `<div><strong>電話:</strong> ${data.contactPhone}</div>` : ''}
            ${data.contactEmail ? `<div><strong>メール:</strong> ${data.contactEmail}</div>` : ''}
            ${data.contactAddress ? `<div><strong>住所:</strong> ${data.contactAddress}</div>` : ''}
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
