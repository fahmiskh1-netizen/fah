
import React, { forwardRef } from 'react';
import type { Book, AppView } from '../types';
import { BookOpen } from 'lucide-react';

interface BookViewerProps {
    book: Book | null;
    isLoading: boolean;
    currentView: AppView;
}

export const BookViewer = forwardRef<HTMLDivElement, BookViewerProps>(({ book, isLoading, currentView }, ref) => {
    
    const SkeletonLoader = () => (
        <div className="space-y-6 animate-pulse">
            <div className="h-8 bg-slate-700 rounded w-3/4"></div>
            <div className="space-y-3">
                <div className="h-4 bg-slate-700 rounded"></div>
                <div className="h-4 bg-slate-700 rounded w-5/6"></div>
                <div className="h-4 bg-slate-700 rounded w-1/2"></div>
                <div className="h-4 bg-slate-700 rounded"></div>
                <div className="h-4 bg-slate-700 rounded w-3/4"></div>
            </div>
        </div>
    );

    const bookDirection = currentView === 'writing' ? 'rtl' : 'ltr';

    if (isLoading && (!book || book.length === 0)) {
        return <SkeletonLoader />;
    }

    if (!book || book.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 p-10 border-2 border-dashed border-slate-700 rounded-lg">
                <BookOpen size={64} className="mb-4" />
                <h2 className="text-2xl font-bold text-slate-400">كتابك الفارغ ينتظر</h2>
                <p className="mt-2 max-w-sm">استخدم لوحة التحكم على اليسار لإعطاء أمرك الأول والبدء في كتابة تحفتك الفنية.</p>
            </div>
        );
    }
    
    return (
        <div 
            ref={ref} 
            id="book-content" 
            className="prose prose-invert max-w-none prose-p:text-gray-300 prose-headings:text-indigo-400 p-4"
            style={{ direction: bookDirection }}
        >
            {book.map((chapter, index) => (
                <div key={index} className="mb-12">
                    <h2 className="border-b border-slate-700 pb-2 mb-4">{chapter.title}</h2>
                    {chapter.content.split('\n').map((paragraph, pIndex) => (
                        <p key={pIndex} className="leading-relaxed">{paragraph}</p>
                    ))}
                </div>
            ))}
            {isLoading && <SkeletonLoader/>}
        </div>
    );
});
