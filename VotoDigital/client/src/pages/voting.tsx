import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, Minus, Vote as VoteIcon, Clock, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { wsClient } from "@/lib/websocket";
import { queryClient } from "@/lib/queryClient";
import { api } from "@/lib/api";
import type { Proposal } from "@shared/schema";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function VotingPage() {
  const [selectedVote, setSelectedVote] = useState<"sim" | "nao" | "abstencao" | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [hasVoted, setHasVoted] = useState(false);
  const { toast } = useToast();

  // Query all sessions to find active one
  const { data: sessions } = useQuery({
    queryKey: ["/api/sessions"],
  });

  const activeSession = sessions?.find((s: any) => s.status === "em_andamento");

  const { data: proposals } = useQuery({
    queryKey: ["/api/sessions", activeSession?.id, "proposals"],
    enabled: !!activeSession?.id,
  });

  const activeProposal = proposals?.find((p: any) => p.status === "em_votacao");

  const voteMutation = useMutation({
    mutationFn: (choice: "sim" | "nao" | "abstencao") => {
      if (!activeProposal) throw new Error("No active proposal");
      return api.votes.create(activeProposal.id, choice);
    },
    onSuccess: () => {
      setHasVoted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      toast({
        title: "Voto registrado com sucesso",
        description: "Seu voto foi computado e registrado no sistema.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao registrar voto",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // WebSocket real-time updates
  useEffect(() => {
    const handleProposalUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sessions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
    };

    const handleVoteUpdate = () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
    };

    wsClient.on("proposal_status_updated", handleProposalUpdate);
    wsClient.on("vote_registered", handleVoteUpdate);

    return () => {
      wsClient.off("proposal_status_updated", handleProposalUpdate);
      wsClient.off("vote_registered", handleVoteUpdate);
    };
  }, []);

  const handleVoteSelect = (vote: "sim" | "nao" | "abstencao") => {
    if (hasVoted || voteMutation.isPending) return;
    setSelectedVote(vote);
    setShowConfirmDialog(true);
  };

  const handleConfirmVote = () => {
    if (!selectedVote) return;
    setShowConfirmDialog(false);
    voteMutation.mutate(selectedVote);
  };

  const voteButtons = [
    {
      value: "sim" as const,
      label: "SIM",
      icon: Check,
      className: "bg-green-600 text-white border-green-700",
      testId: "button-vote-sim",
    },
    {
      value: "nao" as const,
      label: "NÃO",
      icon: X,
      className: "bg-red-600 text-white border-red-700",
      testId: "button-vote-nao",
    },
    {
      value: "abstencao" as const,
      label: "ABSTENÇÃO",
      icon: Minus,
      className: "bg-gray-600 text-white border-gray-700",
      testId: "button-vote-abstencao",
    },
  ];

  if (!activeProposal) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="p-12 text-center">
          <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">Nenhuma votação em andamento</h3>
          <p className="text-sm text-muted-foreground">
            Aguarde o início da próxima votação
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-medium">Interface de Votação</h1>
        <p className="text-muted-foreground mt-1">
          Registre seu voto na proposta em discussão
        </p>
      </div>

      {hasVoted && (
        <Alert className="bg-green-50 border-green-200 dark:bg-green-950 dark:border-green-800">
          <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            Seu voto foi registrado com sucesso. Aguarde a próxima votação.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <CardTitle className="text-xl">{activeProposal.title}</CardTitle>
              <CardDescription className="mt-2">Proposta em votação</CardDescription>
            </div>
            <Badge variant="default" data-testid="badge-voting-status">
              <VoteIcon className="h-3 w-3 mr-1" />
              Votação Aberta
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-4 rounded-md bg-muted/50">
            <h3 className="font-medium mb-2">Descrição da Proposta</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              {activeProposal.description}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium text-center">Registre seu voto</h3>
            <div className="grid gap-3">
              {voteButtons.map((button) => (
                <Button
                  key={button.value}
                  onClick={() => handleVoteSelect(button.value)}
                  disabled={hasVoted || voteMutation.isPending}
                  className={`h-20 text-xl font-medium ${button.className}`}
                  data-testid={button.testId}
                >
                  {voteMutation.isPending ? (
                    <Loader2 className="h-8 w-8 mr-3 animate-spin" />
                  ) : (
                    <button.icon className="h-8 w-8 mr-3" />
                  )}
                  {button.label}
                </Button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar voto</AlertDialogTitle>
            <AlertDialogDescription>
              Você está prestes a registrar seu voto como{" "}
              <strong className="uppercase">{selectedVote}</strong>.
              Esta ação não pode ser desfeita. Deseja confirmar?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-vote">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmVote} data-testid="button-confirm-vote">
              Confirmar Voto
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
