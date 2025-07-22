interface PressReleaseData {
  background: string;
  businessDescription: string;
  company: string;
  companyAddress?: string;
  companyFax?: string;
  companyOverview: string;
  companyPhone?: string;
  contactAddress: string;
  contactDepartment: string;
  contactEmail: string;
  contactFax: string;
  contactPerson: string;
  contactPhone: string;
  establishedDate?: string;
  features: string;
  overview: string;
  pricing?: string;
  productDetails: string;
  productServiceName?: string;
  releaseDate: string;
  releaseSchedule?: string;
  representative?: string;
  salesChannel?: string;
  specifications?: string;
  targetUser: string;
  title: string;
  website?: string;
}

export function generateTextOutput(data: PressReleaseData): string {
  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日';
    } catch {
      return dateStr;
    }
  };

  const textOutput = `
==================================================
                プレスリリース
==================================================

タイトル: ${data.title}

サブタイトル: ${data.productServiceName || ''}

発表日: ${formatDate(data.releaseDate)}

--------------------------------------------------
■ 概要
--------------------------------------------------

${data.overview}

--------------------------------------------------
■ 背景・開発経緯
--------------------------------------------------

${data.background}

--------------------------------------------------
■ 製品・サービス詳細
--------------------------------------------------

${data.productDetails}

--------------------------------------------------
■ 特徴・強み
--------------------------------------------------

${data.features}

--------------------------------------------------
■ ターゲットユーザー
--------------------------------------------------

${data.targetUser}

${data.pricing ? `--------------------------------------------------
■ 価格
--------------------------------------------------

${data.pricing}
` : ''}

${data.specifications ? `--------------------------------------------------
■ 仕様
--------------------------------------------------

${data.specifications}
` : ''}

${data.salesChannel ? `--------------------------------------------------
■ 販売チャネル
--------------------------------------------------

${data.salesChannel}
` : ''}

${data.releaseSchedule ? `--------------------------------------------------
■ リリーススケジュール
--------------------------------------------------

${data.releaseSchedule}
` : ''}

==================================================
                会社概要
==================================================

会社名: ${data.company}
${data.representative ? `代表者: ${data.representative}` : ''}
${data.establishedDate ? `設立: ${data.establishedDate}` : ''}
${data.companyAddress ? `所在地: ${data.companyAddress}` : ''}
${data.companyPhone ? `電話: ${data.companyPhone}` : ''}
${data.companyFax ? `FAX: ${data.companyFax}` : ''}
${data.website ? `ウェブサイト: ${data.website}` : ''}

事業内容: ${data.businessDescription}

${data.companyOverview}

==================================================
            本リリースに関するお問い合わせ
==================================================

取材依頼、画像貸し出し、ご不明点などございましたら
お気軽にお問い合わせくださいませ。

${data.contactPerson ? `担当者: ${data.contactPerson}` : ''}
${data.contactDepartment ? `部署: ${data.contactDepartment}` : ''}
${data.contactPhone ? `TEL: ${data.contactPhone}` : ''}
${data.contactEmail ? `E-mail: ${data.contactEmail}` : ''}
${data.contactAddress ? `住所: ${data.contactAddress}` : ''}

==================================================
`.trim();

  return textOutput;
}