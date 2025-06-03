declare global {
  interface Window {
    jsPDF: any;
  }
}

interface PressReleaseData {
  title: string;
  company: string;
  releaseDate: string;
  website?: string;
  subtitle?: string;
  overview: string;
  background: string;
  targetUser: string;
  productDetails: string;
  features: string | string[];
  businessDescription: string;
  companyOverview: string;
  contactPerson: string;
  contactDepartment: string;
  contactPhone: string;
  contactEmail: string;
  contactAddress: string;
  logo?: File | null;
  images?: File[];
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

      // Create HTML content for PDF printing - exact same as preview layout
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
        body { font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif; max-width: 800px; margin: 0 auto; padding: 30px; line-height: 1.6; background: white; }
        .page { min-height: 100vh; page-break-after: always; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 40px; padding-bottom: 15px; border-bottom: 1px solid #ddd; }
        .logo { font-size: 14px; font-weight: bold; }
        .website { font-size: 12px; color: #666; }
        .date-company { text-align: right; font-size: 12px; line-height: 1.4; }
        .main-title { font-size: 28px; font-weight: bold; margin: 40px 0 20px 0; line-height: 1.3; }
        .subtitle { font-size: 16px; margin-bottom: 30px; color: #444; line-height: 1.5; }
        .summary { font-size: 14px; margin-bottom: 30px; padding: 15px; background: #f8f9fa; border-left: 4px solid #007bff; }
        .main-content { font-size: 14px; margin-bottom: 40px; line-height: 1.7; }
        .two-column { display: grid; grid-template-columns: 1fr 300px; gap: 30px; margin: 30px 0; align-items: start; }
        .target-market { font-size: 14px; }
        .photo-placeholder { width: 100%; min-height: 200px; background: #f0f0f0; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px; }
        .photo-placeholder.small { width: 200px; height: 150px; }
        .photo-placeholder.photo1 { width: 100%; aspect-ratio: 4/3; }
        .features-section { margin: 30px 0; }
        .feature-item { margin: 15px 0; padding: 10px; background: #f8f9fa; border-radius: 5px; }
        .feature-title { font-weight: bold; margin-bottom: 5px; }
        .product-overview { font-size: 14px; margin: 20px 0; }
        .company-section { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin: 30px 0; }
        .brand-description, .company-overview { font-size: 14px; }
        .contact-section { background: #f8f9fa; padding: 20px; margin-top: 40px; border-radius: 5px; }
        .contact-title { font-weight: bold; font-size: 16px; margin-bottom: 10px; }
        .contact-note { font-size: 12px; margin-bottom: 15px; color: #666; }
        .contact-details { font-size: 14px; line-height: 1.6; }
        .page-break { page-break-before: always; }
        .print-button { position: fixed; top: 20px; right: 20px; padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 5px; cursor: pointer; font-size: 14px; }
        @media print { .print-button { display: none; } }
    </style>
</head>
<body>
    <button class="print-button" onclick="window.print()">PDFで保存</button>
    
    <!-- Page 1 -->
    <div class="page">
        <div class="header">
            <div>
                ${logoBase64 ? 
                  `<img src="${logoBase64}" alt="ロゴ" style="max-height: 40px; max-width: 150px;">` : 
                  `<div class="logo">${data.company || 'ロゴ'}</div>`
                }
            </div>
            <div>
                <div class="website">${data.website || 'Webアドレス'}</div>
            </div>
        </div>

        <div class="date-company">
            <div>${data.releaseDate || 'release_date（日付）'}</div>
            <div>${data.company || '社名・住所'}</div>
        </div>

        <div style="text-align: center; margin: 40px 0;">
            ${imageBase64s.length > 0 ? 
              `<img src="${imageBase64s[0]}" alt="Photo 1" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
              `<div class="photo-placeholder photo1">Photo 1</div>`
            }
        </div>

        <div class="main-title">${data.title || '見出し 60'}</div>
        
        <div class="subtitle">${data.subtitle || 'サブタイトル 100'}</div>

        <div class="summary">${data.overview || 'summary 140'}</div>

        <div class="main-content">${data.background || '全体概要 400'}</div>

        <div class="contact-section">
            <div class="contact-title">問い合わせ先</div>
            <div class="contact-note">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div class="contact-details">
                ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ''}
                ${data.contactDepartment ? `部署：${data.contactDepartment}<br>` : ''}
                ${data.contactPhone ? `電話：${data.contactPhone}<br>` : ''}
                ${data.contactEmail ? `メール：${data.contactEmail}<br>` : ''}
                ${data.contactAddress ? `住所：${data.contactAddress}` : ''}
            </div>
        </div>
    </div>

    <!-- Page 2 -->
    <div class="page page-break">
        <div class="header">
            <div>
                ${logoBase64 ? 
                  `<img src="${logoBase64}" alt="ロゴ" style="max-height: 40px; max-width: 150px;">` : 
                  `<div class="logo">${data.company || 'ロゴ'}</div>`
                }
            </div>
            <div>
                <div class="website">${data.website || 'Webアドレス'}</div>
            </div>
        </div>

        <div class="date-company">
            <div>${data.releaseDate || 'release_date（日付）'}</div>
            <div>${data.company || '社名・住所'}</div>
        </div>

        <div class="two-column">
            <div class="target-market">
                <h3>ターゲット・市場について</h3>
                <p>${data.targetUser || 'ターゲット・市場について 200'}</p>
            </div>
            <div style="text-align: right;">
              ${imageBase64s.length > 1 ? 
                `<img src="${imageBase64s[1]}" alt="Photo 2" style="width: 300px; height: 225px; object-fit: cover; border: 1px solid #ddd;">` :
                `<div class="photo-placeholder" style="width: 300px; height: 225px; margin-left: auto;">Photo 2</div>`
              }
            </div>
        </div>

        <div class="features-section">
            <h3>特徴について</h3>
            ${(() => {
              if (Array.isArray(data.features)) {
                return data.features.map((feature, index) => 
                  `<div class="feature-item">
                    <div class="feature-title">特徴${index + 1}</div>
                    <div>${feature}</div>
                  </div>`
                ).join('');
              } else if (data.features && typeof data.features === 'string') {
                const featuresArray = data.features.split('\n').filter(f => f.trim());
                return featuresArray.slice(0, 3).map((feature, index) => 
                  `<div class="feature-item">
                    <div class="feature-title">特徴${index + 1}</div>
                    <div>${feature}</div>
                  </div>`
                ).join('');
              }
              return '<div class="feature-item"><div>特徴について３つ　それぞれ100</div></div>';
            })()}
        </div>

        <div style="text-align: center; margin: 30px 0;">
            ${imageBase64s.length > 2 ? 
              `<img src="${imageBase64s[2]}" alt="Photo 3" style="width: 600px; max-height: 400px; object-fit: cover; border: 1px solid #ddd;">` :
              `<div class="photo-placeholder" style="width: 600px; height: 400px; margin: 0 auto;">Photo 3</div>`
            }
        </div>

        <div class="product-overview">
            <h3>製品概要</h3>
            <p>${data.productDetails || '製品概要 140'}</p>
        </div>

        <div class="company-section">
            <div class="brand-description">
                <h3>ブランド説明</h3>
                <p>${data.businessDescription || 'ブランド説明 200'}</p>
                <div style="text-align: center; margin: 20px 0;">
                    ${imageBase64s.length > 3 ? 
                      `<img src="${imageBase64s[3]}" alt="Photo 4" style="width: 400px; max-height: 300px; object-fit: cover; border: 1px solid #ddd;">` :
                      `<div class="photo-placeholder" style="width: 400px; height: 300px; margin: 0 auto;">Photo 4</div>`
                    }
                </div>
            </div>
            <div class="company-overview">
                <h3>会社概要</h3>
                <p>${data.companyOverview || '会社概要 200'}</p>
            </div>
        </div>

        <div class="contact-section">
            <div class="contact-title">問い合わせ先</div>
            <div class="contact-note">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div class="contact-details">
                ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ''}
                ${data.contactDepartment ? `部署：${data.contactDepartment}<br>` : ''}
                ${data.contactPhone ? `電話：${data.contactPhone}<br>` : ''}
                ${data.contactEmail ? `メール：${data.contactEmail}<br>` : ''}
                ${data.contactAddress ? `住所：${data.contactAddress}` : ''}
            </div>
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
      // Set timeout for script loading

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
