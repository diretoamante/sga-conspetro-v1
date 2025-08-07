import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { showSuccess, showError } from '@/utils/toast';
import { Upload, Download, Trash2 } from 'lucide-react';

interface EmployeeDocumentsProps {
  employeeId: string;
}

const fetchDocuments = async (employeeId: string) => {
  const { data, error } = await supabase
    .from('documentos_rh')
    .select('*')
    .eq('funcionario_id', employeeId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

const EmployeeDocuments = ({ employeeId }: EmployeeDocumentsProps) => {
  const queryClient = useQueryClient();
  const [file, setFile] = useState<File | null>(null);
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState('');

  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents', employeeId],
    queryFn: () => fetchDocuments(employeeId),
  });

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!file || !titulo || !tipo) {
        throw new Error("Título, tipo e arquivo são obrigatórios.");
      }

      const filePath = `${employeeId}/${Date.now()}-${file.name}`;
      const { error: uploadError } = await supabase.storage
        .from('documentos_rh')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { error: insertError } = await supabase.from('documentos_rh').insert({
        funcionario_id: employeeId,
        titulo,
        tipo,
        arquivo: filePath,
        nome_arquivo: file.name,
      });

      if (insertError) throw insertError;
    },
    onSuccess: () => {
      showSuccess('Documento enviado com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['documents', employeeId] });
      setFile(null);
      setTitulo('');
      setTipo('');
    },
    onError: (error: any) => {
      showError(`Erro ao enviar documento: ${error.message}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (doc: { id: string, arquivo: string }) => {
      const { error: storageError } = await supabase.storage
        .from('documentos_rh')
        .remove([doc.arquivo]);
      if (storageError) throw storageError;

      const { error: dbError } = await supabase.from('documentos_rh').delete().eq('id', doc.id);
      if (dbError) throw dbError;
    },
    onSuccess: () => {
      showSuccess('Documento excluído com sucesso!');
      queryClient.invalidateQueries({ queryKey: ['documents', employeeId] });
    },
    onError: (error: any) => {
      showError(`Erro ao excluir documento: ${error.message}`);
    }
  });
  
  const handleDownload = async (filePath: string, fileName: string) => {
    try {
      const { data, error } = await supabase.storage.from('documentos_rh').download(filePath);
      if (error) throw error;
      const blob = new Blob([data]);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      showError(`Erro ao baixar o arquivo: ${error.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Enviar Novo Documento</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-3 gap-4 items-end">
          <Input placeholder="Título do Documento" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          <Input placeholder="Tipo (Ex: RG, CNH, Contrato)" value={tipo} onChange={(e) => setTipo(e.target.value)} />
          <Input type="file" onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)} />
          <Button onClick={() => uploadMutation.mutate()} disabled={uploadMutation.isPending} className="md:col-start-3">
            <Upload className="mr-2 h-4 w-4" />
            {uploadMutation.isPending ? 'Enviando...' : 'Enviar'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Documentos Enviados</CardTitle>
          <CardDescription>Lista de todos os documentos cadastrados para este funcionário.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Título</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Data de Envio</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center">Carregando...</TableCell></TableRow>
              ) : documents && documents.length > 0 ? (
                documents.map((doc) => (
                  <TableRow key={doc.id}>
                    <TableCell className="font-medium">{doc.titulo}</TableCell>
                    <TableCell>{doc.tipo}</TableCell>
                    <TableCell>{new Date(doc.created_at).toLocaleDateString('pt-BR')}</TableCell>
                    <TableCell className="text-right space-x-2">
                      <Button variant="outline" size="icon" onClick={() => handleDownload(doc.arquivo, doc.nome_arquivo)}>
                        <Download className="h-4 w-4" />
                      </Button>
                      <Button variant="destructive" size="icon" onClick={() => deleteMutation.mutate({ id: doc.id, arquivo: doc.arquivo })}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow><TableCell colSpan={4} className="text-center h-24">Nenhum documento encontrado.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default EmployeeDocuments;