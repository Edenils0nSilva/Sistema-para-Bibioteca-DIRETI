# EM: app/controllers/application_controller.rb

class ApplicationController < ActionController::API
  # --- LOGGING E FILTROS ---

  # 1. Nosso novo filtro de log, que rodará ANTES de qualquer outro filtro.
  before_action :log_request_headers

  # 2. O filtro de autenticação principal. Garante que todas as rotas 
  #    sejam protegidas, exceto as do Devise (como login, logout).
  before_action :authenticate_librarian!, unless: :devise_controller?

  # 3. Seu filtro personalizado para forçar a troca de senha.
  before_action :force_password_change_if_needed

  
  # --- MÉTODOS PRIVADOS ---

  private

  # A implementação do nosso filtro de log.
  def log_request_headers
    # Usar 'puts' envia a saída diretamente para o seu terminal do `rails s`.
    # As linhas em branco ('\n') ajudam a destacar o log.
    puts "\n--- [LOG DE DEBUG] INÍCIO DA REQUISIÇÃO ---"
    puts "CAMINHO REQUISITADO: #{request.path}"
    puts "CABEÇALHO DE AUTORIZAÇÃO RECEBIDO: #{request.headers['Authorization'].inspect}"
    puts "--- [LOG DE DEBUG] FIM DA REQUISIÇÃO ---\n"
  end

  # Sua implementação do filtro para troca de senha.
  def force_password_change_if_needed
    # Esta lógica está correta para uma API.
    # A condição 'unless devise_controller?' aqui foi removida porque 
    # o filtro principal de autenticação já faz essa verificação.
    if current_librarian&.must_change_password?
      # Evita loops de redirecionamento.
      return if request.path == librarians_change_password_path
      return if devise_controller?
      
      render json: { 
        error: 'password_change_required', 
        message: 'Por favor, atualize sua senha provisória antes de continuar.' 
      }, status: :forbidden
    end
  end
end