# Scripts SQL do Zelo

Scripts para configuração e manutenção do banco Supabase.

## Arquivos

- `schema.sql` — Schema original (cópia de referência do `database.sql` da raiz)
- `corrigir-rls-seguro.sql` — Políticas de RLS para habilitar o funcionamento da aplicação
- `inspecao-supabase.sql` — Script de inspeção do estado atual do banco

## Ordem de aplicação

1. Aplique `schema.sql` (ou verifique se já está aplicado no Supabase)
2. Aplique `corrigir-rls-seguro.sql` (obrigatório para a aplicação funcionar)
3. Use `inspecao-supabase.sql` para verificar o estado antes/depois
