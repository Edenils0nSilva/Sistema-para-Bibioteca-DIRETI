class Loan < ApplicationRecord
  belongs_to :book
  belongs_to :user
  

  scope :active, -> { where(returned_on: nil) }
  scope :overdue, -> { active.where("due_date < ?", Date.current) }
end