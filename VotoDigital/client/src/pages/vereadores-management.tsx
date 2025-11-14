import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { UserPlus, Search, Shield } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function VereadoresManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  
  const [newVereador, setNewVereador] = useState({
    fullName: "",
    username: "",
    password: "",
    role: "vereador",
  });

  const vereadores = [
    { id: "1", fullName: "João Silva Santos", username: "joao.silva", role: "vereador", isActive: true },
    { id: "2", fullName: "Maria Oliveira Costa", username: "maria.oliveira", role: "vereador", isActive: true },
    { id: "3", fullName: "Pedro Souza Lima", username: "pedro.souza", role: "vereador", isActive: true },
    { id: "4", fullName: "Ana Paula Ferreira", username: "ana.ferreira", role: "admin", isActive: true },
    { id: "5", fullName: "Carlos Eduardo Alves", username: "carlos.alves", role: "vereador", isActive: true },
    { id: "6", fullName: "Juliana Martins Rocha", username: "juliana.martins", role: "vereador", isActive: false },
    { id: "7", fullName: "Roberto Carlos Dias", username: "roberto.dias", role: "vereador", isActive: true },
    { id: "8", fullName: "Fernanda Lima Santos", username: "fernanda.lima", role: "vereador", isActive: true },
    { id: "9", fullName: "Ricardo Mendes Silva", username: "ricardo.mendes", role: "vereador", isActive: true },
    { id: "10", fullName: "Patrícia Costa Oliveira", username: "patricia.costa", role: "vereador", isActive: true },
  ];

  const filteredVereadores = vereadores.filter((v) =>
    v.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    v.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCreateVereador = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newVereador.fullName || !newVereador.username || !newVereador.password) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos",
        variant: "destructive",
      });
      return;
    }

    toast({
      title: "Vereador criado com sucesso",
      description: `${newVereador.fullName} foi adicionado ao sistema`,
    });

    setIsDialogOpen(false);
    setNewVereador({ fullName: "", username: "", password: "", role: "vereador" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium">Gerenciamento de Vereadores</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie os usuários do sistema de votação
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-vereador">
              <UserPlus className="h-4 w-4 mr-2" />
              Adicionar Vereador
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Novo Vereador</DialogTitle>
              <DialogDescription>
                Adicione um novo vereador ao sistema
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateVereador}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Nome Completo</Label>
                  <Input
                    id="fullName"
                    value={newVereador.fullName}
                    onChange={(e) => setNewVereador({ ...newVereador, fullName: e.target.value })}
                    data-testid="input-vereador-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Usuário</Label>
                  <Input
                    id="username"
                    value={newVereador.username}
                    onChange={(e) => setNewVereador({ ...newVereador, username: e.target.value })}
                    data-testid="input-vereador-username"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <Input
                    id="password"
                    type="password"
                    value={newVereador.password}
                    onChange={(e) => setNewVereador({ ...newVereador, password: e.target.value })}
                    data-testid="input-vereador-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Tipo</Label>
                  <Select
                    value={newVereador.role}
                    onValueChange={(value) => setNewVereador({ ...newVereador, role: value })}
                  >
                    <SelectTrigger data-testid="select-vereador-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="vereador">Vereador</SelectItem>
                      <SelectItem value="admin">Administrador</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" data-testid="button-save-vereador">
                  Criar Vereador
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou usuário..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-vereadores"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Lista de Vereadores</CardTitle>
          <CardDescription>
            {filteredVereadores.length} {filteredVereadores.length === 1 ? "vereador" : "vereadores"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {filteredVereadores.map((vereador) => (
              <div
                key={vereador.id}
                className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                data-testid={`card-vereador-${vereador.id}`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <Avatar>
                    <AvatarFallback className="bg-primary/10 text-primary font-medium">
                      {vereador.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <div className="font-medium">{vereador.fullName}</div>
                    <div className="text-sm text-muted-foreground">@{vereador.username}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {vereador.role === "admin" && (
                    <Badge variant="secondary" className="gap-1">
                      <Shield className="h-3 w-3" />
                      Admin
                    </Badge>
                  )}
                  <Badge variant={vereador.isActive ? "default" : "outline"}>
                    {vereador.isActive ? "Ativo" : "Inativo"}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
