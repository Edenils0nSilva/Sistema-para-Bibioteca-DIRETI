json.extract! user, :id, :full_name, :cpf, :phone, :email, :loan_password, :created_at, :updated_at
json.url user_url(user, format: :json)
