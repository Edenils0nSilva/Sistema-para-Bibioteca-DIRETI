class Book < ApplicationRecord
  belongs_to :category
  enum :book_status, { disponivel: 0, emprestado: 1 }
  has_many :loans, dependent: :destroy
end