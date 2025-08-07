import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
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
import { obrasDB } from "@/data/obrasMock";
import { showSuccess, showError } from "@/utils/toast";

const ObraFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const obra = isEditing ? obrasDB.find(o => o.id === id) : null;

  const form = useForm<Obra>({
    resolver: zodResolver(obraSchema),
    defaultValues: (isEditing && obra) ? obra : { valor: 0, status: "Em Licitação" },
  });

  const onSubmit = (data: Obra) => {
    try {
      if (isEditing && obra) {
        const index = obrasDB.findIndex(o => o.id === id);
        obrasDB[index] = { ...obra, ...data };
        showSuccess("Obra atualizada com sucesso!");
      } else {
        const newObra = { ...data, id: `obra-${new Date().getTime()}` };
        obrasDB.push(newObra);
        showSuccess("Obra cadastrada com sucesso!");
      }
      navigate("/obras");
    } catch (error) {
      showError("Ocorreu um erro ao salvar a obra.");
      console.error(error);
    }
  };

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
                <FormField control={form.control} name="numeroContrato" render={({ field }) => (<FormItem><FormLabel>Número do Contrato</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="cliente" render={({ field }) => (<FormItem><FormLabel>Cliente</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="valor" render={({ field }) => (<FormItem><FormLabel>Valor (R$)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="status" render={({ field }) => (<FormItem><FormLabel>Status</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Selecione..." /></SelectTrigger></FormControl><SelectContent>{obraStatusEnum.options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="dataInicio" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data de Início</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                <FormField control={form.control} name="dataTerminoPrevista" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Data de Término Prevista</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>{field.value ? format(field.value, "PPP", { locale: ptBR }) : <span>Escolha uma data</span>}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
              </div>
            </CardContent>
          </Card>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="outline" onClick={() => navigate("/obras")}>Cancelar</Button>
            <Button type="submit">Salvar</Button>
          </div>
        </form>
      </Form>
    </>
  );
};

export default ObraFormPage;