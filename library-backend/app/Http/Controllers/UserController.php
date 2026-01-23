<?php

namespace App\Http\Controllers;

use App\Enums\UserRole;
use App\Http\Requests\CreateLibrarianRequest;
use App\Http\Requests\LoginRequest;
use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Auth;

class UserController extends Controller
{
    public function login(LoginRequest $request)
    {
        if (Auth::attempt($request->all('email', 'password'))) {
            /** @var User $user */
            $user = Auth::user();
            $token = $user->createToken('AUTH', [$user->role])->plainTextToken;

            return respondSuccess("Login successful", [
                "user" => $user,
                "token" => $token,
            ]);
        }

        return respondError("Email or password incorrect", 401);
    }
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $limit = request("limit", 15);

        $users = User::paginate($limit);
        return respondSuccess("Users", $users);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserRequest $request)
    {
        $user = User::create([
            "name" => $request->name,
            "email" => $request->email,
            "password" => Hash::make($request->password),
        ]);

        $token = $user->createToken("AUTH", [UserRole::MEMBER])->plainTextToken;

        return respondSuccess("User successfully created", [
            "user" => $user,
            "token" => $token,
        ], 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user)
    {
        return respondSuccess("User", $user);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserRequest $request, User $user)
    {
        if (Auth::user()->role === UserRole::ADMIN || Auth::user()->id === $user->id) {
            $user->update($request->all());

            return respondSuccess("User successfully updated", $user);
        }
        return respondError("Forbidden", 403);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(User $user)
    {
        $user->delete();

        return respondSuccess("User successfully deleted");
    }

    public function createLibrarian(CreateLibrarianRequest $request)
    {
        $user = User::create([
            "name" => $request->name,
            "email" => $request->email,
            "password" => Hash::make($request->password),
            "role" => UserRole::LIBRARIAN,
        ]);


        return respondSuccess("User successfully created", $user, 201);
    }

    /**
     * Get the authenticated user's profile
     */
    public function profile()
    {
        $user = Auth::user();
        
        // Charger les pénalités de l'utilisateur
        $penalties = \App\Models\BorrowRecord::where('user_id', $user->id)
            ->whereNotNull('returned_at')
            ->with('book')
            ->get()
            ->filter(function ($record) {
                // Filtrer seulement les emprunts retournés en retard
                return \Carbon\Carbon::parse($record->returned_at)->gt(\Carbon\Carbon::parse($record->due_at));
            })
            ->map(function ($record) {
                $daysOverdue = \Carbon\Carbon::parse($record->due_at)->diffInDays(\Carbon\Carbon::parse($record->returned_at), false);
                return [
                    'id' => $record->id,
                    'book' => $record->book,
                    'days_overdue' => max(0, $daysOverdue),
                    'penalty_amount' => max(0, $daysOverdue) * 0.50, // 0.50€ par jour
                    'paid' => false, // À implémenter si nécessaire
                ];
            })
            ->values();

        return respondSuccess("User profile", [
            'user' => $user,
            'penalties' => $penalties,
        ]);
    }
}
