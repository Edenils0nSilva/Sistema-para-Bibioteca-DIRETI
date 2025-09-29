class UserMailer < ApplicationMailer
  def send_loan_password(user)
    @user = user # Passa o usuário para a view do e-mail

    mail(to: @user.email, subject: 'Bem-vindo(a) à Biblioteca! Sua Senha de Empréstimo')
  end
end