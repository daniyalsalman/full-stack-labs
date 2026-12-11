import { useEffect } from 'react';

const BASE_TITLE = 'ShopEase';
const DEFAULT_TITLE = 'Everyday essentials, one cart away';

export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE_TITLE}` : `${BASE_TITLE} — ${DEFAULT_TITLE}`;
  }, [title]);
}
