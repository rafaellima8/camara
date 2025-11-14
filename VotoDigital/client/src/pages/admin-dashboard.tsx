import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Users, Vote, FileText, Plus, Play, Pause, StopCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { TimerDisplay } from "@/components/timer-display";
import { Link } from "wouter";

export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-medium">Dashboard Administrativo</h1>
          <p className="text-muted-foreground mt-1">
            Controle e gerenciamento de sessões legislativas
          </p>
        </div>
        <Link href="/admin/sessions/new">
          <Button data-testid="button-create-session">
            <Plus className="h-4 w-4 mr-2" />
            Nova Sessão
          </Button>
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Sessões Hoje</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-medium" data-testid="text-sessions-today">2</div>
            <p className="text-xs text-muted-foreground">1 em andamento</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vereadores Presentes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-medium" data-testid="text-present-councilors">12/15</div>
            <p className="text-xs text-muted-foreground">Quórum atingido</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Votações Realizadas</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-medium" data-testid="text-total-votes">48</div>
            <p className="text-xs text-muted-foreground">Este mês</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Atas Geradas</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-medium" data-testid="text-minutes-generated">15</div>
            <p className="text-xs text-muted-foreground">Este mês</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Active Session Control */}
        <Card>
          <CardHeader>
            <CardTitle>Sessão Ativa</CardTitle>
            <CardDescription>Controle da sessão em andamento</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-medium">Sessão Ordinária - 14/11/2025</h3>
                <Badge variant="default" data-testid="badge-session-status">Em Andamento</Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                Iniciada às 14:00
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-md bg-accent/50">
                <span className="text-sm font-medium">Proposta atual:</span>
                <span className="text-sm">PL 045/2025</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-md bg-accent/50">
                <span className="text-sm font-medium">Votação:</span>
                <Badge variant="secondary" data-testid="badge-voting-status">Aguardando</Badge>
              </div>
            </div>

            <div className="flex gap-2">
              <Button className="flex-1" data-testid="button-start-voting">
                <Play className="h-4 w-4 mr-2" />
                Iniciar Votação
              </Button>
              <Button variant="outline" className="flex-1" data-testid="button-pause-session">
                <Pause className="h-4 w-4 mr-2" />
                Pausar
              </Button>
              <Button variant="destructive" data-testid="button-end-session">
                <StopCircle className="h-4 w-4 mr-2" />
                Encerrar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Timer */}
        <TimerDisplay initialMinutes={5} />
      </div>

      {/* Recent Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Sessões Recentes</CardTitle>
          <CardDescription>Histórico das últimas sessões realizadas</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { id: 1, title: "Sessão Ordinária", date: "14/11/2025 14:00", status: "em_andamento", proposals: 5 },
              { id: 2, title: "Sessão Extraordinária", date: "13/11/2025 10:00", status: "encerrada", proposals: 3 },
              { id: 3, title: "Sessão Ordinária", date: "07/11/2025 14:00", status: "encerrada", proposals: 8 },
            ].map((session) => (
              <div
                key={session.id}
                className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                data-testid={`card-session-${session.id}`}
              >
                <div className="flex-1">
                  <h4 className="font-medium">{session.title}</h4>
                  <p className="text-sm text-muted-foreground">{session.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm font-medium">{session.proposals} propostas</div>
                  </div>
                  <Badge
                    variant={session.status === "em_andamento" ? "default" : "secondary"}
                  >
                    {session.status === "em_andamento" ? "Em Andamento" : "Encerrada"}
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
