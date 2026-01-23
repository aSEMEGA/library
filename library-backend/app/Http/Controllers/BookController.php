<?php

namespace App\Http\Controllers;

use App\Enums\BookStatus;
use App\Http\Requests\BorrowBookRequest;
use App\Http\Requests\SearchBookRequest;
use App\Http\Requests\StoreBookRequest;
use App\Http\Requests\UpdateBookRequest;
use App\Models\Author;
use App\Models\Book;
use App\Models\BorrowRecord;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Collection;

class BookController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $limit = request()->limit ?? 15;
        $books = Book::with('author')->paginate($limit);

        return respondSuccess("Books", $books);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreBookRequest $request)
    {
        $author = Author::find($request->author_id);
        if (!$author) return respondError("Author does not exist", 404);

        $payload = $request->only([
            'title',
            'isbn',
            'published_date',
            'author_id',
            'status',
            'genre',
            'total_stock',
            'available_stock',
        ]);

        $book = Book::create($payload)->load('author');
        return respondSuccess("Book created Successfully", $book, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Book $book)
    {
        $book->load('author');
        return respondSuccess("Book", $book);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateBookRequest $request, Book $book)
    {
        if ($request->author_id) {
            $author = Author::find($request->author_id);
            if (!$author) return respondError("Author does not exist", 404);
        }

        $payload = $request->only([
            'title',
            'isbn',
            'published_date',
            'author_id',
            'status',
            'genre',
            'total_stock',
            'available_stock',
        ]);

        $book->update($payload);
        $book->load('author');
        return respondSuccess("Book updated Successfully", $book);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Book $book)
    {
        $book->delete();
        return respondSuccess("Book deleted successfully");
    }

    /**
     * Borrow a book
     */
    public function borrowBook(Book $book, BorrowBookRequest $request)
    {
        if ($book->status === BookStatus::AVAILABLE && $book->available_stock > 0) {
            $borrowRecord = new BorrowRecord();
            $borrowRecord->user_id = auth()->user()->id;
            $borrowRecord->book_id = $book->id;
            $borrowRecord->borrowed_at = Carbon::now();
            $borrowRecord->due_at = Carbon::parse($request->due_date);
            $borrowRecord->save();
            $book->borrowMe();
            // Recharger le livre avec ses relations pour retourner les données à jour
            $book->load('author');
            return respondSuccess("Book status updated successfully", $book);
        }
        return respondError("Book is unavailable", 403);
    }

    /**
     * Return a book
     */
    public function returnBook(Book $book)
    {
        $user = auth()->user();

        // Si c'est un membre, il ne peut retourner que ses propres emprunts
        if ($user->role === \App\Enums\UserRole::MEMBER) {
            // Pour les membres, on vérifie le statut ET que c'est leur emprunt
            if ($book->status !== BookStatus::BORROWED) {
                return respondError("This book hasn't been borrowed", 400);
            }

            $borrowRecord = BorrowRecord::where([
                'user_id' => $user->id,
                'book_id' => $book->id
            ])->whereNull('returned_at')->first();

            if (!$borrowRecord) {
                return respondError("You didn't borrow this book", 403);
            }
        } else {
            // Si c'est un admin ou bibliothécaire, on cherche d'abord le BorrowRecord actif
            // On permet le retour même si le statut du livre n'est pas BORROWED (pour corriger les incohérences)
            $borrowRecord = BorrowRecord::where([
                'book_id' => $book->id,
            ])->whereNull('returned_at')->first();

            if (!$borrowRecord) {
                return respondError("No active borrow record found for this book", 404);
            }
        }

        $borrowRecord->returned_at = Carbon::now();
        $borrowRecord->save();
        $book->returnMe();
        // Recharger le livre avec ses relations pour retourner les données à jour
        $book->load('author');

        return respondSuccess("Book status updated successfully", $book);
    }


    public function search(SearchBookRequest $request)
    {
        $page = $request->page ?? 1;
        $perPage = $request->perPage ?? 15;
        // Filtre par auteur si le paramètre 'author' est présent
        if ($request->author) {
            $query = Book::with('author');
            if (is_numeric($request->author)) {
                // Recherche par ID d'auteur (cas fiche auteur)
                $query->where('author_id', $request->author);
            } else {
                // Recherche par nom d'auteur (cas formulaire de recherche avancée)
                $query->whereHas('author', function ($q) use ($request) {
                    $q->where('name', 'like', '%' . $request->author . '%');
                });
            }

            $books = $query->paginate($perPage, ['*'], 'page', $page);

            if (!$books || $books->isEmpty()) {
                return respondError('No books found matching your search criteria.', 404);
            }

            return respondSuccess("Query results for author", $books);
        }

        $resultsTitle = Book::whereRaw('LOWER(title) LIKE ?', ['%' . strtolower($request->q) . '%'])->get();


        $resultISBN = Book::where('isbn', 'like', $request->q . '%')->get();

        $resultAuthor = Book::whereHas('author', function ($q) use ($request) {
            $q->where('name', 'like', '%' . $request->q . '%');
        })->get();

        $books = $resultsTitle->merge($resultAuthor)->merge($resultISBN)->unique('id');

        if (!$books || $books->isEmpty()) {
            return respondError('No books found matching your search criteria.', 404);
        }
        $books = $this->paginate($books, $perPage, $page);
        return respondSuccess("Query results for " . $request->q, $books);
    }

    /**
     * Helper function to manually paginate a collection.
     *
     * @param \Illuminate\Support\Collection $items
     * @param int $perPage
     * @param int $currentPage
     * @return \Illuminate\Pagination\LengthAwarePaginator
     */
    protected function paginate(Collection $items, $perPage, $currentPage)
    {
        $offset = ($currentPage - 1) * $perPage;
        return new \Illuminate\Pagination\LengthAwarePaginator(
            $items->slice($offset, $perPage)->values(),
            $items->count(),
            $perPage,
            $currentPage,
            ['path' => url()->current()]
        );
    }
}
