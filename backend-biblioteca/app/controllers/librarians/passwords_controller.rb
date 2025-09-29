class Librarians::PasswordsController < Devise::PasswordsController
  respond_to :json

  # GET /librarians/password/edit
  def edit
    if request.format.json?
      frontend_url = ENV.fetch('FRONTEND_URL', 'http://localhost:5173')
      redirect_to "#{frontend_url}/reset-password?reset_password_token=#{params[:reset_password_token]}", 
                  allow_other_host: true
    else
      super
    end
  end

  # PUT /librarians/password
  def update
    super do |resource|
      # Quando redefinir senha via "esqueci minha senha", 
      # remove a obrigação de trocar senha
      if resource.errors.empty?
        resource.update_column(:must_change_password, false)
      end
    end
  end
end