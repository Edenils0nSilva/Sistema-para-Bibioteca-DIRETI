# EM: app/controllers/books_controller.rb

class BooksController < ApplicationController
  # Se a autenticação não estiver no ApplicationController, descomente esta linha.
  # Se já estiver lá, esta linha é opcional, mas uma boa prática para clareza.
  before_action :authenticate_librarian! 
  
  before_action :set_book, only: %i[ show update destroy ]

  # GET /books.json
  def index
    @books = Book.includes(:category).all # .includes(:category) é uma otimização!
    render json: @books.as_json(include: :category)
  end

  # GET /books/1.json
  def show
    render json: @book.as_json(include: :category)
  end

  # POST /books.json
  def create
    @book = Book.new(book_params)

    if @book.save
      render json: @book, status: :created, location: @book
    else
      render json: @book.errors, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /books/1.json
  def update
    if @book.update(book_params)
      render json: @book, status: :ok, location: @book
    else
      render json: @book.errors, status: :unprocessable_entity
    end
  end

  # DELETE /books/1.json
  def destroy
    if @book.destroy
      head :no_content # Resposta vazia com status 204 (sucesso)
    else
      render json: { error: @book.errors.full_messages.to_sentence }, status: :unprocessable_entity
    end
  end

  private
    def set_book
      @book = Book.find(params[:id])
    end

    # Use 'permit' em vez de 'expect' para APIs
    def book_params
      params.require(:book).permit(:title, :author, :category_id, :book_status, :notes)
    end
end