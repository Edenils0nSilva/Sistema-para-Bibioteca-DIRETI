class Admin::BaseController < ApplicationController

  before_action :authenticate_admin!

  private

  def authenticate_admin!
    # Redireciona para a página principal se o usuário logado NÃO for admin
    unless current_librarian.admin?
      redirect_to root_path, alert: "Você não tem permissão para acessar esta área."
    end
  end
end