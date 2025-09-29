# EM: app/controllers/loans_controller.rb

class LoansController < ApplicationController
  # Protege todas as ações deste controller, exigindo um login válido
  before_action :authenticate_librarian!

  # GET /loans ou /loans.json
  def index
    @loans = Loan.includes(:book, :user).order(loan_date: :desc)
    
    # Adiciona a lógica para o parâmetro `limit` que seu dashboard está pedindo
    if params[:limit].present?
      @loans = @loans.limit(params[:limit])
    end

    # Retorna os empréstimos como JSON, incluindo dados do livro e do usuário associado
    render json: @loans.as_json(
      include: { 
        book: { only: [:id, :title] }, 
        user: { only: [:id, :full_name] }
      }
    )
  end

  # POST /loans ou /loans.json
  def create
    @book = Book.find(loan_params[:book_id])
    @user = User.find(loan_params[:user_id])
    
    # Lógica de verificação de senha
    unless @user.loan_password == loan_params[:user_loan_password]
      render json: { error: "Senha de empréstimo incorreta!" }, status: :unauthorized
      return # Interrompe a execução aqui
    end
    
    # Lógica para criar o empréstimo
    @loan = @book.loans.new(user: @user)
    @loan.loan_date = Date.current
    @loan.due_date = 3.weeks.from_now # Ajuste o prazo se necessário
      
    if @loan.save
      @book.emprestado! # Método do seu model para mudar o status
      render json: @loan, status: :created
    else
      render json: { errors: @loan.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /loans/:id/return (Vamos precisar de uma rota para isso)
  # Ação para registrar a devolução de um livro
  def return_loan
    @loan = Loan.find(params[:id])
    @book = @loan.book
    
    if @loan.update(returned_on: Date.current)
      @book.disponivel! # Método para mudar status para 'disponível'
      render json: @loan, status: :ok
    else
      render json: { error: 'Ocorreu um erro ao registrar a devolução.' }, status: :unprocessable_entity
    end
  end


  private
  
  def loan_params
    # Permite os parâmetros necessários para criar um empréstimo via API
    params.require(:loan).permit(:book_id, :user_id, :user_loan_password)
  end
end