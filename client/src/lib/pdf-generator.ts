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
        body { font-family: 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', Meiryo, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; line-height: 1.4; background: white; font-size: 13px; }
        .page { height: auto; page-break-after: always; }
        .page:last-child { page-break-after: avoid; }
        .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 10px; border-bottom: 1px solid #ddd; }
        .logo { font-size: 12px; font-weight: bold; }
        .website { font-size: 11px; color: #666; }
        .date-company { text-align: right; font-size: 11px; line-height: 1.2; }
        .main-title { font-size: 24px; font-weight: bold; margin: 20px 0 15px 0; line-height: 1.2; }
        .subtitle { font-size: 14px; margin-bottom: 20px; color: #444; line-height: 1.3; }
        .summary { font-size: 13px; margin-bottom: 20px; padding: 12px; background: #f8f9fa; border-left: 3px solid #007bff; line-height: 1.3; }
        .main-content { font-size: 13px; margin-bottom: 25px; line-height: 1.5; }
        .two-column { display: grid; grid-template-columns: 1fr 300px; gap: 20px; margin: 20px 0; align-items: start; }
        .target-market { font-size: 13px; }
        .features-section { margin: 20px 0; }
        .feature-item { margin: 10px 0; padding: 8px; background: #f8f9fa; border-radius: 3px; }
        .feature-title { font-weight: bold; margin-bottom: 3px; font-size: 12px; }
        .product-overview { font-size: 13px; margin: 15px 0; }
        .company-section { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
        .brand-description, .company-overview { font-size: 13px; }
        .contact-section { background: #f8f9fa; padding: 15px; margin-top: 25px; border-radius: 3px; }
        .contact-title { font-weight: bold; font-size: 14px; margin-bottom: 8px; }
        .contact-note { font-size: 11px; margin-bottom: 10px; color: #666; }
        .contact-details { font-size: 12px; line-height: 1.4; }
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

        <div style="text-align: center; margin: 15px 0;">
            ${imageBase64s.length > 0 ? 
              `<img src="${imageBase64s[0]}" alt="Photo 1" style="width: 60%; height: auto; border: 1px solid #ddd;">` :
              `<div style="width: 60%; height: 150px; margin: 0 auto; background: #f0f0f0; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px; aspect-ratio: 4/3;">Photo 1</div>`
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

        <div class="two-column">
            <div class="target-market">
                <h3>ターゲット・市場について</h3>
                <p>${data.targetUser || 'ターゲット・市場について 200'}</p>
            </div>
            <div style="text-align: right;">
              ${imageBase64s.length > 1 ? 
                `<img src="${imageBase64s[1]}" alt="Photo 2" style="width: 250px; height: 180px; object-fit: cover; border: 1px solid #ddd;">` :
                `<div style="width: 250px; height: 180px; margin-left: auto; background: #f0f0f0; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px;">Photo 2</div>`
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

    <!-- Page 3 -->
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
            ${imageBase64s.length > 2 ? 
              `<img src="${imageBase64s[2]}" alt="Photo 3" style="width: 350px; max-height: 200px; object-fit: cover; border: 1px solid #ddd;">` :
              `<div style="width: 350px; height: 200px; margin: 0 auto; background: #f0f0f0; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px;">Photo 3</div>`
            }
        </div>

        <div class="product-overview">
            <h3 style="margin: 10px 0 5px 0;">製品概要</h3>
            <p style="margin: 0 0 15px 0;">${data.productDetails || '製品概要 140'}</p>
        </div>

        <div class="company-section" style="margin: 15px 0;">
            <div class="brand-description">
                <h3 style="margin: 10px 0 5px 0;">ブランド説明</h3>
                <p style="margin: 0 0 10px 0;">${data.businessDescription || 'ブランド説明 200'}</p>
                <div style="text-align: center; margin: 8px 0;">
                    ${imageBase64s.length > 3 ? 
                      `<img src="${imageBase64s[3]}" alt="Photo 4" style="width: 250px; max-height: 150px; object-fit: cover; border: 1px solid #ddd;">` :
                      `<div style="width: 250px; height: 150px; margin: 0 auto; background: #f0f0f0; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px;">Photo 4</div>`
                    }
                </div>
            </div>
            <div class="company-overview">
                <h3 style="margin: 10px 0 5px 0;">会社概要</h3>
                <p style="margin: 0 0 15px 0;">${data.companyOverview || '会社概要 200'}</p>
            </div>
        </div>

        <div class="contact-section" style="margin-top: 15px;">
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