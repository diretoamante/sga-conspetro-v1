import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/PageHeader";
import { Veiculo, veiculoSchema, veiculoStatusEnum, veiculoTipoEnum } from "@/types/veiculo";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError } from "@/utils/toast";

const fetchVeiculo = async (id: string) => {
  const { data, error } = await supabase.from("veiculos").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
};

const FrotaFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const { data: veiculo, isLoading } = useQuery({
    queryKey: ['veiculo', id],
    queryFn: () => fetchVeiculo(id!),
    enabled: isEditing,
  });

  const form = useForm<Veiculo>({
    resolver: zodResolver(veiculoSchema),
    defaultValues: {
      placa: "",
      marca: "",
      modelo: "",
      ano_fabricacao: new Date().getFullYear(),
      ano_modelo: new Date().getFullYear(),
      tipo: "Carro",
      status: "Disponível",
      renavam: "",
      chassi: "",
      observacoes: "",
    },
  });

  useEffect(() => {
    if (veiculo) {
      form.reset(veiculo);
    }
  }, [veiculo, form]);

  const mutation = useMutation({
    mutationFn: async (data: Veiculo) => {
      const { id: veiculoId, ...submissionData } = data;
      if (isEditing) {
        const { error } = await supabase.from("veiculos").update(submissionData).eq("id", veiculoId!);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("veiculos").insert([submissionData]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] });
      showSuccess(`Veículo ${isEditing ? 'atualizado' : 'cadastrado'} com sucesso!`);
      navigate("/frota");
    },
    onError: (error: any) => {
      showError(`Erro ao salvar: ${error.message}`);
    }
  });

  const onSubmit = (data: Veiculo) => {
    mutation.mutate(data);
  };

  if (isLoading) {
    return <div className="flex items-center justify-center">Carregando dados do veículo...</div>;
  }

  return (
    <>
      <PageHeader
        title={isEditing ? "Editar Veículo" : "Adicionar Veículo"}
        description={`Preencha os dados abaixo para ${isEditing ? "atualizar o" : "cadastrar um novo"} veículo.`}
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <Card>
            <CardHeader><CardTitle>Informações do Veículo</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid md:grid-cols-3 gap-4">
                <FormField control={form.control} name="placa" render={({ field }) => (<FormItem><FormLabel>Placa</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="marca" render={({ field }) => (<FormItem><FormLabel>Marca</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="modelo" render={({ field }) => (<FormItem><FormLabel>Modelo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="ano_fabricacao" render={({ field }) => (<FormItem><FormLabel>Ano Fabricação</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="ano_modelo" render={({ field }) => (<FormItem><FormLabel>Ano Modelo</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="tipo" render={({ field }) => (<FormItem><FormLabel>Tipo</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{veiculoTipoEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{veiculoStatusEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="renavam" render={({ field }) => (<FormItem><FormLabel>Renavam</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="chassi" render={({ field }) => (<FormItem><FormLabel>Chassi</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
              </div>
              <FormField control={form.control} name="observacoes" render={({ field }) => (<FormItem><FormLabel>Observações</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => navigate("/frota")}>Cancelar</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Salvando..." : "Salvar"}</Button>
          </div>
        </form>
      </Form>
    </>
  );
};

export default FrotaFormPage;