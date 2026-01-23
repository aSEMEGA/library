<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SearchBookRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            // Au moins un critère de recherche doit être fourni parmi q, title, author, genre, isbn
            "q" => ["sometimes", "string", "required_without_all:title,author,genre,isbn"],
            "title" => ["sometimes", "string"],
            "author" => ["sometimes"], // peut être un id numérique ou un nom
            "genre" => ["sometimes", "string"],
            "isbn" => ["sometimes", "string"],
            "availability" => ["sometimes", "string"],
            "page" => ["sometimes", "integer"],
            "perPage" => ["sometimes", "integer"],
        ];
    }
}
