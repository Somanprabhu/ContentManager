export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  try {
    const pdfParse = await import('pdf-parse');
    // @ts-ignore - pdf-parse uses default export in CommonJS
    const parsePdf = pdfParse.default || pdfParse;
    const data = await parsePdf(buffer);
    return data.text;
  } catch (error) {
    console.error('PDF parsing error:', error);
    throw new Error('Failed to parse PDF document');
  }
}

export async function extractTextFromWord(buffer: Buffer): Promise<string> {
  try {
    // @ts-ignore - mammoth types issue
    const mammoth = await import('mammoth');
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } catch (error) {
    console.error('Word document parsing error:', error);
    throw new Error('Failed to parse Word document');
  }
}

export async function extractTextFromDocument(
  file: any
): Promise<string> {
  const mimeType = file.mimetype;
  const filename = file.originalname || '';
  const extension = filename.toLowerCase().split('.').pop();
  
  const isPDF = mimeType === 'application/pdf' || extension === 'pdf';
  const isWord = 
    mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    mimeType === 'application/msword' ||
    extension === 'docx' ||
    extension === 'doc';
  
  if (isPDF) {
    return await extractTextFromPDF(file.buffer);
  } else if (isWord) {
    return await extractTextFromWord(file.buffer);
  } else {
    throw new Error(`Unsupported file type: ${mimeType} (${filename})`);
  }
}
