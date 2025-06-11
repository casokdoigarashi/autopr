// PDF Generation matching the yoshidayasuri format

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
  // Additional fields for product info
  productServiceName?: string;
  pricing?: string;
  specifications?: string;
  representative?: string;
  companyAddress?: string;
  establishedDate?: string;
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

      // Create HTML content for PDF printing - yoshidayasuri format
      const htmlContent = `
<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${data.title || 'プレスリリース'}</title>
    <style>
        @page {
            margin: 15mm;
            size: A4;
        }
        body { 
            font-family: 'MS Gothic', 'Hiragino Sans', sans-serif; 
            margin: 0; 
            padding: 0; 
            line-height: 1.4; 
            background: white; 
            font-size: 11px;
        }
        .page { 
            min-height: 100vh; 
            page-break-after: always; 
            padding: 0;
        }
        .page:last-child { page-break-after: avoid; }
        
        /* Header */
        .header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 30px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }
        .header-left {
            display: flex;
            align-items: center;
            gap: 20px;
        }
        .press-release-title {
            font-size: 16px;
            font-weight: bold;
            color: #000;
        }
        .page-info {
            font-size: 10px;
            color: #666;
        }
        .header-right {
            text-align: right;
            font-size: 9px;
            line-height: 1.3;
        }
        .website-url {
            font-size: 10px;
            margin-bottom: 5px;
        }
        .company-info {
            font-size: 9px;
            line-height: 1.2;
        }
        
        /* Main content */
        .main-title {
            font-size: 16px;
            font-weight: bold;
            text-align: center;
            margin: 15px 0 10px 0;
            line-height: 1.3;
            border: 2px solid #000;
            padding: 10px;
        }
        
        .subtitle {
            font-size: 13px;
            text-align: center;
            margin-bottom: 15px;
            font-weight: bold;
        }
        
        .overview-section {
            margin: 15px 0;
            padding: 12px;
            background: #f9f9f9;
            border-left: 4px solid #000;
        }
        
        .two-column {
            display: flex;
            gap: 20px;
            margin: 12px 0;
            align-items: start;
        }
        
        .section-title {
            font-size: 13px;
            font-weight: bold;
            margin: 12px 0 8px 0;
            padding: 4px 0;
            border-bottom: 1px solid #000;
        }
        
        .feature-box {
            margin: 20px 0;
            padding: 15px;
            border: 1px solid #ccc;
            background: #f9f9f9;
        }
        
        .feature-title {
            font-weight: bold;
            margin-bottom: 8px;
            font-size: 12px;
        }
        
        .image-placeholder {
            width: 100%;
            height: 200px;
            border: 1px solid #ccc;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #f0f0f0;
            margin: 15px 0;
            font-size: 11px;
            color: #666;
        }
        
        .image-right {
            width: 250px;
            height: 180px;
            border: 1px solid #ccc;
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 11px;
            color: #666;
        }
        
        /* Product specs box */
        .product-specs {
            border: 2px solid #000;
            padding: 20px;
            margin: 30px 0;
            background: #f9f9f9;
        }
        
        .specs-title {
            font-size: 16px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
        }
        
        .specs-grid {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 10px 20px;
            font-size: 11px;
        }
        
        .specs-label {
            font-weight: bold;
            white-space: nowrap;
        }
        
        /* Company info box */
        .company-box {
            border: 2px solid #000;
            padding: 20px;
            margin: 30px 0;
            background: #f9f9f9;
        }
        
        .company-title {
            font-size: 16px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 20px;
        }
        
        /* Contact section */
        .contact-section {
            border-top: 2px solid #000;
            padding-top: 10px;
            margin-top: 15px;
            margin-bottom: 10px;
            font-size: 9px;
        }
        
        .contact-title {
            font-weight: bold;
            margin-bottom: 10px;
        }
        
        .contact-details {
            line-height: 1.4;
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
            z-index: 1000;
        }
        
        @media print { 
            .print-button { display: none; }
        }
    </style>
</head>
<body>
    <button class="print-button" onclick="window.print()">PDFで保存</button>
    
    <!-- Page 1 -->
    <div class="page">
        <div class="header">
            <div class="header-left">
                ${logoBase64 ? 
                  `<img src="${logoBase64}" alt="Company Logo" style="width: 80px; height: auto; margin-bottom: 10px;">` :
                  `<div style="width: 80px; height: 40px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; margin-bottom: 10px; font-size: 10px;">ロゴ</div>`
                }
                <div class="press-release-title">Press Release</div>
                <div class="page-info">${data.releaseDate || '2025.5'} | 1 / 3</div>
            </div>
            <div class="header-right">
                <div class="website-url">${data.website || 'https://company.com/'}</div>
                <div class="company-info">
                    ${data.company || '会社名'}<br>
                    ${data.companyAddress || '住所'}
                </div>
            </div>
        </div>

        ${imageBase64s.length > 0 ? 
          `<div style="text-align: center; margin: 12px 0;">
            <img src="${imageBase64s[0]}" alt="製品画像" style="max-width: 320px; max-height: 160px; object-fit: contain; border: 1px solid #ddd;">
          </div>` :
          `<div style="width: 100%; height: 120px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 12px 0; font-size: 11px; color: #666;">製品画像</div>`
        }

        <div class="main-title">${data.title || 'プレスリリースタイトル'}</div>
        
        <div class="subtitle">${data.subtitle || data.productServiceName || 'サブタイトル'}</div>

        <div class="overview-section" style="margin-bottom: 12px; font-size: 11px; line-height: 1.4;">
            ${data.overview || 'プレスリリースの概要文がここに入ります。'}
        </div>

        <div class="section-title">背景・開発経緯</div>
        <p style="margin-bottom: 10px; font-size: 10px; line-height: 1.3;">${data.background || '開発の背景や経緯について説明します。市場ニーズや技術革新の背景を詳しく記載し、なぜこの製品・サービスが必要とされているかを明確に説明します。'}</p>

        <div class="two-column" style="margin-bottom: 10px;">
            <div style="flex: 1.2;">
                <div class="section-title">製品・サービス詳細</div>
                <p style="margin-bottom: 8px; font-size: 10px; line-height: 1.3;">${data.productDetails || '製品・サービスの詳細な機能や特徴について説明します。技術的な革新性や独自性、ユーザーにとってのメリットを具体的に記載します。'}</p>
                
                <!-- カラーバリエーション - コンパクト表示 -->
                <div style="margin-top: 6px; padding: 4px; background: #f8f9fa; border-radius: 2px;">
                    <div style="font-weight: bold; margin-bottom: 4px; font-size: 9px;">カラーバリエーション</div>
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px; max-width: 120px; margin-bottom: 3px;">
                        <div style="width: 22px; height: 12px; background: #ff6b6b; border: 1px solid #ddd; border-radius: 1px;"></div>
                        <div style="width: 22px; height: 12px; background: #4ecdc4; border: 1px solid #ddd; border-radius: 1px;"></div>
                        <div style="width: 22px; height: 12px; background: #45b7d1; border: 1px solid #ddd; border-radius: 1px;"></div>
                        <div style="width: 22px; height: 12px; background: #96ceb4; border: 1px solid #ddd; border-radius: 1px;"></div>
                        <div style="width: 22px; height: 12px; background: #ffeaa7; border: 1px solid #ddd; border-radius: 1px;"></div>
                        <div style="width: 22px; height: 12px; background: #dda0dd; border: 1px solid #ddd; border-radius: 1px;"></div>
                        <div style="width: 22px; height: 12px; background: #98d8c8; border: 1px solid #ddd; border-radius: 1px;"></div>
                        <div style="width: 22px; height: 12px; background: #f7dc6f; border: 1px solid #ddd; border-radius: 1px;"></div>
                    </div>
                    <div style="font-size: 7px; color: #666;">計8色展開</div>
                </div>
            </div>
            <div style="flex: 0.8;">
              ${imageBase64s.length > 1 ? 
                `<img src="${imageBase64s[1]}" alt="画像2" style="width: 100%; max-height: 100px; object-fit: contain; border: 1px solid #ddd;">` :
                `<div class="image-right" style="height: 100px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 9px; color: #666;">画像</div>`
              }
            </div>
        </div>

        <!-- お問い合わせ情報をページ1のフッターに移動 - 1ページ内収まるよう調整 -->
        <div style="margin-top: 10px;">
            <div class="contact-section">
                <div class="contact-title">本リリースに関するお問い合わせ▷</div>
                <div style="font-size: 7px; margin-bottom: 3px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
                <div class="contact-details" style="line-height: 1.2; font-size: 8px;">
                    ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ''}
                    ${data.contactDepartment ? `部署：${data.contactDepartment}<br>` : ''}
                    ${data.contactPhone ? `TEL：${data.contactPhone}<br>` : ''}
                    ${data.contactEmail ? `E-mail：${data.contactEmail}<br>` : ''}
                    ${data.contactAddress ? `住所：${data.contactAddress}` : ''}
                </div>
            </div>
        </div>
    </div>

    <!-- Page 2 -->
    <div class="page">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
                <div class="page-info">${data.releaseDate || '2025.5'} | 2 / 3</div>
            </div>
            <div class="header-right">
                <div class="website-url">${data.website || 'https://company.com/'}</div>
                <div class="company-info">
                    ${data.company || '会社名'}<br>
                    ${data.companyAddress || '住所'}
                </div>
            </div>
        </div>

        ${imageBase64s.length > 2 ? 
          `<div style="text-align: center; margin: 20px 0;">
            <img src="${imageBase64s[2]}" alt="画像3" style="max-width: 500px; height: auto; border: 1px solid #ddd;">
          </div>` :
          `<div class="image-placeholder">画像3</div>`
        }

        <div class="feature-section">
            <div class="section-title">特徴・強み</div>
            <div class="feature-content" style="display: flex; gap: 20px; margin: 20px 0;">
                <div style="flex: 1;">
                    <p style="font-size: 12px; line-height: 1.6;">${data.features || '主な特徴や競合優位性について詳しく説明します。独自技術や特許技術、ユーザビリティの向上、コスト削減効果など、製品・サービスの価値提案を明確に示します。'}</p>
                </div>
                <div style="flex: 1;">
                    ${imageBase64s.length > 3 ? 
                      `<img src="${imageBase64s[3]}" alt="特徴画像" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 150px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">特徴画像</div>`
                    }
                </div>
            </div>
        </div>

        <!-- 3つの特徴項目 -->
        <div class="three-features" style="margin: 30px 0;">
            <div class="feature-item" style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">職人の手で、一本ずつ丁寧に「目立て」</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">ヤスリの刃は、「たがね」と呼ばれる鋼を打ち込んで立てて作られます。この工程は「目立て」と呼ばれ、専用の目立て機を用いながら、職人が一本ずつ丁寧に仕上げています。</p>
            </div>
            <div class="feature-item" style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">はじめての爪ヤスリにもおすすめ</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">ヤスリ目の幅は従来品より広く、削りやすさにもこだわりました。"押しても、引いても"使えるから、初めて使う方でも簡単にケアできる設計です。</p>
            </div>
            <div class="feature-item" style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">軽くて丈夫、環境にもやさしいアルミニウム製</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">素材は、缶などにも使われるリサイクル率90％以上のアルミニウム。とっても軽くて扱いやすく、長さ10cm・厚さ1mm・重さはたったの4g。</p>
            </div>
        </div>



    </div>

    <!-- Page 3 -->
    <div class="page">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
                <div class="page-info">${data.releaseDate || '2025.5'} | 3 / 3</div>
            </div>
            <div class="header-right">
                <div class="website-url">${data.website || 'https://company.com/'}</div>
                <div class="company-info">
                    ${data.company || '会社名'}<br>
                    ${data.companyAddress || '住所'}
                </div>
            </div>
        </div>

        <!-- 商品概要セクションを削除（製品詳細と重複のため） -->
        
        <div class="company-section" style="display: flex; gap: 30px;">
            <div style="flex: 1;">
                <div class="company-title">会社概要</div>
                <div style="margin-bottom: 15px;">
                    <strong>${data.company || '会社名'}</strong>
                </div>
                <div class="specs-grid">
                    <div class="specs-label">代表取締役</div>
                    <div>${data.representative || '代表者名'}</div>
                    <div class="specs-label">所在地</div>
                    <div>${data.companyAddress || '会社住所'}</div>
                    <div class="specs-label">Tel</div>
                    <div>${data.contactPhone || '電話番号'}</div>
                    <div class="specs-label">Fax</div>
                    <div>${data.contactPhone ? data.contactPhone.replace(/(\d{4})-(\d{2})-(\d{4})/, '$1-$2-4151') : 'FAX番号'}</div>
                    <div class="specs-label">創業</div>
                    <div>${data.establishedDate || '設立年'}</div>
                    <div class="specs-label">事業内容</div>
                    <div>${data.businessDescription || '事業内容'}</div>
                    <div class="specs-label">URL</div>
                    <div>${data.website || 'https://company.com/'}</div>
                </div>
                <div style="margin-top: 15px; font-size: 10px; line-height: 1.5;">
                    ${data.companyOverview || '会社の詳細説明がここに入ります。'}
                </div>
            </div>
            
            <div style="flex: 1;">
                <div class="company-images" style="display: flex; flex-direction: column; gap: 15px;">
                    ${imageBase64s.length > 4 ? 
                      `<img src="${imageBase64s[4]}" alt="会社画像1" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像1</div>`
                    }
                    ${imageBase64s.length > 5 ? 
                      `<img src="${imageBase64s[5]}" alt="会社画像2" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像2</div>`
                    }
                    ${imageBase64s.length > 6 ? 
                      `<img src="${imageBase64s[6]}" alt="会社画像3" style="width: 100%; height: auto; border: 1px solid #ddd;">` :
                      `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像3</div>`
                    }
                </div>
            </div>
        </div>

        <div class="contact-section">
            <div class="contact-title">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div class="contact-details">
                ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ''}
                ${data.contactDepartment ? `部署：${data.contactDepartment}<br>` : ''}
                ${data.contactPhone ? `TEL：${data.contactPhone}<br>` : ''}
                ${data.contactEmail ? `E-mail：${data.contactEmail}<br>` : ''}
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