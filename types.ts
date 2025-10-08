
export interface Chapter {
    title: string;
    content: string;
}

export type Book = Chapter[];

export type DownloadFormat = 'txt' | 'md' | 'pdf';

export type AppView = 'writing' | 'translation';
