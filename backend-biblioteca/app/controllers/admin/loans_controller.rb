class Admin::LoansController < Admin::BaseController
  def overdue
    # Usa o scope para encontrar todos os empréstimos atrasados

    @overdue_loans = Loan.overdue.includes(:book, :user)
  end
end