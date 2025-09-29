class Librarians::SessionsController < Devise::SessionsController
  skip_before_action :authenticate_librarian!, only: [:create]
  skip_before_action :force_password_change_if_needed, only: [:create]
  respond_to :json

  private

  def respond_with(resource, _opts = {})
    render json: {
      status: { code: 200, message: 'Login bem-sucedido.' },
      data: LibrarianSerializer.new(resource).serializable_hash[:data][:attributes],
      must_change_password: resource.must_change_password # Adicione esta linha
    }, status: :ok
  end

  def respond_to_on_destroy
    render json: { status: 200, message: 'Logout bem-sucedido.' }, status: :ok
  end
end