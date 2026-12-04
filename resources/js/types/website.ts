export type WebsiteLook = {
    value: string;
    label: string;
    description: string | null;
    screenshot: string | null;
    colors: {
        background: string;
        surface: string;
        ink: string;
        primary: string;
        onPrimary: string;
        accent: string;
    };
    headingFont: string;
    bodyFont: string;
    pageCount: number;
};

export type WebsitePage = {
    id: number;
    name: string;
    path: string;
    isHomepage: boolean;
    isPublished: boolean;
    hasUnpublishedChanges: boolean;
    updatedAt: string | null;
    editUrl: string;
    url: string | null;
};

export type WebsiteRegion = {
    name: string;
    editUrl: string | null;
};

export type Website = {
    name: string;
    status: 'draft' | 'live' | 'archived';
    statusLabel: string;
    isLive: boolean;
    url: string;
    editUrl: string | null;
    themesUrl: string | null;
    lookPreviewUrls: Record<string, string | null>;
    unreadSubmissions: number;
    latestSubmissions: WebsiteSubmissionPreview[];
    regions: WebsiteRegion[];
    pages: WebsitePage[];
    pendingChanges: number;
    look: string | null;
    canUndoLook: boolean;
    undoLookLabel: string | null;
};

export type WebsiteSubmissionPreview = {
    id: number;
    typeLabel: string;
    sender: string;
    excerpt: string;
    isRead: boolean;
    receivedAt: string;
};

export type WebsiteSubmission = {
    id: number;
    type: 'contact' | 'newsletter';
    typeLabel: string;
    sender: string;
    email: string | null;
    fields: Record<string, string>;
    isRead: boolean;
    receivedAt: string | null;
};
