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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PageHeader } from "@/components/PageHeader";
import { cn } from "@/lib/utils";
import { Employee, employeeSchema, escolaridadeEnum, estadoCivilEnum, cnhCategoriaEnum, tipoContaBancariaEnum } from "@/types/employee";
import { supabase } from "@/integrations/supabase/client";
import { showSuccess, showError } from "@/utils/toast";
import EmployeeDocuments from "./EmployeeDocuments";

const fetchEmployee = async (id: string) => {
  const { data, error } = await supabase.from("employees").select("*").eq("id", id).single();
  if (error) throw error;
  return data;
};

const EmployeeFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const isEditing = Boolean(id);

  const { data: employee, isLoading } = useQuery({
    queryKey: ['employee', id],
    queryFn: () => fetchEmployee(id!),
    enabled: isEditing,
  });

  const form = useForm<Employee>({
    resolver: zodResolver(employeeSchema),
    defaultValues: {
      nomeCompleto: "",
      cpf: "",
      email: "",
      telefone: "",
      cargo: "",
      salario: 0,
    },
  });

  useEffect(() => {
    if (employee) {
      const formData = {
        ...employee,
        dataNascimento: employee.dataNascimento ? new Date(employee.dataNascimento) : new Date(),
        dataAdmissao: employee.dataAdmissao ? new Date(employee.dataAdmissao) : new Date(),
        cnhValidade: employee.cnhValidade ? new Date(employee.cnhValidade) : undefined,
      };
      form.reset(formData);
    }
  }, [employee, form]);

  const mutation = useMutation({
    mutationFn: async (data: Employee) => {
      const { id: employeeId, ...submissionData } = data;
      if (isEditing) {
        const { error } = await supabase.from("employees").update(submissionData).eq("id", employeeId!);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("employees").insert([submissionData]);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      showSuccess(`Funcionário ${isEditing ? 'atualizado' : 'cadastrado'} com sucesso!`);
      if (!isEditing) navigate("/rh/funcionarios");
    },
    onError: (error: any) => {
      showError(`Erro ao salvar: ${error.message}`);
    }
  });

  const handleCepLookup = async (cep: string) => {
    const cleanCep = cep.replace(/\D/g, '');
    if (cleanCep.length !== 8) return;
    try {
      const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`);
      if (!response.ok) throw new Error("CEP não encontrado");
      const data = await response.json();
      if (data.erro) {
        showError("CEP não encontrado.");
        return;
      }
      form.setValue("rua", data.logradouro);
      form.setValue("bairro", data.bairro);
      form.setValue("cidade", data.localidade);
      form.setValue("uf", data.uf);
      showSuccess("Endereço preenchido automaticamente!");
      form.setFocus("numero");
    } catch (error) {
      showError("Erro ao buscar CEP.");
      console.error(error);
    }
  };

  const onSubmit = async (data: Employee) => {
    const cleanCpf = data.cpf.replace(/\D/g, '');
    
    const { data: existing, error } = await supabase
      .from('employees')
      .select('id')
      .eq('cpf', cleanCpf)
      .neq('id', id || '00000000-0000-0000-0000-000000000000');

    if (error) {
      showError("Erro ao verificar CPF.");
      return;
    }
    if (existing && existing.length > 0) {
      form.setError("cpf", { type: "manual", message: "Este CPF já está cadastrado." });
      return;
    }

    mutation.mutate({ ...data, cpf: cleanCpf });
  };

  if (isLoading && isEditing) {
    return <div className="flex items-center justify-center">Carregando dados do funcionário...</div>;
  }

  return (
    <>
      <PageHeader
        title={isEditing ? "Editar Funcionário" : "Adicionar Funcionário"}
        description={`Preencha os dados abaixo para ${isEditing ? "atualizar o" : "cadastrar um novo"} funcionário.`}
      />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs defaultValue="pessoal" className="w-full">
            <TabsList className="mb-4">
              <TabsTrigger value="pessoal">Dados Pessoais</TabsTrigger>
              <TabsTrigger value="endereco">Endereço</TabsTrigger>
              <TabsTrigger value="profissional">Profissional</TabsTrigger>
              <TabsTrigger value="adicional">Adicionais</TabsTrigger>
              {isEditing && <TabsTrigger value="documentos">Documentos</TabsTrigger>}
            </TabsList>

            <TabsContent value="pessoal">
              <Card>
                <CardHeader><CardTitle>Dados Pessoais e Contato</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="nomeCompleto" render={({ field }) => (<FormItem><FormLabel>Nome Completo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="email" render={({ field }) => (<FormItem><FormLabel>Email</FormLabel><FormControl><Input type="email" {...field} /></FormControl><FormMessage /></FormMessage>)} />
                    <FormField control={form.control} name="telefone" render={({ field }) => (<FormItem><FormLabel>Telefone</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="cpf" render={({ field }) => (<FormItem><FormLabel>CPF</FormLabel><FormControl><Input placeholder="Apenas números" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="rg" render={({ field }) => (<FormItem><FormLabel>RG</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="dataNascimento" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data de Nascimento</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date("1900-01-01")} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="estadoCivil" render={({ field }) => (<FormItem><FormLabel>Estado Civil</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{estadoCivilEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="escolaridade" render={({ field }) => (<FormItem><FormLabel>Escolaridade</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{escolaridadeEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="endereco">
              <Card>
                <CardHeader><CardTitle>Endereço</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-3 gap-4">
                    <FormField control={form.control} name="cep" render={({ field }) => (<FormItem><FormLabel>CEP</FormLabel><FormControl><Input {...field} onBlur={(e) => handleCepLookup(e.target.value)} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="rua" render={({ field }) => (<FormItem className="md:col-span-2"><FormLabel>Rua</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="numero" render={({ field }) => (<FormItem><FormLabel>Número</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="complemento" render={({ field }) => (<FormItem><FormLabel>Complemento</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="bairro" render={({ field }) => (<FormItem><FormLabel>Bairro</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="cidade" render={({ field }) => (<FormItem><FormLabel>Cidade</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="uf" render={({ field }) => (<FormItem><FormLabel>UF</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="profissional">
              <Card>
                <CardHeader><CardTitle>Dados Profissionais</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="cargo" render={({ field }) => (<FormItem><FormLabel>Cargo</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="salario" render={({ field }) => (<FormItem><FormLabel>Salário (R$)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="dataAdmissao" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data de Admissão</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date()} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="ctpsNumero" render={({ field }) => (<FormItem><FormLabel>Número CTPS</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="ctpsSerie" render={({ field }) => (<FormItem><FormLabel>Série CTPS</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="pis" render={({ field }) => (<FormItem><FormLabel>PIS</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="adicional">
              <div className="space-y-6">
                <Card>
                  <CardHeader><CardTitle>Dados da CNH (Opcional)</CardTitle></CardHeader>
                  <CardContent className="grid md:grid-cols-3 gap-4">
                    <FormField control={form.control} name="cnhNumero" render={({ field }) => (<FormItem><FormLabel>Número da CNH</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="cnhCategoria" render={({ field }) => (<FormItem><FormLabel>Categoria</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{cnhCategoriaEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="cnhValidade" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Validade</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Dados Bancários</CardTitle></CardHeader>
                  <CardContent className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <FormField control={form.control} name="banco" render={({ field }) => (<FormItem><FormLabel>Banco</FormLabel><FormControl><Input placeholder="Ex: 341 (Itaú)" {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="agencia" render={({ field }) => (<FormItem><FormLabel>Agência</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                    <FormField control={form.control} name="conta" render={({ field }) => (<FormItem><FormLabel>Conta</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormMessage>)} />
                    <FormField control={form.control} name="tipoConta" render={({ field }) => (<FormItem><FormLabel>Tipo de Conta</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{tipoContaBancariaEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            {isEditing && id && (
              <TabsContent value="documentos">
                <EmployeeDocuments employeeId={id} />
              </TabsContent>
            )}
          </Tabs>
          
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => navigate("/rh/funcionarios")}>Cancelar</Button>
            <Button type="submit" disabled={mutation.isPending}>{mutation.isPending ? "Salvando..." : "Salvar Dados"}</Button>
          </div>
        </form>
      </Form>
    </>
  );
};

export default EmployeeFormPage;