# app/controllers/dashboard_controller.rb
class DashboardController < ApplicationController
  before_action :authenticate_librarian!

  def stats
    # Lógica de exemplo. Adapte para a sua necessidade real.
    stats_data = {
      total_books: Book.count,
      available_books: Book.where(book_status: 'disponivel').count, # Ajuste o status se for diferente
      loaned_books: Loan.where(returned_on: nil).count,
      total_users: User.count,
      active_loans: Loan.where(returned_on: nil).count,
      late_loans: Loan.where('due_date < ? AND returned_on IS NULL', Date.today).count
    }
    render json: stats_data
  end
end