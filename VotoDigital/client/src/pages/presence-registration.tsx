import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { UserCheck, UserX, Users, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PresenceRegistration() {
  const [presenceList, setPresenceList] = useState([
    { id: "1", fullName: "João Silva Santos", present: true, checkedInAt: "14:00" },
    { id: "2", fullName: "Maria Oliveira Costa", present: true, checkedInAt: "14:02" },
    { id: "3", fullName: "Pedro Souza Lima", present: false, checkedInAt: null },
    { id: "4", fullName: "Ana Paula Ferreira", present: true, checkedInAt: "14:01" },
    { id: "5", fullName: "Carlos Eduardo Alves", present: true, checkedInAt: "14:00" },
    { id: "6", fullName: "Juliana Martins Rocha", present: false, checkedInAt: null },
    { id: "7", fullName: "Roberto Carlos Dias", present: true, checkedInAt: "14:03" },
    { id: "8", fullName: "Fernanda Lima Santos", present: true, checkedInAt: "14:02" },
    { id: "9", fullName: "Ricardo Mendes Silva", present: true, checkedInAt: "14:01" },
    { id: "10", fullName: "Patrícia Costa Oliveira", present: false, checkedInAt: null },
    { id: "11", fullName: "Marcos Paulo Souza", present: true, checkedInAt: "14:04" },
    { id: "12", fullName: "Beatriz Ferreira Lima", present: true, checkedInAt: "14:00" },
    { id: "13", fullName: "Lucas Henrique Alves", present: true, checkedInAt: "14:05" },
    { id: "14", fullName: "Camila Rodrigues Costa", present: true, checkedInAt: "14:01" },
    { id: "15", fullName: "Rafael Santos Martins", present: true, checkedInAt: "14:03" },
  ]);

  const { toast } = useToast();

  const presentCount = presenceList.filter((v) => v.present).length;
  const totalCount = presenceList.length;
  const quorumReached = presentCount >= Math.ceil(totalCount / 2);

  const togglePresence = (id: string) => {
    setPresenceList((prev) =>
      prev.map((vereador) =>
        vereador.id === id
          ? {
              ...vereador,
              present: !vereador.present,
              checkedInAt: !vereador.present
                ? new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })
                : null,
            }
          : vereador
      )
    );

    const vereador = presenceList.find((v) => v.id === id);
    toast({
      title: vereador?.present ? "Presença removida" : "Presença registrada",
      description: `${vereador?.fullName} ${vereador?.present ? "removido da" : "adicionado à"} lista de presença`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium">Registro de Presença</h1>
        <p className="text-muted-foreground mt-1">
          Controle de presença dos vereadores na sessão
        </p>
      </div>

      {/* Summary Card */}
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center gap-4 p-4 rounded-md bg-accent/50">
              <Users className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-mono font-bold" data-testid="text-presence-count">
                  {presentCount}/{totalCount}
                </div>
                <div className="text-sm text-muted-foreground">Vereadores presentes</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-md bg-accent/50">
              <CheckCircle2 className="h-8 w-8 text-primary" />
              <div>
                <div className="text-2xl font-mono font-bold">
                  {((presentCount / totalCount) * 100).toFixed(0)}%
                </div>
                <div className="text-sm text-muted-foreground">Taxa de presença</div>
              </div>
            </div>

            <div className="flex items-center gap-4 p-4 rounded-md bg-accent/50">
              <div className="flex-1">
                <div className="text-sm font-medium mb-2">Status do Quórum</div>
                <Badge
                  className={quorumReached ? "bg-green-600 text-white" : "bg-red-600 text-white"}
                  data-testid="badge-quorum-status"
                >
                  {quorumReached ? "Atingido" : "Não Atingido"}
                </Badge>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Presence List */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Vereadores</CardTitle>
          <CardDescription>
            Registre a presença dos vereadores na sessão
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {presenceList.map((vereador) => (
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
                    {vereador.present && vereador.checkedInAt && (
                      <div className="text-sm text-muted-foreground">
                        Check-in: {vereador.checkedInAt}
                      </div>
                    )}
                  </div>
                </div>
                <Button
                  variant={vereador.present ? "default" : "outline"}
                  onClick={() => togglePresence(vereador.id)}
                  data-testid={`button-toggle-presence-${vereador.id}`}
                >
                  {vereador.present ? (
                    <>
                      <UserCheck className="h-4 w-4 mr-2" />
                      Presente
                    </>
                  ) : (
                    <>
                      <UserX className="h-4 w-4 mr-2" />
                      Ausente
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
