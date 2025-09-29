# EM: app/controllers/admin/librarians_controller.rb

# MUDANÇA IMPORTANTE: Herdamos direto de ApplicationController,
# que já é nosso controller base de API.
class Admin::LibrariansController < ApplicationController
  before_action :authenticate_librarian! # Garante autenticação
  before_action :ensure_admin!          # Garante que é um admin

  before_action :set_librarian, only: [:update, :destroy]

  # GET /admin/librarians.json
  def index
    @librarians = Librarian.all
    # Usa o serializer para retornar uma resposta JSON em formato de Array,
    # que é o que o seu frontend espera para fazer o `.map()`
    render json: LibrarianSerializer.new(@librarians).serializable_hash[:data].map { |h| h[:attributes] }
  end

  # POST /admin/librarians.json
  def create
    @librarian = Librarian.new(librarian_params)
    @librarian.must_change_password = true # Um novo bibliotecário deve trocar a senha

    if @librarian.save
      render json: LibrarianSerializer.new(@librarian).serializable_hash[:data][:attributes], status: :created
    else
      render json: { errors: @librarian.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # PATCH/PUT /admin/librarians/:id.json
  def update
    params_to_update = librarian_update_params # Usa parâmetros diferentes para a atualização
    
    # Remove o campo de senha se estiver em branco
    if params_to_update[:password].blank?
      params_to_update.delete(:password)
    end
    
    if @librarian.update(params_to_update)
      render json: LibrarianSerializer.new(@librarian).serializable_hash[:data][:attributes], status: :ok
    else
      render json: { errors: @librarian.errors.full_messages }, status: :unprocessable_entity
    end
  end

  # DELETE /admin/librarians/:id.json
  def destroy
    # Regra de segurança para não se auto-excluir
    if @librarian == current_librarian
      render json: { error: "Você не pode excluir a si mesmo." }, status: :forbidden
    else
      @librarian.destroy
      head :no_content # Resposta de sucesso sem corpo (status 204)
    end
  end
  
  private
  
  def set_librarian
    @librarian = Librarian.find(params[:id])
  end
  
  # Parâmetros para criar um novo bibliotecário (senha é obrigatória)
  def librarian_params
    params.require(:librarian).permit(:name, :email, :password, :admin)
  end
  
  # Parâmetros para atualizar (senha é opcional)
  def librarian_update_params
    params.require(:librarian).permit(:name, :email, :password, :admin)
  end
  
  # Filtro de segurança para garantir que o usuário logado é um admin
  def ensure_admin!
    unless current_librarian&.admin?
      render json: { error: 'Apenas administradores podem realizar esta ação.' }, status: :forbidden
    end
  end
end