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
    images?: File[];
    logo?: File | null;
    overview: string;
    pricing?: string;
    productDetails: string;
    productServiceName?: string;
    releaseDate: string;
    releaseSchedule?: string;
    representative?: string;
    specifications?: string;
    targetUser: string;
    title: string;
    website?: string;
    sourceDocuments?: File[];
}

// PDF生成APIを呼び出す関数
export async function generatePDF(data: PressReleaseData): Promise<Blob> {
    console.log(data);
    try {
        const body = new FormData();
        if (data.logo) {
            body.append("logo", data.logo, data.logo?.name || "logo.png");
        }
        if (data.images && data.images.length > 0) {
            for (const i of data.images) {
                body.append("images", i, i?.name || "image.png");
            }
        }

        const curatedData = { ...data };
        delete curatedData.images;
        delete curatedData.logo;
        delete curatedData.sourceDocuments;

        body.append("data", JSON.stringify(curatedData));

        const res = await fetch("/api/press-releases/pdf", {
            method: "POST",
            body,
        });

        if (!res.ok) {
            throw new Error(`Failed to generate PDF: ${res.statusText}`);
        }

        const blob = await res.blob();
        return blob;
    } catch (error) {
        console.error("Error generating PDF:", error);
        throw new Error("Failed to generate PDF");
    }
}

export async function generateText(data: PressReleaseData): Promise<Blob> {
    try {
        const curatedData = { ...data };
        delete curatedData.images;
        delete curatedData.logo;
        delete curatedData.sourceDocuments;

        const res = await fetch("/api/press-releases/text", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(curatedData),
        });

        if (!res.ok) {
            throw new Error(`Failed to generate text: ${res.statusText}`);
        }

        const blob = await res.blob();
        return blob;
    } catch (error) {
        console.error("Error generating text:", error);
        throw new Error("Failed to generate text");
    }
}
