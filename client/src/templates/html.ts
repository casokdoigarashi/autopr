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
        @page { margin: 15mm; size: A4; }
        body { font-family: 'MS Gothic', 'Hiragino Sans', sans-serif; margin: 0; padding: 20px; line-height: 1.4; background: white; font-size: 11px; max-width: 800px; margin: 0 auto; }
        .page { page-break-after: always; min-height: 80vh; padding-bottom: 60px; position: relative; }
        .page:last-child { page-break-after: auto; }
        .header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        .press-release-title { font-size: 16px; font-weight: bold; color: #000; }
        .header-right { text-align: right; font-size: 9px; line-height: 1.3; }
        .main-title { font-size: 18px; font-weight: bold; text-align: center; margin: 30px 0 20px 0; line-height: 1.3; border: 2px solid #000; padding: 15px; }
        .subtitle { font-size: 14px; text-align: center; margin-bottom: 30px; font-weight: bold; }
        .overview-section { margin: 30px 0; padding: 15px; background: #f9f9f9; border-left: 4px solid #000; }
        .section-title { font-size: 14px; font-weight: bold; margin: 20px 0 10px 0; padding: 5px 0; border-bottom: 1px solid #000; }
        .feature-box { margin: 20px 0; padding: 15px; border: 1px solid #ccc; background: #f9f9f9; }
        .contact-section { border-top: 2px solid #000; padding-top: 15px; margin-top: 40px; font-size: 10px; position: absolute; bottom: 20px; width: calc(100% - 40px); }
        .two-column { display: grid; grid-template-columns: 1fr 300px; gap: 30px; margin: 30px 0; align-items: start; }
        .product-specs { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .specs-title { font-size: 16px; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .specs-grid { display: grid; grid-template-columns: auto 1fr; gap: 10px 20px; font-size: 11px; }
        .specs-label { font-weight: bold; white-space: nowrap; }
        .company-box { border: 2px solid #000; padding: 20px; margin: 30px 0; background: #f9f9f9; }
        .company-title { font-size: 16px; font-weight: bold; text-align: center; margin-bottom: 20px; }
        .page-number { position: absolute; bottom: 5px; right: 20px; font-size: 10px; }
    </style>
</head>
<body>
    <!-- Page 1 -->
    <div class="page">
        <div class="header">
            <div class="header-left">
                ${
                    logoBase64
                        ? `<img src="${logoBase64}" alt="Company Logo" style="width: 80px; height: auto; margin-bottom: 10px;">`
                        : `<div style="width: 80px; height: 40px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; margin-bottom: 10px; font-size: 10px;">ロゴ</div>`
                }
                <div class="press-release-title">Press Release</div>
                <div style="font-size: 10px;">${
                    data.releaseDate || "2025.5"
                } | 1 / 3</div>
            </div>
            <div class="header-right">
                <div style="font-size: 10px;">${
                    data.website || "https://company.com/"
                }</div>
                <div>${data.company || "会社名"}<br>${
                    data.companyAddress || "住所"
                }</div>
            </div>
        </div>

        ${
            imageBase64s.length > 0
                ? `<div style="text-align: center; margin: 20px 0;"><img src="${imageBase64s[0]}" alt="製品画像" style="max-width: 350px; height: auto; border: 1px solid #ddd;"></div>`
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
            <div>
                <div class="section-title">製品・サービス詳細</div>
                <p>${
                    data.productDetails ||
                    "製品・サービスの詳細な機能や特徴について説明します。技術的な革新性や独自性、ユーザーにとってのメリットを具体的に記載します。"
                }</p>
            </div>
            <div>
              ${
                  imageBase64s.length > 1
                      ? `<img src="${imageBase64s[1]}" alt="画像2" style="width: 100%; height: auto; border: 1px solid #ddd;">`
                      : `<div style="width: 250px; height: 180px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center;">画像</div>`
              }
            </div>
        </div>

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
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
    </div>

    <!-- Page 2 -->
    <div class="page">
        <div class="header">
            <div class="press-release-title">Press Release</div>
            <div class="header-right">
                <div>${data.website || "https://company.com/"}</div>
                <div>${data.company || "会社名"}<br>${
                    data.companyAddress || "住所"
                }</div>
            </div>
        </div>

        ${
            imageBase64s.length > 2
                ? `<div style="text-align: center; margin: 30px 0;"><img src="${imageBase64s[2]}" alt="画像3" style="max-width: 500px; height: auto; border: 1px solid #ddd;"></div>`
                : `<div style="width: 100%; height: 200px; border: 1px solid #ccc; display: flex; align-items: center; justify-content: center; background: #f0f0f0; margin: 30px 0;">製品画像</div>`
        }

        <div class="feature-section">
            <div class="section-title">特徴・強み</div>
            <div style="display: flex; gap: 20px; margin: 20px 0;">
                <div style="flex: 1;">
                    <p style="font-size: 12px; line-height: 1.6;">${
                        data.features ||
                        "主な特徴や競合優位性について詳しく説明します。独自技術や特許技術、ユーザビリティの向上、コスト削減効果など、製品・サービスの価値提案を明確に示します。"
                    }</p>
                </div>
                <div style="flex: 1;">
                    ${
                        imageBase64s.length > 3
                            ? `<img src="${imageBase64s[3]}" alt="特徴画像" style="width: 100%; height: auto; border: 1px solid #ddd;">`
                            : `<div style="width: 100%; height: 150px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">特徴画像</div>`
                    }
                </div>
            </div>
        </div>

        <!-- 3つの特徴項目 -->
        <div class="three-features" style="margin: 30px 0;">
            <div style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">職人の手で、一本ずつ丁寧に「目立て」</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">ヤスリの刃は、「たがね」と呼ばれる鋼を打ち込んで立てて作られます。この工程は「目立て」と呼ばれ、専用の目立て機を用いながら、職人が一本ずつ丁寧に仕上げています。</p>
            </div>
            <div style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">はじめての爪ヤスリにもおすすめ</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">ヤスリ目の幅は従来品より広く、削りやすさにもこだわりました。"押しても、引いても"使えるから、初めて使う方でも簡単にケアできる設計です。</p>
            </div>
            <div style="margin-bottom: 20px; border-left: 3px solid #333; padding-left: 15px;">
                <h4 style="font-size: 14px; font-weight: bold; margin: 0 0 5px 0;">軽くて丈夫、環境にもやさしいアルミニウム製</h4>
                <p style="font-size: 11px; line-height: 1.5; margin: 0;">素材は、缶などにも使われるリサイクル率90％以上のアルミニウム。とっても軽くて扱いやすく、長さ10cm・厚さ1mm・重さはたったの4g。</p>
            </div>
        </div>

        <div class="product-specs">
            <div class="specs-title">製品仕様</div>
            <div class="specs-grid">
                <div class="specs-label">製品名:</div>
                <div>${data.productServiceName || "製品・サービス名"}</div>
                <div class="specs-label">価格:</div>
                <div>${data.pricing || "価格設定"}</div>
                <div class="specs-label">仕様:</div>
                <div>${data.specifications || "技術仕様・スペック等"}</div>
                <div class="specs-label">対象ユーザー:</div>
                <div>${data.targetUser || "ターゲットユーザー"}</div>
                <div class="specs-label">販売チャネル:</div>
                <div>${data.salesChannel || "販売チャネル"}</div>
            </div>
        </div>

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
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
    <div class="page">
        <div class="header">
            <div class="press-release-title">Press Release</div>
            <div class="header-right">
                <div>${data.website || "https://company.com/"}</div>
                <div>${data.company || "会社名"}<br>${
                    data.companyAddress || "住所"
                }</div>
            </div>
        </div>

        <div style="display: flex; gap: 30px;">
            <div style="flex: 1;">
                <div class="company-title">会社概要</div>
                <div style="margin-bottom: 15px;">
                    <strong>${data.company || "会社名"}</strong>
                </div>
                <div style="font-size: 11px; line-height: 1.8;">
                    <strong>代表取締役</strong> ${
                        data.representative || "代表者名"
                    }<br>
                    <strong>所在地</strong> ${
                        data.companyAddress || "会社住所"
                    }<br>
                    <strong>Tel</strong> ${data.contactPhone || "電話番号"}<br>
                    <strong>Fax</strong> ${
                        data.contactPhone
                            ? data.contactPhone.replace(
                                  /(\d{4})-(\d{2})-(\d{4})/,
                                  "$1-$2-4151",
                              )
                            : "FAX番号"
                    }<br>
                    <strong>創業</strong> ${
                        data.establishedDate || "設立年"
                    }<br>
                    <strong>事業内容</strong> ${
                        data.businessDescription || "事業内容"
                    }<br>
                    <strong>URL</strong> ${
                        data.website || "https://company.com/"
                    }
                </div>
                <div style="margin-top: 15px; font-size: 11px; line-height: 1.6;">
                    ${
                        data.companyOverview ||
                        "会社の詳細説明がここに入ります。"
                    }
                </div>
            </div>

            <div style="flex: 1;">
                <div style="display: flex; flex-direction: column; gap: 15px;">
                    ${
                        imageBase64s.length > 4
                            ? `<img src="${imageBase64s[4]}" alt="会社画像1" style="width: 100%; height: auto; border: 1px solid #ddd;">`
                            : `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像1</div>`
                    }
                    ${
                        imageBase64s.length > 5
                            ? `<img src="${imageBase64s[5]}" alt="会社画像2" style="width: 100%; height: auto; border: 1px solid #ddd;">`
                            : `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像2</div>`
                    }
                    ${
                        imageBase64s.length > 6
                            ? `<img src="${imageBase64s[6]}" alt="会社画像3" style="width: 100%; height: auto; border: 1px solid #ddd;">`
                            : `<div style="width: 100%; height: 120px; border: 1px solid #ccc; background: #f0f0f0; display: flex; align-items: center; justify-content: center; font-size: 10px;">会社画像3</div>`
                    }
                </div>
            </div>
        </div>

        <div class="contact-section">
            <div style="font-weight: bold; margin-bottom: 10px;">本リリースに関するお問い合わせ▷</div>
            <div style="font-size: 9px; margin-bottom: 5px;">取材依頼、画像貸し出し、ご不明点などございましたらお気軽にお問い合わせくださいませ。</div>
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
