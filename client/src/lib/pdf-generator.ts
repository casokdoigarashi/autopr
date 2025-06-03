// PDF Generation using browser print functionality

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
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}

export function generatePDF(data: PressReleaseData): Promise<void> {
  return new Promise(async (resolve, reject) => {
    try {
      // Convert logo and images to base64
      const logoBase64 = data.logo ? await fileToBase64(data.logo) : '';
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
        body { font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif; max-width: 800px; margin: 0 auto; padding: 15px; line-height: 1.4; background: white; font-size: 12px; }
        .page { height: auto; page-break-after: avoid; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px; padding-bottom: 8px; border-bottom: 1px solid #ddd; }
        .logo { font-size: 12px; font-weight: bold; }
        .website { font-size: 10px; color: #666; }
        .date-company { text-align: right; font-size: 10px; line-height: 1.2; }
        .main-title { font-size: 20px; font-weight: bold; margin: 15px 0 10px 0; line-height: 1.2; }
        .subtitle { font-size: 13px; margin-bottom: 15px; color: #444; line-height: 1.3; }
        .summary { font-size: 11px; margin-bottom: 15px; padding: 8px; background: #f8f9fa; border-left: 3px solid #007bff; line-height: 1.3; }
        .main-content { font-size: 11px; margin-bottom: 15px; line-height: 1.4; }
        .contact-section { background: #f8f9fa; padding: 10px; margin-top: 15px; border-radius: 3px; }
        .contact-title { font-weight: bold; font-size: 12px; margin-bottom: 5px; }
        .contact-note { font-size: 9px; margin-bottom: 8px; color: #666; }
        .contact-details { font-size: 10px; line-height: 1.4; }
        .print-button { position: fixed; top: 20px; right: 20px; padding: 8px 15px; background: #007bff; color: white; border: none; border-radius: 3px; cursor: pointer; font-size: 12px; z-index: 1000; }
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

        <div style="text-align: center; margin: 10px 0;">
            ${imageBase64s.length > 0 ? 
              `<img src="${imageBase64s[0]}" alt="Photo 1" style="width: 50%; height: auto; border: 1px solid #ddd;">` :
              `<div style="width: 50%; height: 120px; margin: 0 auto; background: #f0f0f0; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #666; font-size: 10px;">Photo 1</div>`
            }
        </div>

        <div class="main-title">${(data.title || '見出し').substring(0, 30)}</div>
        
        <div class="subtitle">${(data.subtitle || 'サブタイトル').substring(0, 50)}</div>

        <div class="summary">${(data.overview || 'summary').substring(0, 80)}</div>

        <div class="main-content">${(data.background || '全体概要').substring(0, 200)}</div>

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
        
        // Wait for images to load
        setTimeout(() => {
          printWindow.print();
          resolve();
        }, 1000);
      } else {
        reject(new Error('ポップアップブロックが有効になっています。ポップアップを許可してください。'));
      }
    } catch (error) {
      reject(error);
    }
  });
}

export function ensureJsPDFLoaded(): Promise<void> {
  return Promise.resolve();
}