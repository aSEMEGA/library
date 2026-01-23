<?php

namespace App\Models;

use App\Enums\BookStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Book extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array
     */
    protected $fillable = [
        'title',
        'isbn',
        'published_date',
        'author_id',
        'status',
        'genre',
        'total_stock',
        'available_stock',
    ];

    /**
     * The attributes that should be cast to native types.
     *
     * @var array
     */
    protected $casts = [
        'id' => 'integer',
        'published_date' => 'datetime',
        'author_id' => 'integer',
        'total_stock' => 'integer',
        'available_stock' => 'integer',
    ];

    public function author(): BelongsTo
    {
        return $this->belongsTo(Author::class);
    }

    public function borrowRecords(): HasMany
    {
        return $this->hasMany(BorrowRecord::class);
    }

    public function borrowMe()
    {
        $this->status = BookStatus::BORROWED;
        // Décrémenter le stock disponible
        if ($this->available_stock > 0) {
            $this->available_stock = max(0, $this->available_stock - 1);
        }
        $this->save();
        return $this;
    }

    public function returnMe() {
        $this->status = BookStatus::AVAILABLE;
        // Incrémenter le stock disponible (sans dépasser le stock total)
        if ($this->available_stock < $this->total_stock) {
            $this->available_stock = min($this->total_stock, $this->available_stock + 1);
        }
        $this->save();
        return $this;
    }
}
