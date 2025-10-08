
import React, { useState, useCallback, useRef } from 'react';
import type { Book, DownloadFormat, AppView, Chapter } from './types';
import { Sidebar } from './components/Sidebar';
import { BookViewer } from './components/BookViewer';
import { generateBookContent, translateBookContent } from './services/geminiService';
import { downloadFile } from './utils/downloadHelper';

const App: React.FC = () => {
    const [book, setBook] = useState<Book>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [currentView, setCurrentView] = useState<AppView>('writing');
    const [translatedBook, setTranslatedBook] = useState<Book | null>(null);
    const bookViewerRef = useRef<HTMLDivElement>(null);

    const handleGenerate = useCallback(async (command: string, chapterTitle: string) => {
        setIsLoading(true);
        setError(null);
        setCurrentView('writing');
        setTranslatedBook(null);

        const currentBookContent = book.map(c => `الفصل: ${c.title}\n${c.content}`).join('\n\n');

        try {
            const newContent = await generateBookContent(command, currentBookContent);
            const newChapter: Chapter = {
                title: chapterTitle || `فصل ${book.length + 1}`,
                content: newContent,
            };
            setBook(prevBook => [...prevBook, newChapter]);
        } catch (e) {
            console.error(e);
            setError('حدث خطأ أثناء إنشاء المحتوى. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsLoading(false);
        }
    }, [book]);

    const handleTranslate = useCallback(async (language: string) => {
        if (book.length === 0) {
            setError('لا يوجد محتوى لترجمته. الرجاء إنشاء بعض الفصول أولاً.');
            return;
        }
        setIsLoading(true);
        setError(null);
        
        try {
            const translatedChapters: Chapter[] = [];
            for (const chapter of book) {
                const translatedContent = await translateBookContent(chapter.content, language);
                const translatedTitle = await translateBookContent(chapter.title, language);
                translatedChapters.push({ title: translatedTitle, content: translatedContent });
            }
            setTranslatedBook(translatedChapters);
            setCurrentView('translation');
        } catch (e) {
            console.error(e);
            setError('حدث خطأ أثناء الترجمة. يرجى المحاولة مرة أخرى.');
        } finally {
            setIsLoading(false);
        }
    }, [book]);

    const handleDownload = useCallback((format: DownloadFormat) => {
        const contentToDownload = currentView === 'translation' && translatedBook ? translatedBook : book;
        const bookTitle = "My AI Book";
        if (contentToDownload.length === 0) {
            setError('لا يوجد محتوى لتنزيله.');
            return;
        }
        if (format === 'pdf' && bookViewerRef.current) {
            downloadFile(format, contentToDownload, bookTitle, bookViewerRef.current);
        } else {
            downloadFile(format, contentToDownload, bookTitle);
        }
    }, [book, translatedBook, currentView]);

    const handleViewChange = (view: AppView) => {
        if (view === 'translation' && !translatedBook) {
            setError('يرجى ترجمة الكتاب أولاً لعرض الترجمة.');
            return;
        }
        setCurrentView(view);
    };

    const displayBook = currentView === 'translation' ? translatedBook : book;

    return (
        <div className="flex h-screen bg-slate-900 text-gray-200 font-sans">
            <Sidebar 
                onGenerate={handleGenerate}
                onTranslate={handleTranslate}
                onDownload={handleDownload}
                isLoading={isLoading}
                bookExists={book.length > 0}
                translationExists={!!translatedBook}
                currentView={currentView}
                onViewChange={handleViewChange}
            />
            <main className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="max-w-4xl mx-auto">
                    {error && (
                        <div className="bg-red-500/20 border border-red-500 text-red-300 p-4 rounded-lg mb-6 text-center">
                            {error}
                        </div>
                    )}
                    <BookViewer 
                        ref={bookViewerRef} 
                        book={displayBook} 
                        isLoading={isLoading}
                        currentView={currentView}
                    />
                </div>
            </main>
        </div>
    );
};

export default App;
