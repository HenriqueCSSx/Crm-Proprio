-- Execute este script no SQL Editor do seu projeto Supabase

-- Remove a tabela antiga para recriá-la com a nova estrutura (CUIDADO: isso apagará os dados de teste anteriores)
DROP TABLE IF EXISTS app_state CASCADE;

-- Cria a tabela para armazenar o estado da aplicação
CREATE TABLE app_state (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) NOT NULL,
  data JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
  UNIQUE(user_id)
);

-- Configura RLS (Row Level Security)
ALTER TABLE app_state ENABLE ROW LEVEL SECURITY;

-- Remove políticas antigas se existirem
DROP POLICY IF EXISTS "Enable read access for all users" ON app_state;
DROP POLICY IF EXISTS "Enable update access for all users" ON app_state;
DROP POLICY IF EXISTS "Users can view their own state" ON app_state;
DROP POLICY IF EXISTS "Users can update their own state" ON app_state;
DROP POLICY IF EXISTS "Users can insert their own state" ON app_state;

-- Cria política para permitir que usuários autenticados leiam seus próprios dados
CREATE POLICY "Users can view their own state" 
  ON app_state FOR SELECT 
  USING (auth.uid() = user_id);

-- Cria política para permitir que usuários autenticados atualizem seus próprios dados
CREATE POLICY "Users can update their own state" 
  ON app_state FOR UPDATE 
  USING (auth.uid() = user_id);

-- Cria política para permitir que usuários autenticados insiram seus próprios dados
CREATE POLICY "Users can insert their own state" 
  ON app_state FOR INSERT 
  WITH CHECK (auth.uid() = user_id);
