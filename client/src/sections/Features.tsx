import { 
  Ticket, 
  Gavel, 
  RefreshCw, 
  Lock, 
  TrendingUp, 
  Users,
  Shield,
  Zap,
  DollarSign
} from "lucide-react";

const features = [
  {
    icon: Ticket,
    title: "Multi-Tier Ticketing",
    description: "Create events with multiple ticket tiers, each with custom pricing and supply limits.",
    gradient: "from-primary to-chart-1"
  },
  {
    icon: Gavel,
    title: "Primary & Resale Auctions",
    description: "Run English auctions for unsold tickets or let holders auction their tickets to the highest bidder.",
    gradient: "from-chart-2 to-chart-3"
  },
  {
    icon: RefreshCw,
    title: "P2P Marketplace",
    description: "List your tickets for resale at fixed prices. Update or cancel listings anytime before purchase.",
    gradient: "from-chart-3 to-chart-4"
  },
  {
    icon: Lock,
    title: "Secure Escrow",
    description: "All auction tickets are held in smart contract escrow until settlement, ensuring fair transactions.",
    gradient: "from-chart-4 to-chart-5"
  },
  {
    icon: Shield,
    title: "Refund Protection",
    description: "Event creators can cancel events before the deadline, triggering automatic refunds to all holders.",
    gradient: "from-chart-5 to-primary"
  },
  {
    icon: TrendingUp,
    title: "Dynamic Pricing",
    description: "Adjust tier prices before any sales occur. Increase or decrease supply based on demand.",
    gradient: "from-primary to-chart-2"
  },
  {
    icon: Users,
    title: "Role-Based Access",
    description: "Creators, buyers, and platform admins each have specific permissions for settlements and withdrawals.",
    gradient: "from-chart-2 to-chart-1"
  },
  {
    icon: Zap,
    title: "Instant Settlement",
    description: "Auction winners, sellers, or admins can settle auctions on-chain with automatic fund distribution.",
    gradient: "from-chart-1 to-chart-3"
  },
  {
    icon: DollarSign,
    title: "Platform Fees",
    description: "Transparent platform and resale fees. Creators and admins can withdraw proceeds after event ends.",
    gradient: "from-chart-3 to-primary"
  }
];

export function Features() {
  return (
    <section className="py-24 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 bg-gradient-to-b from-background via-muted/20 to-background" />
      
      <div className="container relative px-4 ">
        <div className="max-w-3xl mx-auto text-center mb-16 space-y-4">
          <h2 className="text-4xl md:text-5xl font-bold">
            <span className="bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text text-transparent">
              Everything You Need
            </span>
          </h2>
          <p className="text-xl text-muted-foreground">
            A complete ticketing platform built on blockchain technology with features that matter.
          </p>
        </div>

        <div className="grid grid-cols-1  md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="group   relative p-6 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/40 hover:border-primary/50 transition-all duration-300 hover:shadow-lg hover:shadow-primary/10"
              >
                <div className="space-y-4">
                  <div className="relative inline-block">
                    <div className={`absolute inset-0 bg-gradient-to-r ${feature.gradient} rounded-lg blur-md opacity-50 group-hover:opacity-75 transition-opacity`} />
                    <div className="relative p-3 rounded-lg bg-card border border-border/40">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-lg font-semibold mb-2 group-hover:text-primary transition-colors">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
