import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Plus, BookOpen, Trash2, Check } from 'lucide-react';
import type { Book } from '@/services/dataService';
import { calculateProgress } from '@/services/analyticsService';
import { SectionHeader } from './SectionHeader';

interface ReadingTrackerProps {
  books: Book[];
  onAddBook: (book: Omit<Book, 'id'>) => void;
  onDeleteBook: (bookId: string) => void;
  onUpdateProgress: (bookId: string, currentPage: number) => void;
  onMarkComplete: (bookId: string) => void;
}

export const ReadingTracker = ({ books, onAddBook, onDeleteBook, onUpdateProgress, onMarkComplete }: ReadingTrackerProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newBook, setNewBook] = useState({
    title: '', author: '', totalPages: 0, currentPage: 0,
    startDate: new Date().toISOString().split('T')[0], status: 'reading' as const,
  });

  const handleAddBook = () => {
    if (!newBook.title.trim() || !newBook.author.trim() || newBook.totalPages <= 0) return;
    onAddBook(newBook);
    setNewBook({ title: '', author: '', totalPages: 0, currentPage: 0, startDate: new Date().toISOString().split('T')[0], status: 'reading' });
    setIsDialogOpen(false);
  };

  const activeBooks = books.filter(b => b.status === 'reading');
  const completedBooks = books.filter(b => b.status === 'completed');

  return (
    <div>
      <SectionHeader
        title="Reading"
        subtitle="Track your reading progress"
        action={{ label: 'Add book', onClick: () => setIsDialogOpen(true) }}
      />

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Add Book</DialogTitle>
            <DialogDescription>Start tracking a new book</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Title</Label>
              <Input value={newBook.title} onChange={(e) => setNewBook({ ...newBook, title: e.target.value })} placeholder="Atomic Habits" className="h-9" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Author</Label>
              <Input value={newBook.author} onChange={(e) => setNewBook({ ...newBook, author: e.target.value })} placeholder="James Clear" className="h-9" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Total pages</Label>
                <Input type="number" value={newBook.totalPages} onChange={(e) => setNewBook({ ...newBook, totalPages: Number(e.target.value) })} className="h-9" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Current page</Label>
                <Input type="number" value={newBook.currentPage} onChange={(e) => setNewBook({ ...newBook, currentPage: Number(e.target.value) })} className="h-9" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-medium">Start date</Label>
              <Input type="date" value={newBook.startDate} onChange={(e) => setNewBook({ ...newBook, startDate: e.target.value })} className="h-9" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" size="sm" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddBook}>Add</Button>
          </div>
        </DialogContent>
      </Dialog>

      <div className="space-y-8">
        {/* Active Books */}
        {activeBooks.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Currently reading</span>
              <Badge variant="outline" className="text-[10px] h-4 px-1.5">{activeBooks.length}</Badge>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {activeBooks.map((book) => {
                const progress = calculateProgress(book.currentPage, book.totalPages, 'pages');
                return (
                  <Card key={book.id} className="border border-border/60">
                    <CardContent className="p-4 space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-medium truncate">{book.title}</h4>
                          <p className="text-xs text-muted-foreground mt-0.5">{book.author}</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => onDeleteBook(book.id)} className="text-muted-foreground/50 hover:text-destructive h-7 w-7">
                          <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                        </Button>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium tabular-nums">{progress.current}/{progress.target} ({progress.percentage}%)</span>
                        </div>
                        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${progress.percentage}%` }} />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          value={book.currentPage}
                          onChange={(e) => onUpdateProgress(book.id, Number(e.target.value))}
                          placeholder="Page"
                          className="flex-1 h-8 text-sm"
                        />
                        {book.currentPage >= book.totalPages && (
                          <Button size="sm" onClick={() => onMarkComplete(book.id)} className="gap-1.5 h-8 text-xs">
                            <Check className="w-3.5 h-3.5" strokeWidth={2} />
                            Complete
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Completed Books */}
        {completedBooks.length > 0 && (
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Completed</span>
              <Badge variant="outline" className="text-[10px] h-4 px-1.5">{completedBooks.length}</Badge>
            </div>
            <div className="grid gap-3 md:grid-cols-3">
              {completedBooks.map((book) => (
                <Card key={book.id} className="border border-border/60 bg-secondary/20">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-medium truncate flex items-center gap-1.5">
                          <Check className="w-3.5 h-3.5 text-success shrink-0" strokeWidth={2} />
                          {book.title}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5 ml-5">{book.author}</p>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => onDeleteBook(book.id)} className="text-muted-foreground/40 hover:text-destructive h-7 w-7">
                        <Trash2 className="w-3 h-3" strokeWidth={1.75} />
                      </Button>
                    </div>
                    <div className="mt-3 ml-5">
                      <Badge variant="outline" className="text-[10px] gap-1 h-4 px-1.5">
                        <BookOpen className="w-2.5 h-2.5" strokeWidth={1.75} />
                        {book.totalPages} pages
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {books.length === 0 && (
          <Card className="border-dashed border-border/60">
            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
              <BookOpen className="w-8 h-8 text-muted-foreground/40 mb-3" strokeWidth={1.5} />
              <p className="text-sm font-medium mb-1">No books yet</p>
              <p className="text-xs text-muted-foreground mb-4">Start tracking your reading</p>
              <Button size="sm" onClick={() => setIsDialogOpen(true)} className="gap-1.5 h-8 text-xs">
                <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                Add book
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};
