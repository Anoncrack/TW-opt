export interface ClassPattern {
  id: string;
  originalString: string;
  normalizedString: string; // Classes sorted alphabetically for comparison
  count: number;
  locations: number[]; // Line numbers or occurrences
  suggestedName?: string;
}

export interface AnalysisResult {
  totalClassesFound: number;
  patterns: ClassPattern[];
}

export enum SortOption {
  COUNT_DESC = 'COUNT_DESC',
  LENGTH_DESC = 'LENGTH_DESC',
}
