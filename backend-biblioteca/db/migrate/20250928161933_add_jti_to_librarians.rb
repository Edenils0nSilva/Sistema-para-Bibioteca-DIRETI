# Dentro do arquivo db/migrate/xxxx_add_jti_to_librarians.rb


class AddJtiToLibrarians < ActiveRecord::Migration[7.1]
  def up
    # 1. Adiciona a coluna, permitindo nulos temporariamente
    add_column :librarians, :jti, :string


    # 2. Preenche a coluna para todos os usuários existentes com um valor único
    # (usamos `update_column` para pular validações e callbacks do modelo)
    Librarian.all.each do |librarian|
      librarian.update_column(:jti, SecureRandom.hex)
    end


    # 3. Agora que todos os registros têm um jti, aplicamos a regra NOT NULL
    change_column_null :librarians, :jti, false


    # 4. Finalmente, adicionamos o índice único
    add_index :librarians, :jti, unique: true
  end


  def down
    remove_index :librarians, :jti
    remove_column :librarians, :jti
  end
end
