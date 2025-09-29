class User < ApplicationRecord
  validates :full_name, :phone, presence: true
  validates :cpf, :email, presence: true, uniqueness: true
  has_many :loans


  before_validation :generate_loan_password, on: :create
  

  after_create :send_welcome_email

  
  private

  def generate_loan_password
    self.loan_password ||= SecureRandom.alphanumeric(6).upcase
  end
  
  def send_welcome_email

    UserMailer.send_loan_password(self).deliver_later
  end
end