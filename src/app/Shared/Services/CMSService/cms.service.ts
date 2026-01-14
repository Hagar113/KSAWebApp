import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, shareReplay } from 'rxjs';
import { CMSPagesResponse, CMSSection, CMSString } from '../../Models/cms-content';

@Injectable({
  providedIn: 'root',
})
export class CMSService {
  private readonly cmsApiUrl = 'https://apimanager-ksa.eg-aman.com:30070/cms/v1/Pages/app/2?status=Prod';
  private contentCache$: Observable<CMSPagesResponse> | null = null;

  constructor(private http: HttpClient) {}

  /**
   * Fetches CMS content from the API
   * Uses caching to avoid multiple requests
   */
  getCMSContent(): Observable<CMSPagesResponse> {
    if (!this.contentCache$) {
      this.contentCache$ = this.http.get<CMSPagesResponse>(this.cmsApiUrl).pipe(
        shareReplay(1)
      );
    }
    return this.contentCache$;
  }

  /**
   * Gets a specific section from CMS content
   */
  getSection(sectionName: string): Observable<CMSSection | null> {
    return this.getCMSContent().pipe(
      map((response) => {
        const section = response.data.find((s) => s.section === sectionName);
        return section || null;
      })
    );
  }

  /**
   * Gets a string value by key from a specific section
   * @param sectionName The section name (e.g., 'registration_screen')
   * @param key The string key (e.g., 'registration_title')
   * @param lang The language code ('ar' or 'en')
   */
  getString(
    sectionName: string,
    key: string,
    lang: 'ar' | 'en' = 'ar'
  ): Observable<string> {
    return this.getSection(sectionName).pipe(
      map((section) => {
        if (!section) {
          console.warn(`Section '${sectionName}' not found`);
          return '';
        }

        const stringItem = section.strings.find((s) => s.key === key);
        if (!stringItem) {
          console.warn(`Key '${key}' not found in section '${sectionName}'`);
          return '';
        }

        return stringItem.value[lang] || stringItem.value.ar || '';
      })
    );
  }

  /**
   * Gets all strings from a section as a key-value map
   * @param sectionName The section name
   * @param lang The language code
   */
  getSectionStrings(
    sectionName: string,
    lang: 'ar' | 'en' = 'ar'
  ): Observable<Record<string, string>> {
    return this.getSection(sectionName).pipe(
      map((section) => {
        if (!section) {
          return {};
        }

        const stringsMap: Record<string, string> = {};
        section.strings.forEach((stringItem) => {
          stringsMap[stringItem.key] =
            stringItem.value[lang] || stringItem.value.ar || '';
        });

        return stringsMap;
      })
    );
  }

  /**
   * Clears the content cache (useful for refreshing content)
   */
  clearCache(): void {
    this.contentCache$ = null;
  }

  /**
   * Detects current language from document or defaults to 'ar'
   */
  getCurrentLanguage(): 'ar' | 'en' {
    if (typeof document !== 'undefined') {
      const htmlLang = document.documentElement.lang;
      if (htmlLang === 'en') {
        return 'en';
      }
    }
    return 'ar';
  }
}

