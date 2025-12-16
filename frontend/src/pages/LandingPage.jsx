import { useNavigate } from "react-router-dom";
import { Button } from "../components/ui/button";
import { 
  Shield, 
  FileSearch, 
  Clock, 
  AlertTriangle, 
  Users, 
  BarChart3,
  ChevronRight,
  Zap,
  CheckCircle
} from "lucide-react";

const LandingPage = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: FileSearch,
      title: "AI Document Engine",
      description: "Scan contracts and disclosures using computer vision. Auto-flag discrepancies and generate compliance reports.",
      stat: "18 sec",
      statLabel: "Avg. Doc Review"
    },
    {
      icon: Clock,
      title: "Predictive Deadlines",
      description: "AI-powered deadline calculator with automated 48h/24h/1h escalation alerts. Never miss a critical date.",
      stat: "99.8%",
      statLabel: "Deadline Accuracy"
    },
    {
      icon: AlertTriangle,
      title: "Risk Radar",
      description: "Real-time monitoring for title defects, lender delays, and fraud detection with mitigation protocols.",
      stat: "1:500",
      statLabel: "Error Rate"
    },
    {
      icon: Users,
      title: "Stakeholder Sync",
      description: "Personalized communications across SMS, email, Slack, and Teams. Auto-detect communication gaps.",
      stat: "100+",
      statLabel: "Deals/Agent"
    }
  ];

  const metrics = [
    { value: "41%", label: "Reduction in Post-Contract Fallouts" },
    { value: "17.8h", label: "Saved Per Agent Weekly" },
    { value: "$2.1M", label: "Liability Prevented" },
    { value: "72h", label: "Deployment Time" }
  ];

  return (
    <div className="min-h-screen bg-graphite">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-graphite/80 backdrop-blur-xl border-b border-execution">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-ingenuity" />
            <span className="font-heading font-bold text-xl tracking-tight">TC SENTINEL</span>
          </div>
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              className="text-gray-400 hover:text-white"
              onClick={() => navigate("/login")}
              data-testid="nav-login-btn"
            >
              Sign In
            </Button>
            <Button 
              className="btn-primary px-6"
              onClick={() => navigate("/register")}
              data-testid="nav-register-btn"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-ingenuity/10 border border-ingenuity/30 rounded-full">
                <Zap className="w-4 h-4 text-ingenuity" />
                <span className="text-sm text-ingenuity font-mono">AI-Powered Transaction Coordination</span>
              </div>
              
              <h1 className="font-heading text-5xl lg:text-6xl font-black tracking-tight leading-tight">
                The Ultimate
                <span className="block text-ingenuity">Transaction Guardian</span>
              </h1>
              
              <p className="text-xl text-gray-400 leading-relaxed max-w-xl">
                Real-time risk prediction, automated compliance, and hyper-personalized stakeholder management. 
                Deploy in 72 hours.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  className="btn-primary px-8 py-6 text-lg"
                  onClick={() => navigate("/register")}
                  data-testid="hero-get-started-btn"
                >
                  Start Free Trial
                  <ChevronRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  variant="outline"
                  className="btn-secondary px-8 py-6 text-lg"
                  onClick={() => navigate("/login")}
                  data-testid="hero-login-btn"
                >
                  View Demo
                </Button>
              </div>
              
              <div className="flex items-center gap-6 pt-4">
                {["eXp Realty", "Compass", "Lone Wolf"].map((company) => (
                  <span key={company} className="text-gray-600 text-sm font-mono">
                    {company}
                  </span>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="absolute inset-0 bg-ingenuity/5 rounded-2xl blur-3xl" />
              <div className="relative card-surface p-8">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm text-gray-400 font-mono">LIVE DASHBOARD</span>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-ingenuity rounded-full animate-pulse" />
                    <span className="text-xs text-ingenuity font-mono">ACTIVE</span>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="bg-black/50 rounded-lg p-4">
                    <div className="text-3xl font-heading font-black text-ingenuity">87</div>
                    <div className="text-xs text-gray-500 font-mono mt-1">HEALTH SCORE</div>
                  </div>
                  <div className="bg-black/50 rounded-lg p-4">
                    <div className="text-3xl font-heading font-black text-legacy">3</div>
                    <div className="text-xs text-gray-500 font-mono mt-1">ACTIVE ALERTS</div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {["Contract Signed", "Inspection Complete", "Appraisal Pending"].map((item, i) => (
                    <div key={item} className="flex items-center gap-3 bg-black/30 rounded p-3">
                      <CheckCircle className={`w-4 h-4 ${i < 2 ? 'text-ingenuity' : 'text-gray-600'}`} />
                      <span className={`text-sm ${i < 2 ? 'text-white' : 'text-gray-500'}`}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Bar */}
      <section className="py-12 border-y border-execution bg-surface">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {metrics.map((metric) => (
              <div key={metric.label} className="text-center">
                <div className="text-4xl font-heading font-black text-ingenuity mb-2">
                  {metric.value}
                </div>
                <div className="text-sm text-gray-500 font-mono">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="font-heading text-4xl font-black mb-4">
              Why TC Sentinel <span className="text-ingenuity">Surpasses</span> Human TCs
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Zero blind spots. 24/7 monitoring. Predictive intervention that fixes issues before humans detect them.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feature) => (
              <div key={feature.title} className="card-surface p-8 group">
                <div className="flex items-start justify-between mb-6">
                  <div className="w-12 h-12 bg-ingenuity/10 rounded-lg flex items-center justify-center group-hover:bg-ingenuity/20 transition-colors">
                    <feature.icon className="w-6 h-6 text-ingenuity" />
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-heading font-black text-white">{feature.stat}</div>
                    <div className="text-xs text-gray-500 font-mono">{feature.statLabel}</div>
                  </div>
                </div>
                <h3 className="font-heading text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Performance Comparison */}
      <section className="py-24 px-6 bg-surface border-y border-execution">
        <div className="max-w-7xl mx-auto">
          <h2 className="font-heading text-4xl font-black text-center mb-16">
            Performance <span className="text-legacy">Standards</span>
          </h2>
          
          <div className="overflow-x-auto">
            <table className="w-full max-w-3xl mx-auto">
              <thead>
                <tr className="border-b border-execution">
                  <th className="text-left py-4 px-6 text-gray-400 font-mono text-sm">METRIC</th>
                  <th className="text-center py-4 px-6 text-gray-400 font-mono text-sm">HUMAN TC</th>
                  <th className="text-center py-4 px-6 text-ingenuity font-mono text-sm">TC SENTINEL</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { metric: "Deadline Accuracy", human: "92%", ai: "99.8%" },
                  { metric: "Error Rate", human: "1:12 deals", ai: "1:500 deals" },
                  { metric: "Avg. Doc Review", human: "8 min", ai: "18 sec" },
                  { metric: "Scalability Limit", human: "25 deals", ai: "100+ deals" },
                ].map((row) => (
                  <tr key={row.metric} className="border-b border-execution/50">
                    <td className="py-4 px-6 font-medium">{row.metric}</td>
                    <td className="py-4 px-6 text-center text-gray-500">{row.human}</td>
                    <td className="py-4 px-6 text-center text-ingenuity font-bold">{row.ai}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="font-heading text-4xl lg:text-5xl font-black mb-6">
            Ready to Transform Your
            <span className="block text-ingenuity">Transaction Workflow?</span>
          </h2>
          <p className="text-xl text-gray-400 mb-10">
            Deploy in 72 hours. Zero onboarding fee until end of year.
          </p>
          <Button 
            className="btn-primary px-12 py-6 text-lg"
            onClick={() => navigate("/register")}
            data-testid="cta-get-started-btn"
          >
            Start Your Free Trial
            <ChevronRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-execution">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-ingenuity" />
            <span className="font-heading font-bold">TC SENTINEL</span>
          </div>
          <p className="text-sm text-gray-600 font-mono">
            © 2024 TC Sentinel. AI-Powered Transaction Coordination.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
