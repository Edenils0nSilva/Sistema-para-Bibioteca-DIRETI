class AddReturnedOnToLoans < ActiveRecord::Migration[8.0]
  def change
    add_column :loans, :returned_on, :date
  end
end
