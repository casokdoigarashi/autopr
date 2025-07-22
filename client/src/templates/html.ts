import type { FormData } from "@/pages/create";

export function generateHtml(
    data: FormData,
    logoBase64: string,
    imageBase64s: string[],
): string {
    return `<!DOCTYPE html>
<html lang="ja">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>プレビュー - ${data.title}</title>
    <style>
        /* PDF レイアウトに正確に合わせたプレビュー */
        @page { margin: 0; size: A4; }
        * { box-sizing: border-box; }
        body { 
            font-family: 'MS Gothic', 'Hiragino Sans', monospace; 
            margin: 0; 
            padding: 0; 
            background: #e5e5e5; 
            font-size: 8px; 
            line-height: 1.2;
        }
        .preview-container {
            max-width: 100%;
            margin: 20px auto;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .page { 
            width: 595px; /* A4 width in points */
            height: 842px; /* A4 height in points */
            background: white;
            margin: 0 auto 20px auto;
            position: relative;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }
        
        /* ヘッダー・フッター */
        .header-footer-content {
            position: absolute;
            left: 28px;
            right: 28px;
            top: 20px;
            height: 80px;
            border-bottom: 1px solid #000;
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            padding-bottom: 8px;
        }
        .header-left {
            display: flex;
            flex-direction: column;
        }
        .header-logo {
            width: 80px;
            height: 40px;
            border: 1px solid #ccc;
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 8px;
            margin-bottom: 5px;
        }
        .header-logo img {
            max-width: 80px;
            max-height: 40px;
            object-fit: contain;
        }
        .press-release-text {
            font-size: 10px;
            font-weight: bold;
            margin-bottom: 2px;
        }
        .page-info {
            font-size: 8px;
        }
        .header-right {
            text-align: right;
            font-size: 8px;
            line-height: 1.2;
            max-width: 200px;
        }
        
        /* ページ1レイアウト */
        .main-image {
            position: absolute;
            left: 28px;
            top: 116px;
            width: 539px;
            height: 255px;
            border: 1px solid #ddd;
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 12px;
            color: #666;
        }
        .main-image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        
        .title-section {
            position: absolute;
            left: 28px;
            right: 28px;
            top: 390px;
            text-align: center;
        }
        .main-title {
            font-size: 18px;
            font-weight: bold;
            line-height: 1.3;
            margin-bottom: 15px;
        }
        .subtitle {
            font-size: 12px;
            font-weight: bold;
            margin-bottom: 20px;
        }
        
        .overview-section {
            position: absolute;
            left: 28px;
            right: 28px;
            top: 470px;
            font-size: 8px;
            line-height: 1.4;
        }
        
        .background-section {
            position: absolute;
            left: 28px;
            top: 530px;
            width: 295px;
        }
        .background-title {
            font-size: 10px;
            font-weight: bold;
            margin-bottom: 8px;
        }
        .background-text {
            font-size: 8px;
            line-height: 1.4;
        }
        
        .background-image {
            position: absolute;
            left: 347px;
            top: 568px;
            width: 222px;
            height: 164px;
            border: 1px solid #ddd;
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            color: #666;
        }
        .background-image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        
        /* ページ2レイアウト */
        .product-section {
            position: absolute;
            left: 279px;
            top: 117px;
            width: 285px;
        }
        .product-title {
            font-size: 10px;
            font-weight: bold;
            margin-bottom: 8px;
        }
        .product-text {
            font-size: 8px;
            line-height: 1.4;
        }
        
        .product-image {
            position: absolute;
            left: 28px;
            top: 153px;
            width: 224px;
            height: 164px;
            border: 1px solid #ddd;
            background: #f0f0f0;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 10px;
            color: #666;
        }
        .product-image img {
            width: 100%;
            height: 100%;
            object-fit: cover;
        }
        
        .features-section {
            position: absolute;
            left: 28px;
            top: 340px;
            right: 28px;
        }
        .features-title {
            font-size: 10px;
            font-weight: bold;
            margin-bottom: 8px;
        }
        .features-text {
            font-size: 8px;
            line-height: 1.4;
        }
        
        .target-section {
            position: absolute;
            left: 28px;
            top: 450px;
            right: 28px;
        }
        .target-title {
            font-size: 10px;
            font-weight: bold;
            margin-bottom: 8px;
        }
        .target-text {
            font-size: 8px;
            line-height: 1.4;
        }
        
        /* ページ3レイアウト - 会社情報 */
        .company-overview-section {
            position: absolute;
            left: 28px;
            top: 117px;
            right: 28px;
        }
        .company-overview-title {
            font-size: 12px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 15px;
            border: 2px solid #000;
            padding: 10px;
        }
        .company-overview-text {
            font-size: 8px;
            line-height: 1.4;
            margin-bottom: 20px;
        }
        
        .contact-grid {
            display: grid;
            grid-template-columns: auto 1fr;
            gap: 5px 15px;
            font-size: 8px;
            line-height: 1.3;
        }
        .contact-label {
            font-weight: bold;
            white-space: nowrap;
        }
        
        /* フッター */
        .footer-contact {
            position: absolute;
            left: 28px;
            right: 28px;
            bottom: 20px;
            border-top: 1px solid #000;
            padding-top: 10px;
            font-size: 8px;
        }
        .footer-contact-title {
            font-weight: bold;
            margin-bottom: 5px;
        }
        .footer-contact-note {
            font-size: 7px;
            margin-bottom: 8px;
            color: #666;
        }
        .footer-contact-info {
            line-height: 1.3;
        }
        
        .page-number {
            position: absolute;
            bottom: 5px;
            right: 28px;
            font-size: 8px;
        }
    </style>
</head>
<body>
    <div class="preview-container">
        <!-- Page 1 -->
        <div class="page">
            <!-- ヘッダー -->
            <div class="header-footer-content">
                <div class="header-left">
                    <div class="header-logo">
                        ${logoBase64 ? `<img src="${logoBase64}" alt="Company Logo">` : "ロゴ"}
                    </div>
                    <div class="press-release-text">Press Release</div>
                    <div class="page-info">${data.releaseDate || "2025.5"} | 1 / 3</div>
                </div>
                <div class="header-right">
                    <div>${data.website || "https://company.com/"}</div>
                    <div>${data.company || "会社名"}</div>
                    <div>${data.companyAddress || "住所"}</div>
                </div>
            </div>

            <!-- メイン画像 -->
            <div class="main-image">
                ${imageBase64s.length > 0 ? `<img src="${imageBase64s[0]}" alt="製品画像">` : "製品画像"}
            </div>

            <!-- タイトル -->
            <div class="title-section">
                <div class="main-title">${data.title || "プレスリリースタイトル"}</div>
                <div class="subtitle">${data.subtitle || data.productServiceName || "サブタイトル"}</div>
            </div>

            <!-- 概要 -->
            <div class="overview-section">
                ${data.overview || "プレスリリースの概要文がここに入ります。"}
            </div>

            <!-- 背景・開発経緯 -->
            <div class="background-section">
                <div class="background-title">背景・開発経緯</div>
                <div class="background-text">${data.background || "開発の背景や経緯について説明します。"}</div>
            </div>

            <!-- 背景画像 -->
            <div class="background-image">
                ${imageBase64s.length > 1 ? `<img src="${imageBase64s[1]}" alt="背景画像">` : "背景画像"}
            </div>

            <div class="page-number">1/3</div>
        </div>

        <!-- Page 2 -->
        <div class="page">
            <!-- ヘッダー -->
            <div class="header-footer-content">
                <div class="header-left">
                    <div class="header-logo">
                        ${logoBase64 ? `<img src="${logoBase64}" alt="Company Logo">` : "ロゴ"}
                    </div>
                    <div class="press-release-text">Press Release</div>
                    <div class="page-info">${data.releaseDate || "2025.5"} | 2 / 3</div>
                </div>
                <div class="header-right">
                    <div>${data.website || "https://company.com/"}</div>
                    <div>${data.company || "会社名"}</div>
                    <div>${data.companyAddress || "住所"}</div>
                </div>
            </div>

            <!-- 製品・サービス詳細 -->
            <div class="product-section">
                <div class="product-title">製品・サービス詳細</div>
                <div class="product-text">${data.productDetails || "製品・サービスの詳細について説明します。"}</div>
            </div>

            <!-- 製品画像 -->
            <div class="product-image">
                ${imageBase64s.length > 2 ? `<img src="${imageBase64s[2]}" alt="製品画像">` : "製品画像"}
            </div>

            <!-- 特徴・強み -->
            <div class="features-section">
                <div class="features-title">特徴・強み</div>
                <div class="features-text">${data.features || "製品・サービスの特徴や強みについて説明します。"}</div>
            </div>

            <!-- ターゲットユーザー -->
            <div class="target-section">
                <div class="target-title">ターゲットユーザー</div>
                <div class="target-text">${data.targetUser || "想定されるターゲットユーザーについて説明します。"}</div>
            </div>

            <div class="page-number">2/3</div>
        </div>

        <!-- Page 3 -->
        <div class="page">
            <!-- ヘッダー -->
            <div class="header-footer-content">
                <div class="header-left">
                    <div class="header-logo">
                        ${logoBase64 ? `<img src="${logoBase64}" alt="Company Logo">` : "ロゴ"}
                    </div>
                    <div class="press-release-text">Press Release</div>
                    <div class="page-info">${data.releaseDate || "2025.5"} | 3 / 3</div>
                </div>
                <div class="header-right">
                    <div>${data.website || "https://company.com/"}</div>
                    <div>${data.company || "会社名"}</div>
                    <div>${data.companyAddress || "住所"}</div>
                </div>
            </div>

            <!-- 会社概要 -->
            <div class="company-overview-section">
                <div class="company-overview-title">会社概要</div>
                <div class="company-overview-text">${data.companyOverview || "会社の概要について説明します。"}</div>
                
                <div class="contact-grid">
                    <div class="contact-label">会社名</div>
                    <div>${data.company || ""}</div>
                    
                    <div class="contact-label">設立</div>
                    <div>${data.establishedDate || ""}</div>
                    
                    <div class="contact-label">代表者</div>
                    <div>${data.representative || ""}</div>
                    
                    <div class="contact-label">事業内容</div>
                    <div>${data.businessDescription || ""}</div>
                    
                    <div class="contact-label">所在地</div>
                    <div>${data.companyAddress || ""}</div>
                    
                    <div class="contact-label">電話</div>
                    <div>${data.companyPhone || ""}</div>
                    
                    <div class="contact-label">FAX</div>
                    <div>${data.companyFax || ""}</div>
                    
                    <div class="contact-label">ウェブサイト</div>
                    <div>${data.website || ""}</div>
                </div>
            </div>

            <!-- フッター -->
            <div class="footer-contact">
                <div class="footer-contact-title">本リリースに関するお問い合わせ▷</div>
                <div class="footer-contact-note">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
                <div class="footer-contact-info">
                    ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ""}
                    ${data.contactDepartment ? `部署：${data.contactDepartment}<br>` : ""}
                    ${data.contactPhone ? `TEL：${data.contactPhone}<br>` : ""}
                    ${data.contactEmail ? `E-mail：${data.contactEmail}<br>` : ""}
                    ${data.contactAddress ? `住所：${data.contactAddress}` : ""}
                </div>
            </div>

            <div class="page-number">3/3</div>
        </div>
    </div>
</body>
</html>`;
}
