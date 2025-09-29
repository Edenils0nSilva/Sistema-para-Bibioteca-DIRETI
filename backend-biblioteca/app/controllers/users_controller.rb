# EM: app/controllers/users_controller.rb

class UsersController < ApplicationController
  # Filtro para autenticar o bibliotecário
  before_action :authenticate_librarian!
  before_action :set_user, only: %i[ show update destroy ]

  # GET /users.json
  def index
    # Adicionamos 'left_joins' e 'select' para calcular os empréstimos ativos
    # de forma eficiente em uma única consulta ao banco de dados.
    @users = User.left_joins(:loans)
                 .select('users.*, COUNT(loans.id) FILTER (WHERE loans.returned_on IS NULL) as active_loans_count')
                 .group('users.id')
                 .order(:full_name)
    
    # Retorna o resultado como JSON
    render json: @users.as_json(methods: :active_loans_count)
  end

  # GET /users/1.json
  def show
    render json: @user
  end

  # POST /users.json
  def create
    @user = User.new(user_params)

    if @user.save
      # A senha de empréstimo é gerada no model, a retornamos aqui.
      render json: { user: @user, loan_password: @user.loan_password }, status: :created
    else
      render json: { errors: @user.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /users/1.json
  def update
    if @user.update(user_params)
      render json: @user
    else
      render json: { errors: @user.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /users/1.json
  def destroy
    if @user.loans.where(returned_on: nil).exists?
      render json: { error: 'Não é possível excluir um usuário com empréstimos ativos.' }, status: :forbidden
    else
      @user.destroy
      head :no_content
    end
  end

  private
    def set_user
      @user = User.find(params[:id])
    end

    # Strong parameters para o formato JSON, agora sem 'loan_password', 
    # pois ele é gerado automaticamente.
    def user_params
      params.require(:user).permit(:full_name, :cpf, :phone, :email)
    end
end