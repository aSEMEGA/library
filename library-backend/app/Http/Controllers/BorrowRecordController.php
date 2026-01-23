<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreBorrowRecordRequest;
use App\Http\Requests\UpdateBorrowRecordRequest;
use App\Models\BorrowRecord;
use Carbon\Carbon;

class BorrowRecordController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $limit = request()->limit ?? 15;
        $status = request()->status; // 'active', 'returned', 'overdue'

        $query = BorrowRecord::with(['book.author', 'user']);

        // Filtrer selon le statut
        if ($status === 'active') {
            // Emprunts actifs : retourné_at est null
            $query->whereNull('returned_at');
        } elseif ($status === 'returned') {
            // Emprunts retournés : retourné_at n'est pas null
            $query->whereNotNull('returned_at');
        } elseif ($status === 'overdue') {
            // Emprunts en retard : due_at < aujourd'hui ET retourné_at est null
            $query->whereNull('returned_at')
                  ->where('due_at', '<', Carbon::now());
        }

        $borrowRecords = $query->orderBy('borrowed_at', 'desc')->paginate($limit);
        
        // Ajouter des métadonnées pour chaque emprunt (jours de retard, pénalité, etc.)
        $borrowRecords->getCollection()->transform(function ($record) {
            if ($record->returned_at) {
                // Calculer les jours de retard si retourné en retard
                $daysOverdue = max(0, Carbon::parse($record->due_at)->diffInDays($record->returned_at, false));
                $record->days_overdue = $daysOverdue;
                // Pénalité : 1€ par jour de retard (exemple)
                $record->penalty_amount = $daysOverdue > 0 ? $daysOverdue * 1 : 0;
                $record->penalty_paid = false; // Par défaut non payé
            } else {
                // Pour les emprunts actifs, calculer les jours de retard actuels
                $daysOverdue = max(0, Carbon::parse($record->due_at)->diffInDays(Carbon::now(), false));
                $record->days_overdue = $daysOverdue;
                $record->penalty_amount = 0;
                $record->penalty_paid = false;
            }
            return $record;
        });

        return respondSuccess("Borrow records", $borrowRecords);
    }

    /**
     * Display the specified resource.
     */
    public function show(BorrowRecord $borrowRecord)
    {
        $borrowRecord->load(['book.author', 'user']);
        return respondSuccess("Borrow record", $borrowRecord);
    }

    /**
     * Get the authenticated user's borrow history
     */
    public function myHistory()
    {
        $user = auth()->user();
        $limit = request()->limit ?? 15;
        $page = request()->page ?? 1;

        $borrowRecords = BorrowRecord::with(['book.author', 'user'])
            ->where('user_id', $user->id)
            ->orderBy('borrowed_at', 'desc')
            ->paginate($limit, ['*'], 'page', $page);

        // Ajouter des métadonnées pour chaque emprunt
        $borrowRecords->getCollection()->transform(function ($record) {
            if ($record->returned_at) {
                // Calculer les jours de retard si retourné en retard
                $daysOverdue = max(0, Carbon::parse($record->due_at)->diffInDays(Carbon::parse($record->returned_at), false));
                $record->days_overdue = $daysOverdue;
                $record->penalty_amount = $daysOverdue > 0 ? $daysOverdue * 0.50 : 0;
                $record->penalty_paid = false;
                $record->is_overdue = false; // Déjà retourné
            } else {
                // Pour les emprunts actifs, calculer les jours de retard actuels
                $daysOverdue = max(0, Carbon::parse($record->due_at)->diffInDays(Carbon::now(), false));
                $record->days_overdue = $daysOverdue;
                $record->penalty_amount = 0;
                $record->penalty_paid = false;
                $record->is_overdue = $daysOverdue > 0;
            }
            return $record;
        });

        return respondSuccess("User borrow history", $borrowRecords);
    }

    /**
     * Return a book via borrow record ID
     */
    public function returnBook(BorrowRecord $borrowRecord)
    {
        if ($borrowRecord->returned_at) {
            return respondError("This book has already been returned", 400);
        }

        $borrowRecord->returned_at = Carbon::now();
        $borrowRecord->save();

        $book = $borrowRecord->book;
        if ($book && $book->status === \App\Enums\BookStatus::BORROWED) {
            $book->returnMe();
        }

        return respondSuccess("Book returned successfully", $borrowRecord->load(['book.author', 'user']));
    }
}
