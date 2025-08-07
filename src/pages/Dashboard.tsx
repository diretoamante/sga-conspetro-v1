import { Link } from "react-router-dom";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, HardHat, Truck, Archive, DollarSign } from "lucide-react";

const modules = [
  { title: "Recursos Humanos", description: "Gerencie funcionários e equipes.", icon: Users, path: "/rh/funcionarios", enabled: true },
  { title: "Obras", description: "Acompanhe licitações e contratos.", icon: HardHat, path: "/obras", enabled: true },
  { title: "Frota", description: "Controle veículos e manutenções.", icon: Truck, path: "/frota", enabled: true },
  { title: "Patrimônio", description: "Administre os bens da empresa.", icon: Archive, path: "#", enabled: false },
  { title: "Financeiro", description: "Gerencie contas a pagar e receber.", icon: DollarSign, path: "#", enabled: false },
];

const Dashboard = () => {
  return (
    <div className="w-full">
      <h1 className="text-3xl font-bold mb-2">Painel de Controle</h1>
      <p className="text-muted-foreground mb-6">Bem-vindo ao sistema de gestão da CONSERVIAS.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((mod) => (
          <Link to={mod.enabled ? mod.path : "#"} key={mod.title} className={!mod.enabled ? "pointer-events-none" : ""}>
            <Card className={`hover:border-primary transition-colors ${!mod.enabled ? "bg-muted/50" : ""}`}>
              <CardHeader>
                <div className="flex items-center gap-4">
                  <mod.icon className="h-8 w-8 text-primary" />
                  <div>
                    <CardTitle>{mod.title}</CardTitle>
                    <CardDescription>{mod.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;