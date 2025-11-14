import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { wsClient } from "@/lib/websocket";
import { queryClient } from "@/lib/queryClient";
import { Loader2 } from "lucide-react";

export default function LedPanel() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [voteCount, setVoteCount] = useState({ sim: 0, nao: 0, abstencao: 0 });

  // Mock active proposal - in real app, this would be fetched from active session
  const { data: proposal, isLoading } = useQuery({
    queryKey: ["/api/sessions", "active", "active-proposal"],
    enabled: false,
    retry: false,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // WebSocket real-time vote updates
  useEffect(() => {
    const handleVoteUpdate = (data: any) => {
      if (data.type === "vote_registered" && data.count) {
        setVoteCount(data.count);
      }
    };

    wsClient.on("vote_registered", handleVoteUpdate);

    return () => {
      wsClient.off("vote_registered", handleVoteUpdate);
    };
  }, []);

  // Mock data for demo
  const displayData = {
    proposal: proposal?.title || "Aguardando votação...",
    sim: voteCount.sim || 8,
    nao: voteCount.nao || 3,
    abstencao: voteCount.abstencao || 1,
    total: 15,
  };

  const votedCount = displayData.sim + displayData.nao + displayData.abstencao;
  const percentage = (votedCount / displayData.total) * 100;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950 text-white flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 animate-spin text-white mx-auto" />
          <p className="text-gray-300 mt-4">Carregando painel...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-950 text-white p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-medium">Câmara Municipal de Cardeal da Silva</h1>
          <p className="text-xl text-gray-300">Sistema de Votação Eletrônica</p>
          <div className="text-lg text-gray-400 font-mono">
            {currentTime.toLocaleString("pt-BR", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </div>
        </div>

        {/* Current Proposal */}
        <Card className="bg-gray-800/50 border-gray-700 p-8">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge className="bg-green-600 text-white text-lg px-4 py-2" data-testid="badge-voting-active">
                {proposal ? "VOTAÇÃO EM ANDAMENTO" : "AGUARDANDO"}
              </Badge>
              <div className="text-2xl font-mono font-medium" data-testid="text-vote-progress">
                {votedCount}/{displayData.total} votos
              </div>
            </div>
            <div className="relative overflow-hidden">
              <h2 className="text-3xl font-medium text-center py-4" data-testid="text-proposal-title">
                {displayData.proposal}
              </h2>
            </div>
            <Progress value={percentage} className="h-3" />
          </div>
        </Card>

        {/* Vote Results */}
        <div className="grid grid-cols-3 gap-6">
          <Card className="bg-green-600/20 border-green-600 p-8 text-center">
            <div className="space-y-2">
              <div className="text-xl font-medium text-green-400">SIM</div>
              <div className="text-8xl font-mono font-bold text-green-400" data-testid="text-vote-sim">
                {displayData.sim}
              </div>
              <div className="text-lg text-green-300">
                {displayData.total > 0 ? ((displayData.sim / displayData.total) * 100).toFixed(1) : 0}%
              </div>
            </div>
          </Card>

          <Card className="bg-red-600/20 border-red-600 p-8 text-center">
            <div className="space-y-2">
              <div className="text-xl font-medium text-red-400">NÃO</div>
              <div className="text-8xl font-mono font-bold text-red-400" data-testid="text-vote-nao">
                {displayData.nao}
              </div>
              <div className="text-lg text-red-300">
                {displayData.total > 0 ? ((displayData.nao / displayData.total) * 100).toFixed(1) : 0}%
              </div>
            </div>
          </Card>

          <Card className="bg-gray-600/20 border-gray-600 p-8 text-center">
            <div className="space-y-2">
              <div className="text-xl font-medium text-gray-400">ABSTENÇÃO</div>
              <div className="text-8xl font-mono font-bold text-gray-400" data-testid="text-vote-abstencao">
                {displayData.abstencao}
              </div>
              <div className="text-lg text-gray-300">
                {displayData.total > 0 ? ((displayData.abstencao / displayData.total) * 100).toFixed(1) : 0}%
              </div>
            </div>
          </Card>
        </div>

        {/* Session Info */}
        <div className="grid grid-cols-2 gap-6">
          <Card className="bg-gray-800/50 border-gray-700 p-6">
            <h3 className="text-lg font-medium mb-4">Quórum</h3>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-4xl font-mono font-bold">12/15</div>
                <div className="text-sm text-gray-400 mt-1">Vereadores presentes</div>
              </div>
              <Badge className="bg-green-600 text-white text-sm">Atingido</Badge>
            </div>
          </Card>

          <Card className="bg-gray-800/50 border-gray-700 p-6">
            <h3 className="text-lg font-medium mb-4">Tempo de Sessão</h3>
            <div className="text-4xl font-mono font-bold">02:45:30</div>
            <div className="text-sm text-gray-400 mt-1">Iniciada às 14:00</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
