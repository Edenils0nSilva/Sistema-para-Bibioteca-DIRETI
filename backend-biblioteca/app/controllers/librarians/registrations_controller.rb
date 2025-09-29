class Librarians::RegistrationsController < Devise::RegistrationsController

  before_action :authenticate_admin_creation_token!, only: [:new, :create]

def create
  # Let's create a new params, based on the `sign_up_params` so we can freely manipulate it without any side-effects.
  local_sign_up_params = sign_up_params.dup
  
  # Remove the attribute `token`, because it isn't an attribute of `Librarian`.
  local_sign_up_params.delete(:token)

  build_resource(local_sign_up_params)

  # Our custom logic: the new user will be an admin.
  resource.admin = true
  
  # Default Devise code to save the resource.
  yield resource if block_given?
  if resource.save
    if resource.active_for_authentication?
      set_flash_message! :notice, :signed_up
      sign_up(resource_name, resource)
      respond_with resource, location: after_sign_up_path_for(resource)
    else
      set_flash_message! :notice, :"signed_up_but_#{resource.inactive_message}"
      expire_data_after_sign_in!
      respond_with resource, location: after_inactive_sign_up_path_for(resource)
    end
  else
    clean_up_passwords resource
    set_minimum_password_length
    respond_with resource
  end
end

  private

  #  filtro de verificação (versão corrigida)
  def authenticate_admin_creation_token!
    token_recebido = params[:token] || params.dig(:librarian, :token)

    expected_token = APP_CONFIG[:admin_invitation_token]
    
    puts "--- Verificação de Token ---"
    puts "Token Recebido (processado): '#{token_recebido}'"
    puts "Token Esperado (Config):     '#{expected_token}'"
    puts "----------------------------"

    unless token_recebido == expected_token
      redirect_to new_librarian_session_path, alert: "Acesso negado. Token de convite inválido."
    end
  end
end