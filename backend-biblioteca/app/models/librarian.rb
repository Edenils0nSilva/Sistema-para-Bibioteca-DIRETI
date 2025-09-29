# app/models/librarian.rb

class Librarian < ApplicationRecord
  include Devise::JWT::RevocationStrategies::JTIMatcher

  devise :database_authenticatable, :registerable,
         :recoverable, :rememberable, :validatable,
         # ESTA É A LINHA MAIS IMPORTANTE:
         :jwt_authenticatable, jwt_revocation_strategy: self

  # ... resto do seu modelo, se houver ...
end