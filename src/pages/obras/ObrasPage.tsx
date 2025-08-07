import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { PageHeader } from "@/components/PageHeader";
import { obrasDB } from "@/data/obrasMock";
import { Obra } from "@/types/obra";
import { showSuccess } from "@/utils/toast";
import { Badge } from "@/components/ui/badge";

const ObrasPage = () => {
  const navigate = useNavigate();
  const [obras, setObras] = useState<Obra[]>(obrasDB);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedObra, setSelectedObra] = useState<Obra | null>(null);

  const handleDelete = () => {
    if (!selectedObra) return;
    const index = obrasDB.findIndex(o => o.id === selectedObra.id);
    if (index > -1) {
      obrasDB.splice(index, 1);
    }
    setObras([...obrasDB]);
    showSuccess("Obra excluída com sucesso!");
    setIsDeleteDialogOpen(false);
    setSelectedObra(null);
  };

  const openDeleteDialog = (obra: Obra) => {
    setSelectedObra(obra);
    setIsDeleteDialogOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Obras"
        description="Liste, adicione, edite e remova obras e contratos."
      >
        <Button onClick={() => navigate("/obras/nova")}>
          <PlusCircle className="mr-2 h-4 w-4" />
          Adicionar Obra
        </Button>
      </PageHeader>
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nome da Obra</TableHead>
                <TableHead className="hidden md:table-cell">Cliente</TableHead>
                <TableHead className="hidden sm:table-cell">Status</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead><span className="sr-only">Ações</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {obras.length > 0 ? obras.map((obra) => (
                <TableRow key={obra.id}>
                  <TableCell className="font-medium">{obra.nome}</TableCell>
                  <TableCell className="hidden md:table-cell">{obra.cliente}</TableCell>
                  <TableCell className="hidden sm:table-cell"><Badge>{obra.status}</Badge></TableCell>
                  <TableCell className="text-right">{obra.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</TableCell>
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
                        <DropdownMenuItem onClick={() => navigate(`/obras/editar/${obra.id}`)}>Editar</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openDeleteDialog(obra)} className="text-destructive">Excluir</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">Nenhuma obra cadastrada.</TableCell>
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
              Esta ação não pode ser desfeita. Isso excluirá permanentemente a obra "{selectedObra?.nome}".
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

export default ObrasPage;