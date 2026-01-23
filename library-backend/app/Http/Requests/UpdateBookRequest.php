<?php

namespace App\Http\Requests;

use App\Enums\BookStatus;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateBookRequest extends FormRequest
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
        // Récupérer l'ID du livre depuis la route (peut être un modèle ou un ID)
        $book = $this->route('book');
        $bookId = is_object($book) ? $book->id : $book;
        
        return [
            "title" => ["sometimes", "required", "string"],
            "isbn" => ["sometimes", "required", "string", Rule::unique('books')->ignore($bookId)],
            "published_date" => ["sometimes", "required", "date"],
            "author_id" => ["sometimes", "required", "integer", "exists:authors,id"],
            "status" => ["sometimes", "required", Rule::in(BookStatus::all())],
            "genre" => ["sometimes", "nullable", "string"],
            "total_stock" => ["sometimes", "required", "integer", "min:1"],
            "available_stock" => ["sometimes", "required", "integer", "min:0"]
        ];
    }
}
