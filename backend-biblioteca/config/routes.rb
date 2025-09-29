# EM: config/routes.rb
Rails.application.routes.draw do
  # DEVISE PARA BIBLIOTECÁRIOS
  devise_for :librarians,
    defaults: { format: :json },
    path: 'librarians',
    path_names: {
      sign_in: 'sign_in',
      sign_out: 'sign_out'
    },
    controllers: {
      sessions: 'librarians/sessions',
      passwords: 'librarians/passwords'
    }

  # --- ROTAS DE UTILIDADE DA API ---
  get '/current_user', to: 'current_user#show', defaults: { format: :json }
  get '/dashboard/stats', to: 'dashboard#stats', defaults: { format: :json }

  # --- ROTAS PRINCIPAIS DE RECURSOS DA API (API ENDPOINTS) ---
  resources :users, defaults: { format: :json }
  resources :books, defaults: { format: :json }
  resources :categories, defaults: { format: :json }
  
  resources :loans, only: [:index, :create], defaults: { format: :json } do
    member do
      patch :return_loan
    end
  end

  # --- ROTAS DE GERENCIAMENTO DE SENHA DO BIBLIOTECÁRIO ---
  # Rota para troca obrigatória de senha (primeiro acesso)
  namespace :librarians do
    patch 'change_password', to: 'password_changes#update'
  end

  # --- ROTAS ADMINISTRATIVAS ---
  namespace :admin do
    resources :librarians, except: [:show]
    get "overdue_loans", to: "loans#overdue"
  end

  # Health check do Rails
  get "up" => "rails/health#show", as: :rails_health_check
end