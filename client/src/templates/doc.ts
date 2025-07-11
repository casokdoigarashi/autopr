import type { FormData } from "@/pages/create";

export function generateDocument(
  data: FormData,
  imageBase64s: string[],
): string {
  return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head>
    <meta charset="utf-8">
    <title>${data.title || "プレスリリース"}</title>
    <style>
        @page { margin: 15mm; size: A4; }
        body { font-family: 'MS Gothic', 'Hiragino Sans', sans-serif; margin: 0; padding: 20px; line-height: 1.4; background: white; font-size: 11pt; }
        .page-break { page-break-before: always; }
        .header { display: table; width: 100%; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        .header-left { display: table-cell; vertical-align: top; }
        .header-right { display: table-cell; vertical-align: top; text-align: right; font-size: 9pt; line-height: 1.3; }
        .press-release-title { font-size: 16pt; font-weight: bold; color: #000; }
        .main-title { font-size: 18pt; font-weight: bold; text-align: center; margin: 30px 0 20px 0; line-height: 1.3; border: 2px solid #000; padding: 15px; }
        .subtitle { font-size: 14pt; text-align: center; margin-bottom: 30px; font-weight: bold; }
        .overview-section { margin: 30px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #000; }
        .section-title { font-size: 14pt; font-weight: bold; margin: 20px 0 10px 0; padding: 5px 0; border-bottom: 1px solid #000; }
        .feature-box { margin: 20px 0; padding: 15px; border: 1px solid #ccc; background: #f9f9f9; }
        .contact-section { border-top: 2px solid #000; padding-top: 15px; margin-top: 40px; font-size: 10pt; }
        .two-column { display: table; width: 100%; margin: 30px 0; }
        .two-column-left { display: table-cell; width: 60%; vertical-align: top; padding-right: 30px; }
        .two-column-right { display: table-cell; width: 40%; vertical-align: top; }
        .product-specs { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .specs-title { font-size: 16pt; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .specs-table { width: 100%; border-collapse: collapse; font-size: 11pt; }
        .specs-table td { padding: 5px 10px; border-bottom: 1px solid #ddd; }
        .specs-label { font-weight: bold; width: 30%; }
        .company-box { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .company-title { font-size: 16pt; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .image-container { text-align: center; margin: 20px 0; }
        .image-side { width: 100%; margin-bottom: 20px; }
        .images-row { text-align: center; margin: 30px 0; }
        .images-row img { width: 200px; height: auto; margin: 0 10px; border: 1px solid #ddd; }
        .page-number { text-align: right; font-size: 10pt; margin-top: 20px; }
    </style>
</head>
<body>
    <!-- Page 1 -->
    <div class="header">
        <div class="header-left">
            <div class="press-release-title">Press Release</div>
        </div>
        <div class="header-right">
            <div>${data.website || "https://company.com/"}</div>
            <div>${data.company || "会社名"}<br>${
              data.companyAddress || "住所"
            }</div>
        </div>
    </div>

    ${
      imageBase64s.length > 0
        ? `<div class="image-container"><img src="${imageBase64s[0]}" alt="製品画像" style="max-width: 350px; height: auto; border: 1px solid #ddd;"></div>`
        : `<div style="width: 100%; height: 180px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 15px 0;">製品画像</div>`
    }

    <div class="main-title">${data.title || "プレスリリースタイトル"}</div>
    <div class="subtitle">${
      data.subtitle || data.productServiceName || "サブタイトル"
    }</div>
    <div class="overview-section">${
      data.overview || "プレスリリースの概要文がここに入ります。"
    }</div>

    <div class="section-title">背景・開発経緯</div>
    <p>${
      data.background ||
      "開発の背景や経緯について説明します。市場ニーズや技術革新の背景を詳しく記載し、なぜこの製品・サービスが必要とされているかを明確に説明します。"
    }</p>

    <div class="two-column">
        <div class="two-column-left">
            <div class="section-title">製品・サービス詳細</div>
            <p>${
              data.productDetails ||
              "製品・サービスの詳細な機能や特徴について説明します。技術的な革新性や独自性、ユーザーにとってのメリットを具体的に記載します。"
            }</p>
        </div>
        <div class="two-column-right">
          ${
            imageBase64s.length > 1
              ? `<img src="${imageBase64s[1]}" alt="画像2" class="image-side" style="border: 1px solid #ddd;">`
              : `<div style="width: 100%; height: 180px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center;">画像</div>`
          }
        </div>
    </div>

    <div class="contact-section">
        <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
        <div style="font-size: 9pt; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
        <div>
            ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ""}
            ${
              data.contactDepartment
                ? `部署：${data.contactDepartment}<br>`
                : ""
            }
            ${data.contactPhone ? `TEL：${data.contactPhone}<br>` : ""}
            ${data.contactEmail ? `E-mail：${data.contactEmail}<br>` : ""}
            ${data.contactAddress ? `住所：${data.contactAddress}` : ""}
        </div>
    </div>
    <div class="page-number">1/3</div>

    <!-- Page 2 -->
    <div class="page-break">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
            </div>
            <div class="header-right">
                <div>${data.website || "https://company.com/"}</div>
                <div>${data.company || "会社名"}<br>${
                  data.companyAddress || "住所"
                }</div>
            </div>
        </div>

        ${
          imageBase64s.length > 2
            ? `<div class="image-container"><img src="${imageBase64s[2]}" alt="画像3" style="max-width: 500px; height: auto; border: 1px solid #ddd;"></div>`
            : `<div style="width: 100%; height: 200px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 30px 0;">製品画像</div>`
        }

        <div class="feature-box">
            <div class="section-title">特徴・強み</div>
            <p>${
              data.features ||
              "主な特徴や競合優位性について詳しく説明します。独自技術や特許技術、ユーザビリティの向上、コスト削減効果など、製品・サービスの価値提案を明確に示します。"
            }</p>
        </div>

        <div class="product-specs">
            <div class="specs-title">製品仕様</div>
            <table class="specs-table">
                <tr><td class="specs-label">製品名:</td><td>${
                  data.productServiceName || "製品・サービス名"
                }</td></tr>
                <tr><td class="specs-label">価格:</td><td>${
                  data.pricing || "価格設定"
                }</td></tr>
                <tr><td class="specs-label">仕様:</td><td>${
                  data.specifications || "技術仕様・スペック等"
                }</td></tr>
                <tr><td class="specs-label">対象ユーザー:</td><td>${
                  data.targetUser || "ターゲットユーザー"
                }</td></tr>
                <tr><td class="specs-label">販売チャネル:</td><td>${
                  data.salesChannel || "販売チャネル"
                }</td></tr>
            </table>
        </div>

        ${
          imageBase64s.length > 3
            ? `<div class="images-row">
            ${imageBase64s
              .slice(3, 5)
              .map(
                (img, i) =>
                  `<img src="${img}" alt="画像${
                    i + 4
                  }" style="width: 200px; height: auto; border: 1px solid #ddd; margin: 0 10px;">`,
              )
              .join("")}
          </div>`
            : ""
        }

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9pt; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div>
                ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ""}
                ${
                  data.contactDepartment
                    ? `部署：${data.contactDepartment}<br>`
                    : ""
                }
                ${data.contactPhone ? `TEL：${data.contactPhone}<br>` : ""}
                ${data.contactEmail ? `E-mail：${data.contactEmail}<br>` : ""}
                ${data.contactAddress ? `住所：${data.contactAddress}` : ""}
            </div>
        </div>
        <div class="page-number">2/3</div>
    </div>

    <!-- Page 3 -->
    <div class="page-break">
        <div class="header">
            <div class="header-left">
                <div class="press-release-title">Press Release</div>
            </div>
            <div class="header-right">
                <div>${data.website || "https://company.com/"}</div>
                <div>${data.company || "会社名"}<br>${
                  data.companyAddress || "住所"
                }</div>
            </div>
        </div>

        <div class="company-box">
            <div class="company-title">会社概要</div>
            <div style="margin-bottom: 15px;">
                <strong>会社名:</strong> ${data.company || "会社名"}<br>
                <strong>代表者:</strong> ${
                  data.representative || "代表者名"
                }<br>
                <strong>設立:</strong> ${data.establishedDate || "設立年"}<br>
                <strong>所在地:</strong> ${
                  data.companyAddress || "会社住所"
                }<br>
                <strong>Webサイト:</strong> ${
                  data.website || "https://company.com/"
                }
            </div>
            <div>
                <strong>事業内容:</strong><br>
                ${
                  data.companyOverview ||
                  data.businessDescription ||
                  "会社の事業内容や概要について説明します。主力事業や企業理念、今後の展開についても記載します。"
                }
            </div>
        </div>

        ${
          imageBase64s.length > 6
            ? `<div class="images-row">
            ${imageBase64s
              .slice(6, 8)
              .map(
                (img, i) =>
                  `<img src="${img}" alt="画像${
                    i + 7
                  }" style="width: 200px; height: auto; border: 1px solid #ddd; margin: 0 10px;">`,
              )
              .join("")}
          </div>`
            : `<div class="images-row">
            <div style="width: 200px; height: 150px; border: 1px solid #ccc; background: #f0f0f0; display: inline-flex; align-items: center; justify-content: center; margin: 0 10px;">画像</div>
            <div style="width: 200px; height: 150px; border: 1px solid #ccc; background: #f0f0f0; display: inline-flex; align-items: center; justify-content: center; margin: 0 10px;">画像</div>
          </div>`
        }

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9pt; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
            <div>
                ${data.contactPerson ? `担当者：${data.contactPerson}<br>` : ""}
                ${
                  data.contactDepartment
                    ? `部署：${data.contactDepartment}<br>`
                    : ""
                }
                ${data.contactPhone ? `TEL：${data.contactPhone}<br>` : ""}
                ${data.contactEmail ? `E-mail：${data.contactEmail}<br>` : ""}
                ${data.contactAddress ? `住所：${data.contactAddress}` : ""}
            </div>
        </div>
        <div class="page-number">3/3</div>
    </div>
</body>
</html>`;
}
