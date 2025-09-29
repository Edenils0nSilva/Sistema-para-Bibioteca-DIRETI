class LibrarianSerializer
  include JSONAPI::Serializer
  # Adicionamos :name à lista
  attributes :id, :name, :email, :admin, :must_change_password
end