import { Leaf, Zap } from 'lucide-react';

interface HeaderProps {
  apiConnected: boolean;
}

export function Header({ apiConnected }: HeaderProps) {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-glow">
            <Leaf className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold text-foreground">
              CarbonMatch AI
            </h1>
            <p className="text-xs text-muted-foreground">
              ML-Powered Emission Factor Mapping
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              apiConnected
                ? 'bg-success/10 text-success'
                : 'bg-warning/10 text-warning'
            }`}
          >
            <Zap className="w-3 h-3" />
            {apiConnected ? 'API Connected' : 'Demo Mode'}
          </div>
        </div>
      </div>
    </header>
  );
}
