json.extract! book, :id, :title, :author, :category_id, :book_status, :notes, :created_at, :updated_at
json.url book_url(book, format: :json)
