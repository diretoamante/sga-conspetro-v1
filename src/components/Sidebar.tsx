import { Link, useLocation, useNavigate } from "react-router-dom";
import { Building2, LayoutDashboard, Users, ChevronDown, HardHat, LogOut, Truck } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isActive = (path: string) => location.pathname.startsWith(path);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  return (
    <aside className="hidden md:flex w-72 flex-shrink-0 bg-gray-100 dark:bg-gray-900 p-4 flex-col border-r">
      <div className="flex items-center gap-2 mb-8 px-2">
        <Building2 className="h-8 w-8 text-primary" />
        <h1 className="text-xl font-bold tracking-tight">CONSERVIAS</h1>
      </div>
      <nav className="flex flex-col gap-1 flex-1">
        <Link to="/">
          <Button variant={location.pathname === "/" ? "secondary" : "ghost"} className="w-full justify-start text-md">
            <LayoutDashboard className="mr-2 h-5 w-5" />
            Dashboard
          </Button>
        </Link>
        <Collapsible defaultOpen={isActive('/rh')}>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between text-md">
              <div className="flex items-center">
                <Users className="mr-2 h-5 w-5" />
                Recursos Humanos
              </div>
              <ChevronDown className="h-4 w-4 transition-transform [&[data-state=open]]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pl-8 pt-1 flex flex-col gap-1">
            <Link to="/rh/funcionarios">
              <Button variant={location.pathname.includes("/rh/funcionarios") ? "secondary" : "ghost"} size="sm" className="w-full justify-start">
                Funcionários
              </Button>
            </Link>
          </CollapsibleContent>
        </Collapsible>
        <Link to="/obras">
          <Button variant={isActive("/obras") ? "secondary" : "ghost"} className="w-full justify-start text-md">
            <HardHat className="mr-2 h-5 w-5" />
            Obras
          </Button>
        </Link>
        <Link to="/frota">
          <Button variant={isActive("/frota") ? "secondary" : "ghost"} className="w-full justify-start text-md">
            <Truck className="mr-2 h-5 w-5" />
            Frota
          </Button>
        </Link>
      </nav>
      <Button variant="ghost" className="w-full justify-start text-md" onClick={handleLogout}>
        <LogOut className="mr-2 h-5 w-5" />
        Sair
      </Button>
    </aside>
  );
};

export default Sidebar;