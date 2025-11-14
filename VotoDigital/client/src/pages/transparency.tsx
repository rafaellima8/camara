import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Calendar, Download, Eye } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function TransparencyPortal() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  const votings = [
    {
      id: "1",
      proposal: "PL 045/2025",
      title: "Projeto de Lei sobre Mobilidade Urbana",
      session: "Sessão Ordinária",
      date: "14/11/2025 14:30",
      status: "aprovada",
      sim: 10,
      nao: 3,
      abstencao: 2,
    },
    {
      id: "2",
      proposal: "PL 044/2025",
      title: "Projeto de Lei sobre Coleta Seletiva",
      session: "Sessão Ordinária",
      date: "14/11/2025 15:00",
      status: "rejeitada",
      sim: 4,
      nao: 9,
      abstencao: 2,
    },
    {
      id: "3",
      proposal: "PL 043/2025",
      title: "Projeto de Lei sobre Iluminação Pública",
      session: "Sessão Extraordinária",
      date: "13/11/2025 10:30",
      status: "aprovada",
      sim: 13,
      nao: 1,
      abstencao: 1,
    },
  ];

  const filteredVotings = votings.filter((voting) => {
    const matchesSearch =
      voting.proposal.toLowerCase().includes(searchTerm.toLowerCase()) ||
      voting.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === "all" || voting.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "aprovada":
        return <Badge className="bg-green-600 text-white">Aprovada</Badge>;
      case "rejeitada":
        return <Badge className="bg-red-600 text-white">Rejeitada</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-medium">Portal de Transparência</h1>
        <p className="text-muted-foreground mt-1">
          Consulte o histórico de votações e resultados das sessões legislativas
        </p>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por número ou título da proposta..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-search-proposals"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-48" data-testid="select-filter-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="aprovada">Aprovadas</SelectItem>
                <SelectItem value="rejeitada">Rejeitadas</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      <div className="space-y-4">
        {filteredVotings.map((voting) => (
          <Card key={voting.id} className="hover-elevate" data-testid={`card-voting-${voting.id}`}>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">{voting.proposal}</Badge>
                    {getStatusBadge(voting.status)}
                  </div>
                  <CardTitle className="text-xl">{voting.title}</CardTitle>
                  <CardDescription className="mt-2 flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {voting.date}
                    </span>
                    <span>{voting.session}</span>
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center p-3 rounded-md bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                  <div className="text-2xl font-mono font-bold text-green-700 dark:text-green-400">
                    {voting.sim}
                  </div>
                  <div className="text-sm text-green-600 dark:text-green-500">Sim</div>
                </div>
                <div className="text-center p-3 rounded-md bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800">
                  <div className="text-2xl font-mono font-bold text-red-700 dark:text-red-400">
                    {voting.nao}
                  </div>
                  <div className="text-sm text-red-600 dark:text-red-500">Não</div>
                </div>
                <div className="text-center p-3 rounded-md bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700">
                  <div className="text-2xl font-mono font-bold text-gray-700 dark:text-gray-400">
                    {voting.abstencao}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-500">Abstenção</div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" data-testid={`button-view-details-${voting.id}`}>
                  <Eye className="h-4 w-4 mr-2" />
                  Ver Detalhes
                </Button>
                <Button variant="outline" size="sm" data-testid={`button-download-report-${voting.id}`}>
                  <Download className="h-4 w-4 mr-2" />
                  Baixar Ata
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredVotings.length === 0 && (
          <Card className="p-12 text-center">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Nenhum resultado encontrado</h3>
            <p className="text-sm text-muted-foreground">
              Tente ajustar os filtros ou termos de busca
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
