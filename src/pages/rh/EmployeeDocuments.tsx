import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface EmployeeDocumentsProps {
  employeeId: string;
}

const EmployeeDocuments: React.FC<EmployeeDocumentsProps> = ({ employeeId }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Documentos do Funcionário</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">
          Funcionalidade de gerenciamento de documentos para o funcionário com ID: {employeeId} será implementada aqui.
        </p>
        {/* Future implementation for document upload/management */}
      </CardContent>
    </Card>
  );
};

export default EmployeeDocuments;