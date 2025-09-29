class Librarians::PasswordChangesController < ApplicationController
  skip_before_action :force_password_change_if_needed, only: [:update]
  before_action :authenticate_librarian!

  # PUT/PATCH /librarians/change_password
  def update
    if current_librarian.valid_password?(params[:current_password])
      if current_librarian.update(
        password: params[:new_password],
        password_confirmation: params[:password_confirmation],
        must_change_password: false
      )
        render json: {
          message: 'Senha alterada com sucesso!'
        }, status: :ok
      else
        render json: {
          errors: current_librarian.errors.full_messages
        }, status: :unprocessable_entity
      end
    else
      render json: {
        error: 'Senha atual incorreta'
      }, status: :unauthorized
    end
  end
end