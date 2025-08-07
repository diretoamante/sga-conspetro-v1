import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MoreHorizontal, PlusCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/PageHeader";
import { supabase } from "@/integrations/supabase/client";
import { Veiculo } from "@/types/veiculo";
import { showSuccess, showError } from "@/utils/toast";

const fetchVeiculos = async () => {
  const { data, error } = await supabase.from("veiculos").select("*").order("placa");
  if (error) throw error;
  return data;
};

const deleteVeiculo = async (id: string) => {
  const { error } = await supabase.from("veiculos").delete().eq("id", id);
  if (error) throw error;
};

const FrotaPage = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedVeiculo, setSelectedVeiculo] = useState<Veiculo | null>(null);

  const { data: veiculos, isLoading } = useQuery({ queryKey: ['veiculos'], queryFn: fetchVeiculos });

  const deleteMutation = useMutation({
    mutationFn: deleteVeiculo,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veiculos'] });
      showSuccess("Veículo excluído com sucesso!");
      setIsDeleteDialogOpen(false);
      setSelectedVeiculo(null);
    },
    onError: (error) => {
      showError(`Erro ao excluir: ${error.message}`);
    },
  });

  const handleDelete = () => {
    if (!selectedVeiculo) return;
    deleteMutation.mutate(selectedVeiculo.id!);
  };

  const openDeleteDialog = (veiculo: Veiculo) => {
    setSelectedVeiculo(veiculo);
    setIsDeleteDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Frota de Veículos"
        description="Liste, adicione, edite e remova veículos da frota."
      >
        <Button onClick={() => navigate("/frota/novo")}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Veículo
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Placa</TableHead>
                <TableHead>Marca/Modelo</TableHead>
                <TableHead className="hidden md:table-cell">Ano</TableHead>
                <TableHead className="hidden sm:table-cell">Tipo</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead><span className="sr-only">Ações</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                    <TableCell className="hidden md:table-cell"><Skeleton className="h-5 w-20" /></TableCell>
                    <TableCell className="hidden sm:table-cell"><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell className="hidden sm:table-cell"><Skeleton className="h-6 w-28" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                  </TableRow>
                ))
              ) : veiculos && veiculos.length > 0 ? veiculos.map((veiculo) => (
                <TableRow key={veiculo.id}>
                  <TableCell className="font-medium">{veiculo.placa}</TableCell>
                  <TableCell>{veiculo.marca} {veiculo.modelo}</TableCell>
                  <TableCell className="hidden md:table-cell">{veiculo.ano_fabricacao}/{veiculo.ano_modelo}</TableCell>
                  <TableCell className="hidden sm:table-cell">{veiculo.tipo}</TableCell>
                  <TableCell className="hidden sm:table-cell"><Badge>{veiculo.status}</Badge></TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button aria-haspopup="true" size="icon" variant="ghost">
                          <MoreHorizontal className="h-4 w-4" />
                          <span className="sr-only">Toggle menu</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Ações</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => navigate(`/frota/editar/${veiculo.id}`)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openDeleteDialog(veiculo)} className="text-destructive">Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center h-24">Nenhum veículo cadastrado.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta ação não pode ser desfeita. Isso excluirá permanentemente o veículo de placa "{selectedVeiculo?.placa}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default FrotaPage;