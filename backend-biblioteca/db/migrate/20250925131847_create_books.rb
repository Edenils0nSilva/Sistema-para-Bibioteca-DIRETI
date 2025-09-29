class CreateBooks < ActiveRecord::Migration[8.0]
  def change
    create_table :books do |t|
      t.string :title
      t.string :author
      t.references :category, null: false, foreign_key: true
      t.integer :book_status, default: 0
      t.text :notes

      t.timestamps
    end
  end
end
