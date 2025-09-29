# EM: config/initializers/cors.rb

Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    # A origem do seu frontend
    origins 'http://localhost:5173'

    resource '*',
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      # A LINHA MAIS IMPORTANTE:
      expose: ['Authorization'] # Expõe o cabeçalho de autorização para o frontend
  end
end