
import React, { useState } from 'react';
import type { DownloadFormat, AppView } from '../types';
import { LANGUAGES } from '../constants';
import { BookOpen, Languages, Download, Wand2, FileText, BotMessageSquare } from 'lucide-react';

interface SidebarProps {
    onGenerate: (command: string, chapterTitle: string) => void;
    onTranslate: (language: string) => void;
    onDownload: (format: DownloadFormat) => void;
    isLoading: boolean;
    bookExists: boolean;
    translationExists: boolean;
    currentView: AppView;
    onViewChange: (view: AppView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onGenerate, onTranslate, onDownload, isLoading, bookExists, translationExists, currentView, onViewChange }) => {
    const [command, setCommand] = useState('');
    const [chapterTitle, setChapterTitle] = useState('');
    const [language, setLanguage] = useState('en');
    const [format, setFormat] = useState<DownloadFormat>('pdf');
    const [activeSection, setActiveSection] = useState<'generate' | 'translate' | 'download'>('generate');

    const handleGenerateClick = () => {
        if (command.trim()) {
            onGenerate(command, chapterTitle);
            setCommand('');
            setChapterTitle('');
        }
    };
    
    const SectionButton = ({ section, icon, label }: { section: 'generate' | 'translate' | 'download', icon: React.ReactNode, label: string }) => (
        <button
            onClick={() => setActiveSection(section)}
            className={`flex-1 p-3 text-sm font-medium flex items-center justify-center gap-2 rounded-md transition-colors ${activeSection === section ? 'bg-indigo-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
        >
            {icon}
            {label}
        </button>
    );

    return (
        <aside className="w-full md:w-96 bg-slate-800/50 border-l border-slate-700 p-6 flex flex-col h-full overflow-y-auto">
            <header className="mb-8 text-center">
                <div className="flex items-center justify-center gap-3 text-2xl font-bold text-indigo-400">
                    <BookOpen size={28} />
                    <h1>استوديو الكاتب</h1>
                </div>
                <p className="text-slate-400 mt-2 text-sm">أطلق العنان لإبداعك بقوة الذكاء الاصطناعي</p>
            </header>

            <div className="flex gap-2 mb-6">
                <SectionButton section="generate" icon={<Wand2 size={16}/>} label="إنشاء" />
                <SectionButton section="translate" icon={<Languages size={16}/>} label="ترجمة" />
                <SectionButton section="download" icon={<Download size={16}/>} label="تنزيل" />
            </div>

            <div className="flex-1">
                {activeSection === 'generate' && (
                    <div className="space-y-4 animate-fade-in">
                        <h2 className="text-lg font-semibold text-slate-300 border-b border-slate-700 pb-2">إنشاء فصل جديد</h2>
                        <div>
                            <label htmlFor="chapterTitle" className="block text-sm font-medium text-slate-400 mb-2">عنوان الفصل (اختياري)</label>
                            <input
                                id="chapterTitle"
                                type="text"
                                value={chapterTitle}
                                onChange={(e) => setChapterTitle(e.target.value)}
                                placeholder="مثال: الفصل الأول: البداية"
                                className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        <div>
                            <label htmlFor="command" className="block text-sm font-medium text-slate-400 mb-2">اكتب أمرك هنا</label>
                            <textarea
                                id="command"
                                value={command}
                                onChange={(e) => setCommand(e.target.value)}
                                placeholder="مثال: اكتب مقدمة عن بطل يكتشف قدراته الخارقة..."
                                rows={5}
                                className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                            />
                        </div>
                        <button
                            onClick={handleGenerateClick}
                            disabled={isLoading || !command.trim()}
                            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900/50 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <Spinner />
                                    <span>جاري الإنشاء...</span>
                                </>
                            ) : (
                                <>
                                    <Wand2 size={18} />
                                    <span>أنشئ الآن</span>
                                </>
                            )}
                        </button>
                    </div>
                )}

                {activeSection === 'translate' && (
                     <div className="space-y-4 animate-fade-in">
                         <h2 className="text-lg font-semibold text-slate-300 border-b border-slate-700 pb-2">ترجمة الكتاب</h2>
                         <div>
                            <label htmlFor="language" className="block text-sm font-medium text-slate-400 mb-2">اختر لغة الترجمة</label>
                            <select
                                id="language"
                                value={language}
                                onChange={(e) => setLanguage(e.target.value)}
                                className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                                disabled={!bookExists}
                            >
                                {LANGUAGES.map(lang => (
                                    <option key={lang.code} value={lang.code}>{lang.name}</option>
                                ))}
                            </select>
                        </div>
                         <button
                            onClick={() => onTranslate(language)}
                            disabled={isLoading || !bookExists}
                            className="w-full bg-teal-600 hover:bg-teal-700 disabled:bg-teal-900/50 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition flex items-center justify-center gap-2"
                         >
                            {isLoading ? <Spinner/> : <Languages size={18}/>}
                            <span>ترجم الكتاب</span>
                         </button>
                         {!bookExists && <p className="text-xs text-amber-400 text-center">يجب إنشاء محتوى أولاً لتتمكن من ترجمته.</p>}
                     </div>
                )}
                
                {activeSection === 'download' && (
                     <div className="space-y-4 animate-fade-in">
                         <h2 className="text-lg font-semibold text-slate-300 border-b border-slate-700 pb-2">تنزيل الكتاب</h2>
                         <div>
                             <label className="block text-sm font-medium text-slate-400 mb-2">اختر صيغة الملف</label>
                             <div className="flex gap-2">
                                 {(['pdf', 'txt', 'md'] as DownloadFormat[]).map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setFormat(f)}
                                        className={`flex-1 p-2 rounded-md text-sm transition-colors ${format === f ? 'bg-indigo-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}
                                    >
                                        {f.toUpperCase()}
                                    </button>
                                 ))}
                             </div>
                         </div>
                         <button
                            onClick={() => onDownload(format)}
                            disabled={isLoading || !bookExists}
                            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-900/50 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition flex items-center justify-center gap-2"
                         >
                             <Download size={18}/>
                             <span>تنزيل بصيغة {format.toUpperCase()}</span>
                         </button>
                         {!bookExists && <p className="text-xs text-amber-400 text-center">يجب إنشاء محتوى أولاً لتتمكن من تنزيله.</p>}
                     </div>
                )}
            </div>

            {bookExists && (
                <div className="mt-auto pt-6 border-t border-slate-700">
                    <h3 className="text-md font-semibold text-slate-300 mb-3">عرض المحتوى</h3>
                    <div className="flex gap-2">
                        <button onClick={() => onViewChange('writing')} className={`flex-1 p-2 text-sm font-medium flex items-center justify-center gap-2 rounded-md transition-colors ${currentView === 'writing' ? 'bg-indigo-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>
                            <FileText size={16}/>
                            الأصلي
                        </button>
                        <button onClick={() => onViewChange('translation')} disabled={!translationExists} className={`flex-1 p-2 text-sm font-medium flex items-center justify-center gap-2 rounded-md transition-colors ${currentView === 'translation' ? 'bg-indigo-600 text-white' : 'bg-slate-700 hover:bg-slate-600'} disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed`}>
                            <BotMessageSquare size={16}/>
                            المترجم
                        </button>
                    </div>
                </div>
            )}
        </aside>
    );
};

const Spinner: React.FC = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);
