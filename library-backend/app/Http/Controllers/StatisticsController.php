<?php

namespace App\Http\Controllers;

use App\Models\Author;
use App\Models\Book;
use App\Models\BorrowRecord;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Auth;

class StatisticsController extends Controller
{
    /**
     * Get general statistics
     * For admin/librarian: global stats
     * For member: personal stats
     */
    public function general()
    {
        $user = Auth::user();

        // Si c'est un membre, retourner ses stats personnelles
        if ($user->role === \App\Enums\UserRole::MEMBER) {
            return $this->getMemberStats($user);
        }

        // Sinon, retourner les stats globales (admin/librarian)
        return $this->getGlobalStats();
    }

    /**
     * Get global statistics for admin/librarian
     */
    private function getGlobalStats()
    {
        $totalBooks = Book::count();
        $totalAvailableBooks = Book::where('status', \App\Enums\BookStatus::AVAILABLE)->count();
        $totalActiveLoans = BorrowRecord::whereNull('returned_at')->count();
        $totalOverdueLoans = BorrowRecord::whereNull('returned_at')
            ->where('due_at', '<', Carbon::now())
            ->count();
        $totalMembers = User::where('role', \App\Enums\UserRole::MEMBER)->count();
        $totalAuthors = \App\Models\Author::count();

        return respondSuccess("General statistics", [
            'total_books' => $totalBooks,
            'total_available_books' => $totalAvailableBooks,
            'total_active_loans' => $totalActiveLoans,
            'total_overdue_loans' => $totalOverdueLoans,
            'total_members' => $totalMembers,
            'total_authors' => $totalAuthors,
        ]);
    }

    /**
     * Get personal statistics for a member
     */
    private function getMemberStats(User $user)
    {
        $activeLoans = BorrowRecord::where('user_id', $user->id)
            ->whereNull('returned_at')
            ->count();
        
        $overdueLoans = BorrowRecord::where('user_id', $user->id)
            ->whereNull('returned_at')
            ->where('due_at', '<', Carbon::now())
            ->count();
        
        $totalLoans = BorrowRecord::where('user_id', $user->id)->count();
        $returnedLoans = BorrowRecord::where('user_id', $user->id)
            ->whereNotNull('returned_at')
            ->count();

        return respondSuccess("Personal statistics", [
            'total_books' => 0, // Pas pertinent pour un membre
            'total_available_books' => 0, // Pas pertinent pour un membre
            'total_active_loans' => $activeLoans,
            'total_overdue_loans' => $overdueLoans,
            'total_loans' => $totalLoans,
            'returned_loans' => $returnedLoans,
        ]);
    }

    /**
     * Get most borrowed books
     */
    public function mostBorrowed()
    {
        $limit = request()->limit ?? 10;

        $mostBorrowed = Book::with('author')
            ->withCount('borrowRecords')
            ->orderBy('borrow_records_count', 'desc')
            ->limit($limit)
            ->get();

        return respondSuccess("Most borrowed books", $mostBorrowed);
    }

    /**
     * Get overdue loans
     * For admin/librarian: all overdue loans
     * For member: only their overdue loans
     */
    public function overdueLoans()
    {
        $user = Auth::user();

        $query = BorrowRecord::with(['book.author', 'user'])
            ->whereNull('returned_at')
            ->where('due_at', '<', Carbon::now());

        // Si c'est un membre, filtrer par son user_id
        if ($user->role === \App\Enums\UserRole::MEMBER) {
            $query->where('user_id', $user->id);
        }

        $overdueLoans = $query->get()->map(function ($loan) {
            $loan->days_overdue = Carbon::parse($loan->due_at)->diffInDays(Carbon::now());
            return $loan;
        });

        return respondSuccess("Overdue loans", $overdueLoans);
    }

    /**
     * Get statistics by genre
     */
    public function byGenre()
    {
        $stats = Book::selectRaw('genre, COUNT(*) as count')
            ->whereNotNull('genre')
            ->groupBy('genre')
            ->orderBy('count', 'desc')
            ->get();

        return respondSuccess("Statistics by genre", $stats);
    }

    /**
     * Get top borrowers
     */
    public function topBorrowers()
    {
        $limit = request()->limit ?? 10;

        $topBorrowers = User::where('role', \App\Enums\UserRole::MEMBER)
            ->withCount('borrowRecords')
            ->orderBy('borrow_records_count', 'desc')
            ->limit($limit)
            ->get();

        return respondSuccess("Top borrowers", $topBorrowers);
    }
}

