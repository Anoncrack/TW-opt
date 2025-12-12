import { ClassPattern } from '../types';

export const analyzeCode = (code: string, minThreshold: number = 4): ClassPattern[] => {
  // Regex to match className="..." or class="..."
  // Captures the content inside the quotes. 
  // Supports double quotes, single quotes, and basic template literals (backticks) if simple.
  const regex = /(?:className|class)\s*=\s*(?:["']([^"']+)["']|`([^`]+)`)/g;
  
  const matches: { str: string; index: number }[] = [];
  let match;

  // eslint-disable-next-line no-cond-assign
  while ((match = regex.exec(code)) !== null) {
    const classStr = match[1] || match[2];
    if (classStr && classStr.trim().length > 0) {
      matches.push({
        str: classStr.trim(), // Keep original whitespace-trimmed string
        index: match.index
      });
    }
  }

  // Group by exact string to facilitate "Ctrl+F" finding
  const map = new Map<string, number>();
  
  matches.forEach(m => {
    // Normalize spaces between classes to single space for better grouping logic 
    // but keep sequence intact for Ctrl+F search approximation
    // Actually, for Ctrl+F to work perfectly, we should group by the EXACT string found in source.
    const key = m.str;
    map.set(key, (map.get(key) || 0) + 1);
  });

  const patterns: ClassPattern[] = [];

  map.forEach((count, originalString) => {
    if (count >= minThreshold) {
      // Create a normalized version just for complexity checking or future usage
      const normalizedString = originalString.split(/\s+/).sort().join(' ');
      
      patterns.push({
        id: crypto.randomUUID(),
        originalString,
        normalizedString,
        count,
        locations: [] // Not strictly used for display but good structure
      });
    }
  });

  return patterns;
};
