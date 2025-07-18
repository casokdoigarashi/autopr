import fs from "node:fs";
import path from "node:path";
import fontkit from "@foliojs-fork/fontkit";
import { format } from "date-fns";
import { PDFDocument, rgb, PDFPage, PDFFont, degrees, PDFImage } from "pdf-lib";
import sharp from "sharp";

interface PressReleaseData {
  // Additional fields for product info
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
  images?: Buffer[];
  logo?: Buffer | null;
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
interface WriteParameters {
  doc: PDFDocument;
  pages: PDFPage[];
  data: PressReleaseData;
  regularfont: PDFFont;
  boldFont: PDFFont;
}

interface InsertImageParameters {
  doc: PDFDocument;
  page: PDFPage;
  x: number;
  y: number;
  image?: Buffer | null;
  h?: number;
  w?: number;
}
interface InsertTextParameters {
  page: PDFPage;
  x: number;
  y: number;
  regularfont: PDFFont;
  boldFont: PDFFont;
  text?: string | null;
  fontSize?: number;
  bold?: boolean;
  lineHeight?: number;
  align?: "left" | "center" | "right";
  valign?: "middle" | "bottom";
  color?: [number, number, number];
  maxWidth?: number;
}
interface InsertTextReturn {
  width: number;
  height: number;
  position: { x: number; y: number };
}
interface InsertHeaderFooterParameters {
  doc: PDFDocument;
  page: PDFPage;
  data: PressReleaseData;
  regularfont: PDFFont;
  boldFont: PDFFont;
}

const MARGIN = 28;
const DEFAULT_FONT_SIZE = 8;

const debugGrid = (page: PDFPage) => {
  const { width, height } = page.getSize();
  const gridSize = 10;
  const color = rgb(0.25, 0.25, 0.25);
  const accentColor = rgb(0.25, 0.25, 0.75);
  const opacity = 0.1;

  // Draw horizontal lines
  for (let x = 0; x < width; x += gridSize) {
    page.drawLine({
      start: { x, y: 0 },
      end: { x, y: height },
      thickness: 2,
      color: x % 50 === 0 ? accentColor : color,
      opacity: x % 50 === 0 ? 0.2 : opacity,
    });
  }
  // Draw vertical lines
  for (let y = 0; y < height; y += gridSize) {
    page.drawLine({
      start: { x: 0, y },
      end: { x: width, y },
      thickness: 2,
      color: y % 50 === 0 ? accentColor : color,
      opacity: y % 50 === 0 ? 0.2 : opacity,
    });
  }

  // Draw center lines
  page.drawLine({
    start: { x: width / 2, y: 0 },
    end: { x: width / 2, y: height },
    thickness: 2,
    color: rgb(0.75, 0.2, 0.2),
    opacity: 0.5,
  });
  page.drawLine({
    start: { x: 0, y: height / 2 },
    end: { x: width, y: height / 2 },
    thickness: 2,
    color: rgb(0.75, 0.2, 0.2),
    opacity: 0.5,
  });

  // Draw margins
  page.drawLine({
    start: { x: MARGIN, y: height },
    end: { x: MARGIN, y: 0 },
    thickness: 2,
    color: rgb(0.75, 0.75, 0.2),
    opacity: 0.5,
  });
  page.drawLine({
    start: { x: width - MARGIN, y: height },
    end: { x: width - MARGIN, y: 0 },
    thickness: 2,
    color: rgb(0.75, 0.75, 0.2),
    opacity: 0.5,
  });

  // Draw page borders
  page.drawRectangle({
    x: 0,
    y: 0,
    width: width,
    height: height,
    borderColor: rgb(0.25, 0.25, 1),
    borderWidth: 2,
  });
};

// Functions to split Japanese text into chunks of a specified maximum length
// while trying to keep words intact.
function splitJapaneseString(text: string, maxLength: number): string[] {
  if (!text || maxLength <= 0) {
    return [];
  }

  // Define word boundary patterns for Japanese
  // This pattern matches:
  // - Hiragana sequences
  // - Katakana sequences
  // - Kanji sequences
  // - ASCII word sequences
  // - Individual punctuation marks
  const wordPattern =
    /[\u3040-\u309F]+|[\u30A0-\u30FF]+|[\u4E00-\u9FAF]+|[a-zA-Z0-9]+|[^\w\s]|\s+/g;

  // Split text into words/tokens
  const words = text.match(wordPattern) || [];

  const result = [];
  let currentChunk = "";

  for (const word of words) {
    // Check if adding this word would exceed maxLength
    if ((currentChunk + word).length > maxLength) {
      // If currentChunk is not empty, add it to result
      if (currentChunk) {
        result.push(currentChunk.trim());
        currentChunk = "";
      }

      // If single word is longer than maxLength, we need to handle it
      if (word.length > maxLength) {
        // For very long words, split by character as last resort
        for (let i = 0; i < word.length; i += maxLength) {
          result.push(word.substring(i, i + maxLength));
        }
      } else {
        currentChunk = word;
      }
    } else {
      currentChunk += word;
    }
  }

  // Add the last chunk if it's not empty
  if (currentChunk) {
    result.push(currentChunk.trim());
  }

  return result;
}
function splitJapaneseStringAdvanced(
  text: string,
  maxLength: number,
): string[] {
  if (!text || maxLength <= 0) {
    return [];
  }

  // Sentence ending punctuation
  const sentenceEndings = "。！？!?.";
  const sentencePattern = new RegExp(`([${sentenceEndings}])`, "g");

  // First, try to split by sentences
  const sentences = text.split(sentencePattern);

  const result = [];
  let currentChunk = "";

  let i = 0;
  while (i < sentences.length) {
    let sentence = sentences[i];

    // Handle punctuation
    if (
      i + 1 < sentences.length &&
      sentenceEndings.includes(sentences[i + 1])
    ) {
      sentence += sentences[i + 1];
      i += 2;
    } else {
      i += 1;
    }

    if ((currentChunk + sentence).length <= maxLength) {
      currentChunk += sentence;
    } else {
      if (currentChunk) {
        result.push(currentChunk.trim());
        currentChunk = "";
      }

      // If sentence is too long, use the basic word splitting
      if (sentence.length > maxLength) {
        const chunks = splitJapaneseString(sentence, maxLength);
        result.push(...chunks);
      } else {
        currentChunk = sentence;
      }
    }
  }

  if (currentChunk) {
    result.push(currentChunk.trim());
  }

  return result;
}
function splitStringAtLength(text: string, maxLength: number): string[] {
  if (!text || maxLength <= 0) {
    return [];
  }

  return text.match(new RegExp(`.{1,${maxLength}}`, "g")) as string[];
}

async function insertImage({
  doc,
  page,
  x,
  y,
  image,
  h,
  w,
}: InsertImageParameters) {
  if (!image) return;

  const { height: pageHeight } = page.getSize();

  // Resize image to fit specified dimensions
  // If both width and height are provided, it will resize to fit within those dimensions
  // If only one dimension is provided, it will maintain the aspect ratio
  console.log("Resizing image to fit:", { w, h });
  const resizedFile = sharp(image).resize({
    width: w ? Math.floor(w) : undefined,
    height: h ? Math.floor(h) : undefined,
    fit: sharp.fit.cover,
    position: "center",
    fastShrinkOnLoad: false,
  });
  const resizedFileBuffer = await resizedFile.toBuffer();

  // Check the file type & embed it in the PDF
  const { format, width, height } = await sharp(
    await resizedFile.toBuffer(),
  ).metadata();
  const parsedHeight = Math.floor(height);
  const parsedWidth = Math.floor(width);

  console.log("Embedding image:", { format, width, height });
  let pdfImg: PDFImage | undefined;
  switch (format) {
    case "png":
      pdfImg = await doc.embedPng(resizedFileBuffer);
      break;
    case "jpeg":
      pdfImg = await doc.embedJpg(resizedFileBuffer);
      break;
    default:
      throw new Error(`Unsupported image type: ${format}`);
  }

  if (!pdfImg) {
    throw new Error("Failed to embed image");
  }

  // Draw the image on the page
  console.log("Drawing image at position:", {
    x,
    y,
    width: parsedWidth,
    height: parsedHeight,
  });
  page.drawImage(pdfImg, {
    x,
    y: pageHeight - y - parsedHeight,
    width: parsedWidth,
    height: parsedHeight,
  });
}

function resizeTextToFitWidth(
  text: string,
  fontSize: number,
  font: PDFFont,
  maxWidth: number,
  maxChars?: number,
): string[] {
  console.log("Resizing text to fit width:", {
    text,
    fontSize,
    maxWidth,
    maxChars,
  });

  // Check if the text already fits within the maxWidth
  const currentWidth = font.widthOfTextAtSize(text, fontSize);
  if (currentWidth <= maxWidth) {
    return [text];
  }

  const chars = text.length;
  if (!maxChars) maxChars = Math.floor(maxWidth / (currentWidth / chars));

  console.log("Splitting text into lines:", {
    text,
    maxWidth,
    currentWidth,
    maxChars,
  });

  const lines = splitStringAtLength(text, maxChars);

  // Check if all lines fit within maxWidth
  // If not, we need to restart the splitting process by reducing maxChars
  if (lines.some((line) => font.widthOfTextAtSize(line, fontSize) > maxWidth)) {
    console.log("Some lines exceed maxWidth, retrying with smaller maxChars");
    return resizeTextToFitWidth(text, fontSize, font, maxWidth, maxChars - 1);
  }

  return lines;
}

async function insertText({
  page,
  x,
  y,
  regularfont,
  boldFont,
  text = " ",
  fontSize = DEFAULT_FONT_SIZE,
  bold = false,
  lineHeight = 1,
  align = "left",
  valign,
  color = [0, 0, 0],
  maxWidth = 0,
}: InsertTextParameters): Promise<InsertTextReturn> {
  if (text == null) {
    return { width: 0, height: 0, position: { x, y } };
  }

  const { height: pageHeight } = page.getSize();
  let positionX = x;
  let positionY = pageHeight - y - fontSize;
  const font = bold ? boldFont : regularfont;

  let isMultiLine = /\r|\n/.test(text);
  let lines = text.split(/\r?\n/);

  // If maxWidth is specified, and is not already split into multiple lines, split it
  if (maxWidth > 0 && !isMultiLine) {
    const resized = resizeTextToFitWidth(text, fontSize, font, maxWidth);
    if (resized?.length > 0) {
      isMultiLine = true;
      lines = resized;
    }
  }

  if (align === "right") {
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    positionX = x - textWidth;
  }
  if (align === "center") {
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    positionX = x - textWidth / 2;
  }
  if (valign === "bottom") {
    const textHeight = font.heightAtSize(fontSize);
    positionY = positionY - textHeight;
  }
  if (valign === "middle") {
    const textHeight = font.heightAtSize(fontSize);
    positionY = positionY + textHeight / 2;
  }

  // Handle multi-line text
  if (isMultiLine) {
    console.log("Drawing multi-line text:", {
      text,
      positionX,
      positionY,
    });

    let positionYOffset = 0;
    for (const l of lines) {
      console.log("Drawing line:", {
        l,
        positionX,
        positionY,
        positionYOffset,
        fontSize,
      });
      // If the line is empty, skip it
      if (!l.trim()) {
        positionYOffset += font.heightAtSize(fontSize) * lineHeight;
        continue;
      }
      // Calculate the position based on alignment
      if (align === "right") {
        const textWidth = font.widthOfTextAtSize(l, fontSize);
        positionX = x - textWidth;
      }
      if (align === "center") {
        const textWidth = font.widthOfTextAtSize(l, fontSize);
        positionX = x - textWidth / 2;
      }

      // Draw each line of text
      page.drawText(l, {
        x: positionX,
        y: positionY - positionYOffset,
        size: fontSize,
        lineHeight,
        font,
        color: rgb(...color),
      });
      positionYOffset += font.heightAtSize(fontSize) * lineHeight;
    }

    return {
      width: Math.max(
        ...lines.map((line) => font.widthOfTextAtSize(line, fontSize)),
      ),
      height: font.heightAtSize(fontSize) * lines.length * lineHeight,
      position: { x: positionX, y: positionY - positionYOffset + fontSize },
    };
  }

  page.drawText(text, {
    x: positionX,
    y: positionY,
    size: fontSize,
    lineHeight,
    font,
    color: rgb(...color),
  });

  return {
    width: font.widthOfTextAtSize(text, fontSize),
    height: font.heightAtSize(fontSize),
    position: { x: positionX, y: positionY },
  };
}

async function insertHeaderFooter({
  doc,
  page,
  data,
  regularfont,
  boldFont,
}: InsertHeaderFooterParameters) {
  const { width, height } = page.getSize();

  // ヘッダー設定
  // ロゴ
  await insertImage({
    doc,
    page,
    x: MARGIN,
    y: 15,
    image: data.logo,
    h: 40,
  });

  // 会社・URL
  await insertText({
    page,
    x: width - MARGIN,
    y: 40,
    regularfont,
    boldFont,
    text: data.website,
    fontSize: 10,
    bold: true,
    align: "right",
    valign: "middle",
  });

  // リリース日
  await insertText({
    page,
    x: MARGIN,
    y: 81,
    regularfont,
    boldFont,
    fontSize: 8,
    text: format(new Date(data.releaseDate), "yyyy.MM"),
  });

  // 会社名
  await insertText({
    page,
    x: width - MARGIN,
    y: 69,
    regularfont,
    boldFont,
    fontSize: 8,
    text: data.company,
    align: "right",
    bold: true,
  });

  // 会社・所在地
  await insertText({
    page,
    x: width - MARGIN,
    y: 81,
    regularfont,
    boldFont,
    fontSize: 6.2,
    text: data.companyAddress,
    align: "right",
  });

  // 会社・電話番号
  // 会社・FAX番号
  await insertText({
    page,
    x: width - MARGIN,
    y: 90,
    regularfont,
    boldFont,
    fontSize: 7,
    text: `TEL ${data.companyPhone} / FAX ${data.companyFax}`,
    align: "right",
  });

  // フッター設定
  // 会社名
  // 担当者名
  await insertText({
    page,
    x: 113,
    y: height - 60,
    regularfont,
    boldFont,
    text: `PR担当: ${data.company}  ${data.contactPerson}`,
    fontSize: 8,
  });
  // 担当者・メールアドレス
  // 担当者・電話番号
  // 担当者・FAX番号
  await insertText({
    page,
    x: 113,
    y: height - 45,
    regularfont,
    boldFont,
    text: `E-mail: ${data.contactEmail} / TEL: ${data.contactPhone} / FAX: ${data.contactFax}`,
    fontSize: 7,
  });
  //
  //
}

async function writeFieldFromData({
  doc,
  pages,
  data,
  regularfont,
  boldFont,
}: WriteParameters): Promise<void> {
  // ページ1の書き込み
  const page1 = pages[0];
  const { width } = page1.getSize();
  await insertHeaderFooter({
    doc,
    page: page1,
    data,
    regularfont,
    boldFont,
  });
  // メインビジュアル
  await insertImage({
    doc,
    page: page1,
    x: MARGIN,
    y: 116,
    image: data.images?.[0],
    w: width - MARGIN * 2,
    h: 255,
  });
  // タイトル
  await insertText({
    page: page1,
    x: width / 2,
    y: 420,
    regularfont,
    boldFont,
    text: data.title,
    fontSize: 18,
    bold: true,
    align: "center",
    valign: "middle",
    maxWidth: width - MARGIN * 2,
    lineHeight: 0.75,
  });
  // リード文
  await insertText({
    page: page1,
    x: MARGIN,
    y: 470,
    regularfont,
    boldFont,
    text: data.overview,
    maxWidth: width - MARGIN * 2,
    lineHeight: 1.2,
  });
  // 背景・開発経緯・タイトル
  await insertText({
    page: page1,
    x: MARGIN + 8,
    y: 530,
    regularfont,
    boldFont,
    text: "背景・開発経緯",
    fontSize: 10,
    bold: true,
  });
  // 背景・開発経緯・本文
  await insertText({
    page: page1,
    x: MARGIN,
    y: 570,
    regularfont,
    boldFont,
    text: data.background,
    maxWidth: 295,
    lineHeight: 1.2,
  });
  // 背景・開発経緯・画像
  await insertImage({
    doc,
    page: page1,
    x: 347,
    y: 568,
    image: data.images?.[1],
    w: 222,
    h: 164,
  });

  // ページ2の書き込み
  const page2 = pages[1];
  await insertHeaderFooter({
    doc,
    page: page2,
    data,
    regularfont,
    boldFont,
  });
  // 製品・サービス詳細・タイトル
  await insertText({
    page: page2,
    x: MARGIN + 8,
    y: 117,
    regularfont,
    boldFont,
    text: "製品・サービス詳細",
    fontSize: 10,
    bold: true,
  });
  // 製品・サービス詳細・本文
  await insertText({
    page: page2,
    x: 279,
    y: 153,
    regularfont,
    boldFont,
    text: data.productDetails,
    maxWidth: 285,
    lineHeight: 1.2,
  });
  // 製品・サービス詳細・画像
  await insertImage({
    doc,
    page: page2,
    x: MARGIN,
    y: 153,
    image: data.images?.[2],
    w: 224,
    h: 164,
  });
  // 特徴・強み・タイトル
  await insertText({
    page: page2,
    x: MARGIN,
    y: 340,
    regularfont,
    boldFont,
    text: "特徴・強み",
    fontSize: 10,
    bold: true,
  });
  // 特徴・強み・本文
  await insertText({
    page: page2,
    x: MARGIN,
    y: 362,
    regularfont,
    boldFont,
    text: data.features,
    maxWidth: 350,
    lineHeight: 1.2,
  });
  // 特徴・強み・画像
  await insertImage({
    doc,
    page: page2,
    x: 405,
    y: 362,
    image: data.images?.[3],
    w: 160,
    h: 164,
  });
  // 仕様・タイトル
  await insertText({
    page: page2,
    x: MARGIN,
    y: 542,
    regularfont,
    boldFont,
    text: "仕様",
    fontSize: 10,
    bold: true,
  });
  // 仕様・本文
  await insertText({
    page: page2,
    x: MARGIN,
    y: 565,
    regularfont,
    boldFont,
    text: data.specifications,
    maxWidth: 350,
    lineHeight: 1.2,
  });
  // 仕様・画像
  await insertImage({
    doc,
    page: page2,
    x: 405,
    y: 534,
    image: data.images?.[4],
    w: 160,
    h: 198,
  });

  // ページ3の書き込み
  const page3 = pages[2];
  await insertHeaderFooter({
    doc,
    page: page3,
    data,
    regularfont,
    boldFont,
  });
  // 商品概要
  // 商品概要・商品名
  const productBaseY = 155;
  const productYMargin = 4;
  const productLabelX = 272;
  const productTextX = 370;
  const productTextMaxWidth = 200;
  await insertText({
    page: page3,
    x: productLabelX,
    y: productBaseY,
    regularfont,
    boldFont,
    text: `□ 商品名`,
    bold: true,
  });
  const { height: nameHeight } = await insertText({
    page: page3,
    x: productTextX,
    y: productBaseY,
    regularfont,
    boldFont,
    text: data.productServiceName,
    maxWidth: productTextMaxWidth,
  });
  // 商品概要・価格
  await insertText({
    page: page3,
    x: productLabelX,
    y: productBaseY + nameHeight + 5,
    regularfont,
    boldFont,
    text: `□ 価格`,
    bold: true,
  });
  const { height: pricingHeight } = await insertText({
    page: page3,
    x: productTextX,
    y: productBaseY + nameHeight + productYMargin,
    regularfont,
    boldFont,
    text: data.pricing,
    maxWidth: productTextMaxWidth,
  });
  // 商品概要・対象ユーザー
  await insertText({
    page: page3,
    x: productLabelX,
    y: productBaseY + nameHeight + pricingHeight + productYMargin * 2,
    regularfont,
    boldFont,
    text: `□ 対象ユーザー`,
    bold: true,
  });
  const { height: targetHeight } = await insertText({
    page: page3,
    x: productTextX,
    y: productBaseY + nameHeight + pricingHeight + productYMargin * 2,
    regularfont,
    boldFont,
    text: data.targetUser,
    maxWidth: productTextMaxWidth,
  });
  // 商品概要・販売チャネル
  await insertText({
    page: page3,
    x: productLabelX,
    y:
      productBaseY +
      nameHeight +
      pricingHeight +
      targetHeight +
      productYMargin * 3,
    regularfont,
    boldFont,
    text: `□ 販売チャネル`,
    bold: true,
  });
  const { height: salesChannelHeight } = await insertText({
    page: page3,
    x: productTextX,
    y:
      productBaseY +
      nameHeight +
      pricingHeight +
      targetHeight +
      productYMargin * 3,
    regularfont,
    boldFont,
    text: data.salesChannel,
    maxWidth: productTextMaxWidth,
  });
  // 商品概要・リリーススケジュール
  await insertText({
    page: page3,
    x: productLabelX,
    y:
      productBaseY +
      nameHeight +
      pricingHeight +
      targetHeight +
      salesChannelHeight +
      productYMargin * 4,
    regularfont,
    boldFont,
    text: `□ リリーススケジュール`,
    bold: true,
  });
  await insertText({
    page: page3,
    x: productTextX,
    y:
      productBaseY +
      nameHeight +
      pricingHeight +
      targetHeight +
      salesChannelHeight +
      productYMargin * 4,
    regularfont,
    boldFont,
    text: data.releaseSchedule,
    maxWidth: productTextMaxWidth,
  });
  // 商品概要・画像
  await insertImage({
    doc,
    page: page3,
    x: MARGIN,
    y: 114,
    image: data.images?.[5],
    w: 200,
    h: 159,
  });
  // 会社概要
  // 会社概要・会社名
  await insertText({
    page: page3,
    x: MARGIN,
    y: 338,
    regularfont,
    boldFont,
    text: data.company,
    fontSize: 9,
    bold: true,
  });
  const companyBaseY = 338 + 24;
  const companyYMargin = 4;
  const companyTextX = MARGIN + 70;
  const companyTextMaxWidth = 270;
  // 会社概要・代表取締役
  await insertText({
    page: page3,
    x: MARGIN,
    y: companyBaseY,
    regularfont,
    boldFont,
    text: `代表取締役`,
    bold: true,
  });
  const { height: representativeHeight } = await insertText({
    page: page3,
    x: companyTextX,
    y: companyBaseY,
    regularfont,
    boldFont,
    text: data.representative,
    maxWidth: companyTextMaxWidth,
  });
  // 会社概要・所在地
  await insertText({
    page: page3,
    x: MARGIN,
    y: companyBaseY + representativeHeight + companyYMargin,
    regularfont,
    boldFont,
    text: `所在地`,
    bold: true,
  });
  const { height: addressHeight } = await insertText({
    page: page3,
    x: companyTextX,
    y: companyBaseY + representativeHeight + companyYMargin,
    regularfont,
    boldFont,
    text: data.companyAddress,
    maxWidth: companyTextMaxWidth,
  });
  // 会社概要・電話番号
  await insertText({
    page: page3,
    x: MARGIN,
    y: companyBaseY + representativeHeight + addressHeight + companyYMargin * 2,
    regularfont,
    boldFont,
    text: `電話番号`,
    bold: true,
  });
  const { height: phoneHeight } = await insertText({
    page: page3,
    x: companyTextX,
    y: companyBaseY + representativeHeight + addressHeight + companyYMargin * 2,
    regularfont,
    boldFont,
    text: data.companyPhone,
    maxWidth: companyTextMaxWidth,
  });
  // 会社概要・FAX番号
  await insertText({
    page: page3,
    x: MARGIN,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      companyYMargin * 3,
    regularfont,
    boldFont,
    text: `FAX番号`,
    bold: true,
  });
  const { height: faxHeight } = await insertText({
    page: page3,
    x: companyTextX,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      companyYMargin * 3,
    regularfont,
    boldFont,
    text: data.companyFax,
    maxWidth: companyTextMaxWidth,
  });
  // 会社概要・創業
  await insertText({
    page: page3,
    x: MARGIN,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      faxHeight +
      companyYMargin * 4,
    regularfont,
    boldFont,
    text: `創業`,
    bold: true,
  });
  const { height: establishedHeight } = await insertText({
    page: page3,
    x: companyTextX,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      faxHeight +
      companyYMargin * 4,
    regularfont,
    boldFont,
    text: data.establishedDate,
    maxWidth: companyTextMaxWidth,
  });
  // 会社概要・事業内容
  await insertText({
    page: page3,
    x: MARGIN,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      faxHeight +
      establishedHeight +
      companyYMargin * 5,
    regularfont,
    boldFont,
    text: `事業内容`,
    bold: true,
  });
  const { height: descriptionHeight } = await insertText({
    page: page3,
    x: companyTextX,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      faxHeight +
      establishedHeight +
      companyYMargin * 5,
    regularfont,
    boldFont,
    text: data.businessDescription,
    maxWidth: companyTextMaxWidth,
    lineHeight: 1.2,
  });
  // 会社概要・URL
  await insertText({
    page: page3,
    x: MARGIN,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      faxHeight +
      establishedHeight +
      descriptionHeight +
      companyYMargin * 6,
    regularfont,
    boldFont,
    text: `URL`,
    bold: true,
  });
  await insertText({
    page: page3,
    x: companyTextX,
    y:
      companyBaseY +
      representativeHeight +
      addressHeight +
      phoneHeight +
      faxHeight +
      establishedHeight +
      descriptionHeight +
      companyYMargin * 6,
    regularfont,
    boldFont,
    text: data.website,
    maxWidth: companyTextMaxWidth,
    lineHeight: 1.2,
  });
  // 会社概要・画像１
  await insertImage({
    doc,
    page: page3,
    x: 392,
    y: 292,
    image: data.images?.[6],
    w: 176,
    h: 145,
  });
  // 会社概要・画像２
  await insertImage({
    doc,
    page: page3,
    x: 392,
    y: 292 + 145 + 2,
    image: data.images?.[7],
    w: 176,
    h: 145,
  });
  // 会社概要・画像３
  await insertImage({
    doc,
    page: page3,
    x: 392,
    y: 292 + 145 + 2 + 145 + 2,
    image: data.images?.[8],
    w: 176,
    h: 145,
  });
  // 会社概要・概要
  await insertText({
    page: page3,
    x: MARGIN,
    y: 520,
    regularfont,
    boldFont,
    text: data.companyOverview,
    lineHeight: 1.2,
    maxWidth: 350,
  });
}

export async function generatePDF(
  data: PressReleaseData,
  debug = false,
): Promise<Buffer> {
  // テンプレートファイルを読み込む
  const templateResolvedPath = path.resolve("./static/template.pdf");
  const templateFile = fs.readFileSync(templateResolvedPath);
  if (!templateFile) {
    throw new Error("Template file not found");
  }
  const pdfDoc = await PDFDocument.load(templateFile);

  // フォントを登録する
  pdfDoc.registerFontkit(fontkit);
  const resolvedPath = path.resolve("./static/fonts/NotoSansJP-Light.ttf");
  const fontBytes = fs.readFileSync(resolvedPath);

  const boldResolvedPath = path.resolve("./static/fonts/NotoSansJP-Medium.ttf");
  const boldFontBytes = fs.readFileSync(boldResolvedPath);

  if (!fontBytes || !boldFontBytes) {
    throw new Error("Font files not found");
  }

  const customFont = await pdfDoc.embedFont(fontBytes, { subset: true });
  const customBoldFont = await pdfDoc.embedFont(boldFontBytes, {
    subset: true,
  });

  // PDFメタデータを設定する
  pdfDoc.setLanguage("ja");
  pdfDoc.setTitle("Press Release");
  pdfDoc.setAuthor("Casokdo");
  pdfDoc.setSubject("Press Release Document");
  pdfDoc.setProducer("");
  pdfDoc.setCreator("Press Release Generator");

  try {
    const currentDate = new Date();
    if (!isNaN(currentDate.getTime())) {
      pdfDoc.setCreationDate(currentDate);
      pdfDoc.setModificationDate(currentDate);
    }
  } catch (dateError) {
    console.warn("Could not set PDF dates:", dateError);
    // Continue without setting dates if there's an issue
  }

  // ページを取得する
  const pages = pdfDoc.getPages();

  // デバッグ用のグリッドを描画する
  if (debug) {
    pages.forEach((page) => {
      debugGrid(page);
    });
  }

  // データを各ページに書き込む
  await writeFieldFromData({
    doc: pdfDoc,
    pages,
    data,
    regularfont: customFont,
    boldFont: customBoldFont,
  });

  // Serialize the PDFDocument to bytes (a Uint8Array)
  const pdfBytes = await pdfDoc.save();
  return Buffer.from(pdfBytes);
  // Cast the bytes to base64 string
  // const pdfString = Buffer.from(pdfBytes).toString('base64')
  // return pdfString
}
