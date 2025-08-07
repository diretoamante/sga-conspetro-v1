import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";
import { Obra, obraSchema, obraStatusEnum } from "@/types/obra";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError } from "@/utils/toast";

const fetchObra = async (id: string) => {
  const { data, error } = await supabase.from("obras").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
};

const ObraFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const { data: obra, isLoading } = useQuery({
    queryKey: ['obra', id],
    queryFn: () => fetchObra(id!),
    enabled: isEditing,
  });

  const form = useForm<Obra>({
    resolver: zodResolver(obraSchema),
    defaultValues: {
      nome: "",
      contrato: "",
      cliente_nome: "",
      valor_contrato: 0,
      status: "Planejamento",
    },
  });

  useEffect(() => {
    if (obra) {
      const formData = {
        ...obra,
        data_inicio: obra.data_inicio ? new Date(obra.data_inicio) : new Date(),
        data_fim_prevista: obra.data_fim_prevista ? new Date(obra.data_fim_prevista) : new Date(),
      };
      form.reset(formData);
    }
  }, [obra, form]);

  const mutation = useMutation({
    mutationFn: async (data: Obra) => {
      const { id: obraId, ...submissionData } = data;
      if (isEditing) {
        const { error } = await supabase.from("obras").update(submissionData).eq("id", obraId!);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("obras").insert([submissionData]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['obras'] });
      showSuccess(`Obra ${isEditing ? 'atualizada' : 'cadastrada'} com sucesso!`);
      navigate("/obras");
    },
    onError: (error: any) => {
      showError(`Erro ao salvar: ${error.message}`);
    }
  });

  const onSubmit = (data: Obra) => {
    mutation.mutate(data);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center">Carregando dados da obra...</div>;
  }

  return (
    <>
      <PageHeader
        title={isEditing ? "Editar Obra" : "Adicionar Obra"}
        description={`Preencha os dados abaixo para ${isEditing ? "atualizar a" : "cadastrar uma nova"} obra.`}
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader><CardTitle>Informações do Contrato</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <FormField control={form.control} name="nome" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>Nome da Obra</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="contrato" render={({ field }) => (<FormItem><FormLabel>Número do Contrato</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="cliente_nome" render={({ field }) => (<FormItem><FormLabel>Cliente</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="valor_contrato" render={({ field }) => (<FormItem><FormLabel>Valor (R$)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{obraStatusEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="data_inicio" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data de Início</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="data_fim_prevista" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data de Término Prevista</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => navigate("/obras")}>Cancelar</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Salvando..." : "Salvar"}</Button>
          </div>
        </form>
      </Form>
    </>
  );
};

export default ObraFormPage;