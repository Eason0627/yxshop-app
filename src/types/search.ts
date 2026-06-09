export interface SearchHotwordVo {
  id: string | number;
  keyword: string;
  searchCount?: number;
  weight?: number;
  status?: number;
}

export interface SearchHistoryVo {
  id: string | number;
  keyword: string;
  resultCount?: number;
  searchedAt?: string;
}

export interface SearchMetaVo {
  hotwords: SearchHotwordVo[];
  history: SearchHistoryVo[];
  categories: string[];
}
