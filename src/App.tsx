import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import EmployeesPage from "./pages/rh/EmployeesPage";
import EmployeeFormPage from "./pages/rh/EmployeeFormPage";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/rh/funcionarios" element={<EmployeesPage />} />
            <Route path="/rh/funcionarios/novo" element={<EmployeeFormPage />} />
            <Route path="/rh/funcionarios/editar/:id" element={<EmployeeFormPage />} />
          </Route>
          {/* As rotas de login/autenticação podem ser adicionadas aqui fora do Layout principal */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;