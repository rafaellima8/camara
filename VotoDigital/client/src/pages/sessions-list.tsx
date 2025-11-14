import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, FileText, Plus, Users, Loader2 } from "lucide-react";
import { Link } from "wouter";
import type { Session } from "@shared/schema";

export default function SessionsList() {
  const { data: sessions, isLoading, error } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "em_andamento":
        return <Badge className="bg-green-600 text-white">Em Andamento</Badge>;
      case "agendada":
        return <Badge variant="secondary">Agendada</Badge>;
      case "encerrada":
        return <Badge variant="outline">Encerrada</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground mt-4">Carregando sessões...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-12 text-center">
        <p className="text-destructive">Erro ao carregar sessões: {error.message}</p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium">Sessões Legislativas</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie e acompanhe as sessões da câmara municipal
          </p>
        </div>
        <Link href="/admin/sessions/new">
          <Button data-testid="button-create-session">
            <Plus className="h-4 w-4 mr-2" />
            Nova Sessão
          </Button>
        </Link>
      </div>

      {!sessions || sessions.length === 0 ? (
        <Card className="p-12 text-center">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma sessão encontrada</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Crie uma nova sessão para começar
          </p>
          <Link href="/admin/sessions/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Criar Primeira Sessão
            </Button>
          </Link>
        </Card>
      ) : (
        <div className="space-y-4">
          {sessions.map((session) => (
            <Card key={session.id} className="hover-elevate" data-testid={`card-session-${session.id}`}>
              <CardHeader>
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusBadge(session.status)}
                    </div>
                    <CardTitle className="text-xl">{session.title}</CardTitle>
                    <CardDescription className="mt-2">{session.description}</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-3 p-3 rounded-md bg-accent/50">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <div className="text-sm font-medium">Data e Hora</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(session.scheduledAt).toLocaleString("pt-BR")}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 p-3 rounded-md bg-accent/50">
                    <Clock className="h-5 w-5 text-primary" />
                    <div>
                      <div className="text-sm font-medium">Status</div>
                      <div className="text-sm text-muted-foreground capitalize">{session.status.replace('_', ' ')}</div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link href={`/admin/sessions/${session.id}`}>
                    <Button variant="outline" size="sm" data-testid={`button-view-session-${session.id}`}>
                      Ver Detalhes
                    </Button>
                  </Link>
                  {session.status === "em_andamento" && (
                    <Button size="sm" data-testid={`button-manage-session-${session.id}`}>
                      <Clock className="h-4 w-4 mr-2" />
                      Gerenciar Sessão
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
