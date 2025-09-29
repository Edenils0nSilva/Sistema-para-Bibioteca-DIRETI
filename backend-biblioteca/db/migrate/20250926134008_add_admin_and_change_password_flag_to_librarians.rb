class AddAdminAndChangePasswordFlagToLibrarians < ActiveRecord::Migration[8.0]
  def change
    add_column :librarians, :admin, :boolean
    add_column :librarians, :must_change_password, :boolean
  end
end
