class LibrariansController < ApplicationController
  skip_before_action :force_password_change_if_needed, only: [:edit_password, :update_password]
  
  def edit_password
    @librarian = current_librarian
  end

  # Ação para ATUALIZAR a senha
  def update_password
    @librarian = current_librarian
    if @librarian.update(password_params)

      # Desativa a flag para que o usuário não seja mais forçado
      @librarian.update(must_change_password: false)
      
      bypass_sign_in(@librarian)
      
      redirect_to root_path, notice: "Senha atualizada com sucesso!"
    else
      render :edit_password, status: :unprocessable_entity
    end
  end
  
  private
  
  def password_params
    params.require(:librarian).permit(:password, :password_confirmation)
  end
end