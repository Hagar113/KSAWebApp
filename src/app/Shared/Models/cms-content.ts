export interface CMSStringValue {
  ar: string;
  en: string;
  contentType: number;
}

export interface CMSString {
  id: number;
  key: string;
  value: CMSStringValue;
  updatedAt: string | null;
}

export interface CMSSection {
  section: string;
  version: number;
  updatedAt: string | null;
  strings: CMSString[];
}

export interface CMSPagesResponse {
  data: CMSSection[];
  isSuccess: boolean;
  message: string;
  code: number;
  exception: string | null;
}
