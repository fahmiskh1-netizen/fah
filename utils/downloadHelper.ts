
import type { Book, DownloadFormat } from '../types';
// The following are globals loaded from CDNs in index.html
declare const jspdf: any;
declare const html2canvas: any;
declare const saveAs: any;

function formatBookContent(book: Book, format: 'txt' | 'md'): string {
    return book.map(chapter => {
        if (format === 'md') {
            return `# ${chapter.title}\n\n${chapter.content}`;
        }
        return `الفصل: ${chapter.title}\n\n${chapter.content}`;
    }).join('\n\n' + '-'.repeat(20) + '\n\n');
}

async function downloadPdf(element: HTMLElement, fileName: string) {
    try {
        // Temporarily change direction for canvas rendering if it's LTR
        const originalDir = element.style.direction;
        const isLtr = window.getComputedStyle(element).direction === 'ltr';
        if(isLtr) {
          element.style.direction = 'rtl';
        }
        
        const canvas = await html2canvas(element, {
            scale: 2,
            backgroundColor: '#0f172a', // slate-900
            useCORS: true,
             onclone: (document) => {
                // This is a workaround for html2canvas font rendering issues with some languages
                const clonedElement = document.getElementById('book-content');
                if (clonedElement) {
                   clonedElement.style.fontFamily = 'Arial, sans-serif'; 
                }
            }
        });

        if(isLtr) {
          element.style.direction = originalDir;
        }

        const imgData = canvas.toDataURL('image/png');
        const { jsPDF } = jspdf;
        const pdf = new jsPDF({
            orientation: 'portrait',
            unit: 'px',
            format: [canvas.width, canvas.height]
        });

        pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
        pdf.save(`${fileName}.pdf`);
    } catch (error) {
        console.error('Error generating PDF:', error);
        alert('حدث خطأ أثناء إنشاء ملف PDF.');
    }
}


export const downloadFile = (format: DownloadFormat, book: Book, fileName: string, element?: HTMLElement) => {
    switch (format) {
        case 'txt': {
            const content = formatBookContent(book, 'txt');
            const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
            saveAs(blob, `${fileName}.txt`);
            break;
        }
        case 'md': {
            const content = formatBookContent(book, 'md');
            const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
            saveAs(blob, `${fileName}.md`);
            break;
        }
        case 'pdf': {
            if (element) {
                downloadPdf(element, fileName);
            } else {
                console.error("PDF download requires a DOM element reference.");
                alert("لم يتم العثور على محتوى لتصديره كـ PDF.");
            }
            break;
        }
        default:
            console.error(`Unsupported format: ${format}`);
    }
};
