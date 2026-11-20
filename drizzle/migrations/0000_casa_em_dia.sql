
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome text,
  email text,
  morador smallint NOT NULL DEFAULT 1,
  tema text NOT NULL DEFAULT 'pomar',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "perfil leitura" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "perfil proprio" ON public.profiles FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n int;
BEGIN
  SELECT count(*) INTO n FROM public.profiles;
  INSERT INTO public.profiles (id, email, nome, morador, tema)
  VALUES (NEW.id, NEW.email, split_part(NEW.email,'@',1),
    CASE WHEN n = 0 THEN 1 ELSE 2 END,
    CASE WHEN n = 0 THEN 'pomar' ELSE 'abstrato' END);
  INSERT INTO public.preferencias_aviso (user_id) VALUES (NEW.id);
  RETURN NEW;
END; $$;

CREATE TABLE public.preferencias_aviso (
  user_id uuid PRIMARY KEY,
  email_ativo boolean NOT NULL DEFAULT true,
  pagamentos boolean NOT NULL DEFAULT true,
  atividades boolean NOT NULL DEFAULT true,
  tres_dias boolean NOT NULL DEFAULT true,
  no_dia boolean NOT NULL DEFAULT true,
  vencido boolean NOT NULL DEFAULT true
);
GRANT SELECT, INSERT, UPDATE ON public.preferencias_aviso TO authenticated;
GRANT ALL ON public.preferencias_aviso TO service_role;
ALTER TABLE public.preferencias_aviso ENABLE ROW LEVEL SECURITY;
CREATE POLICY "prefs proprias" ON public.preferencias_aviso FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE TABLE public.pagamentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  nome text NOT NULL,
  valor numeric(12,2) NOT NULL DEFAULT 0,
  vencimento date NOT NULL,
  categoria text NOT NULL DEFAULT 'Casa',
  recorrencia text NOT NULL DEFAULT 'unica' CHECK (recorrencia IN ('unica','mensal','anual')),
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','pago','atrasado')),
  observacao text,
  compartilhado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.tarefas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  titulo text NOT NULL,
  dia date NOT NULL,
  horario time,
  prioridade text NOT NULL DEFAULT 'media' CHECK (prioridade IN ('baixa','media','alta')),
  concluida boolean NOT NULL DEFAULT false,
  compartilhado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.atividades (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  categoria text NOT NULL CHECK (categoria IN ('cultural','ar_livre','em_casa')),
  opcao text NOT NULL,
  outro text,
  data date NOT NULL,
  horario time,
  local text,
  observacao text,
  compartilhado boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

DO $$ DECLARE t text; BEGIN
FOREACH t IN ARRAY ARRAY['pagamentos','tarefas','atividades'] LOOP
  EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON public.%I TO authenticated', t);
  EXECUTE format('GRANT ALL ON public.%I TO service_role', t);
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  EXECUTE format('CREATE POLICY "ver" ON public.%I FOR SELECT TO authenticated USING (user_id = auth.uid() OR compartilhado)', t);
  EXECUTE format('CREATE POLICY "criar" ON public.%I FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid())', t);
  EXECUTE format('CREATE POLICY "editar" ON public.%I FOR UPDATE TO authenticated USING (user_id = auth.uid() OR compartilhado) WITH CHECK (user_id = auth.uid() OR compartilhado)', t);
  EXECUTE format('CREATE POLICY "apagar" ON public.%I FOR DELETE TO authenticated USING (user_id = auth.uid())', t);
END LOOP; END $$;

CREATE TABLE public.lembretes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('pagamento','atividade')),
  item_id uuid NOT NULL,
  nivel text NOT NULL CHECK (nivel IN ('tres_dias','hoje','vencido')),
  data_ref date NOT NULL,
  status text NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente','enviado','erro')),
  erro text,
  enviado_em timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id, nivel, data_ref)
);
GRANT SELECT ON public.lembretes TO authenticated;
GRANT ALL ON public.lembretes TO service_role;
ALTER TABLE public.lembretes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "lembretes proprios" ON public.lembretes FOR SELECT TO authenticated USING (user_id = auth.uid());
