import { ArrowUpRight, ArrowDownLeft, Wallet } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface BalanceCardProps {
  balance: number;
  incoming: number;
  outgoing: number;
}

const BalanceCard = ({ balance, incoming, outgoing }: BalanceCardProps) => {
  return (
    <Card className="overflow-hidden border-0 shadow-xl bg-gradient-to-br from-foreground to-foreground/90">
      <CardContent className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center">
              <Wallet className="w-6 h-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-background/60">Available Balance</p>
              <p className="text-3xl md:text-4xl font-heading font-bold text-background">
                ${balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-background/10">
            <div className="w-10 h-10 rounded-lg bg-success/20 flex items-center justify-center">
              <ArrowDownLeft className="w-5 h-5 text-success" />
            </div>
            <div>
              <p className="text-xs text-background/60">Received</p>
              <p className="text-lg font-semibold text-success">
                +${incoming.toLocaleString()}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-4 rounded-xl bg-background/10">
            <div className="w-10 h-10 rounded-lg bg-destructive/20 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5 text-destructive" />
            </div>
            <div>
              <p className="text-xs text-background/60">Sent</p>
              <p className="text-lg font-semibold text-background">
                -${outgoing.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default BalanceCard;
