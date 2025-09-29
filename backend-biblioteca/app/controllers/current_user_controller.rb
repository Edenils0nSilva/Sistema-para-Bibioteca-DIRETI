class CurrentUserController < ApplicationController
  before_action :authenticate_librarian!
  skip_before_action :force_password_change_if_needed

  def show
    render json: {
      id: current_librarian.id,
      email: current_librarian.email,
      name: current_librarian.name,
      admin: current_librarian.admin,
      must_change_password: current_librarian.must_change_password # Adicione esta linha
    }
  end
end