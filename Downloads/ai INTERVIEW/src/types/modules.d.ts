declare module 'pdf-parse' {
  function pdfParse(input: Buffer): Promise<{ text: string }>;
  export default pdfParse;
}

declare module 'adm-zip' {
  export default class AdmZip {
    constructor(path?: string);
    getEntry(name: string): { getData(): Buffer } | null;
  }
}
