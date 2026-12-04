/**
 * Simple CSV parser and generator specifically supporting Arabic characters and double quotes.
 */

export function arrayToCSV(data: Array<Record<string, any>>): string {
  if (data.length === 0) return "";
  const headers = Object.keys(data[0]);
  const csvRows = [];
  
  // Headers
  csvRows.push(headers.join(","));
  
  // Rows
  for (const row of data) {
    const values = headers.map(header => {
      const val = row[header];
      const escaped = ('' + (val !== null && val !== undefined ? val : '')).replace(/"/g, '\\"');
      if (escaped.includes(",") || escaped.includes("\n") || escaped.includes('"') || /[\u0600-\u06FF]/.test(escaped)) {
        return `"${escaped}"`;
      }
      return escaped;
    });
    csvRows.push(values.join(","));
  }
  
  return csvRows.join("\n");
}

export function parseCSV(csvText: string): Array<Record<string, string>> {
  const lines: string[] = [];
  let currentLine = "";
  let insideQuote = false;
  
  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    if (char === '"') {
      insideQuote = !insideQuote;
    } else if (char === '\n' && !insideQuote) {
      lines.push(currentLine.trim());
      currentLine = "";
    } else if (char === '\r' && !insideQuote) {
      // Skip carriage return
    } else {
      currentLine += char;
    }
  }
  if (currentLine) {
    lines.push(currentLine.trim());
  }

  if (lines.length < 2) return [];

  // Parse headers
  const headers = splitCSVLine(lines[0]);
  const result: Array<Record<string, string>> = [];

  for (let i = 1; i < lines.length; i++) {
    if (!lines[i]) continue;
    const values = splitCSVLine(lines[i]);
    const obj: Record<string, string> = {};
    
    headers.forEach((header, index) => {
      let val = values[index] || "";
      // Strip outer quotes if any
      if (val.startsWith('"') && val.endsWith('"')) {
        val = val.substring(1, val.length - 1);
      }
      obj[header.trim()] = val.trim();
    });
    result.push(obj);
  }

  return result;
}

function splitCSVLine(line: string): string[] {
  const fields: string[] = [];
  let currentField = "";
  let insideQuote = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      insideQuote = !insideQuote;
    } else if (char === ',' && !insideQuote) {
      fields.push(currentField);
      currentField = "";
    } else {
      currentField += char;
    }
  }
  fields.push(currentField);
  return fields;
}

export function downloadFile(content: string, fileName: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
