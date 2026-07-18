import * as pdfjsLib from 'pdfjs-dist'

// Configure the worker
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString()

export async function extractTextFromPDF(file) {
  try {
    const arrayBuffer = await file.arrayBuffer()
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
    
    const numPages = pdf.numPages
    let fullText = ''
    
    for (let i = 1; i <= numPages; i++) {
      const page = await pdf.getPage(i)
      const textContent = await page.getTextContent()
      const pageText = textContent.items
        .map(item => item.str)
 .join(' ')
      fullText += `--- Page ${i} ---\n${pageText}\n\n`
    }
    
    return {
      text: fullText,
      numPages
    }
  } catch (error) {
    throw new Error(`Failed to extract text from PDF: ${error.message}`)
  }
}
