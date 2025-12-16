import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import {
  FileText,
  Clock,
  AlertTriangle,
  TrendingUp,
  ChevronRight,
  RefreshCw,
  Zap,
  Shield
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

const Dashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("tc_token");
      const headers = { Authorization: `Bearer ${token}` };

      const [analyticsRes, txRes, alertsRes] = await Promise.all([
        axios.get(`${API}/analytics/overview`, { headers, withCredentials: true }),
        axios.get(`${API}/transactions`, { headers, withCredentials: true }),
        axios.get(`${API}/risks/alerts`, { headers, withCredentials: true })
      ]);

      setAnalytics(analyticsRes.data);
      setTransactions(txRes.data.slice(0, 5));
      setAlerts(alertsRes.data.slice(0, 5));
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const riskColors = {
    low: "#00FF44",
    medium: "#F2C84B",
    high: "#F97316",
    critical: "#EF4444"
  };

  const pieData = analytics ? [
    { name: "Low", value: analytics.risk_distribution.low, color: riskColors.low },
    { name: "Medium", value: analytics.risk_distribution.medium, color: riskColors.medium },
    { name: "High", value: analytics.risk_distribution.high, color: riskColors.high },
    { name: "Critical", value: analytics.risk_distribution.critical, color: riskColors.critical }
  ].filter(d => d.value > 0) : [];

  const StatCard = ({ icon: Icon, label, value, trend, color = "ingenuity" }) => (
    <Card className="card-surface">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className={`w-12 h-12 rounded-lg bg-${color}/10 flex items-center justify-center`}>
            <Icon className={`w-6 h-6 text-${color}`} />
          </div>
          {trend && (
            <div className="flex items-center gap-1 text-ingenuity text-sm">
              <TrendingUp className="w-4 h-4" />
              {trend}
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="text-gray-400 text-sm font-mono uppercase">{label}</p>
          <p className="text-3xl font-heading font-black mt-1">{value}</p>
        </div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <DashboardLayout title="Dashboard">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Command Center" subtitle="Real-time transaction monitoring and risk assessment">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 stagger-children">
        <StatCard
          icon={FileText}
          label="Active Transactions"
          value={analytics?.active_transactions || 0}
          trend="+12%"
        />
        <StatCard
          icon={Shield}
          label="Health Score"
          value={`${analytics?.average_health_score || 0}%`}
          color="ingenuity"
        />
        <StatCard
          icon={Clock}
          label="Upcoming Deadlines"
          value={analytics?.upcoming_deadlines || 0}
          color="legacy"
        />
        <StatCard
          icon={AlertTriangle}
          label="Active Alerts"
          value={analytics?.active_alerts || 0}
          color={analytics?.active_alerts > 0 ? "destructive" : "ingenuity"}
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Risk Distribution */}
        <Card className="card-surface lg:col-span-1">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg font-heading flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-legacy" />
              Risk Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1A1A1A",
                        border: "1px solid #2A2A2A",
                        borderRadius: "8px"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center text-gray-500">
                  <Shield className="w-12 h-12 mx-auto mb-2 text-ingenuity" />
                  <p>No risk data available</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              {Object.entries(riskColors).map(([level, color]) => (
                <div key={level} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
                  <span className="text-sm text-gray-400 capitalize">{level}</span>
                  <span className="text-sm font-mono ml-auto">
                    {analytics?.risk_distribution[level] || 0}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card className="card-surface lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-lg font-heading flex items-center gap-2">
              <FileText className="w-5 h-5 text-ingenuity" />
              Recent Transactions
            </CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-400 hover:text-ingenuity"
              onClick={() => navigate("/transactions")}
              data-testid="view-all-transactions-btn"
            >
              View All
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent>
            {transactions.length > 0 ? (
              <div className="space-y-3">
                {transactions.map((tx) => (
                  <div
                    key={tx.transaction_id}
                    className="flex items-center justify-between p-4 bg-black/30 rounded-lg hover:bg-black/50 transition-colors cursor-pointer"
                    onClick={() => navigate(`/transactions/${tx.transaction_id}`)}
                    data-testid={`transaction-${tx.transaction_id}`}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{tx.property_address}</p>
                      <p className="text-sm text-gray-500 font-mono">
                        {tx.buyer_name} → {tx.seller_name}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          <Progress
                            value={tx.health_score}
                            className="w-20 h-2"
                            style={{
                              "--progress-background": riskColors[tx.risk_level]
                            }}
                          />
                          <span className="text-sm font-mono">{tx.health_score}%</span>
                        </div>
                      </div>
                      <span className={`status-badge status-${tx.risk_level}`}>
                        {tx.risk_level}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                <p>No transactions yet</p>
                <Button
                  className="btn-primary mt-4"
                  onClick={() => navigate("/transactions")}
                  data-testid="create-first-transaction-btn"
                >
                  Create First Transaction
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Alerts Section */}
      <Card className="card-surface mt-6">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-lg font-heading flex items-center gap-2">
            <Zap className="w-5 h-5 text-legacy" />
            Active Alerts
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="text-gray-400 hover:text-ingenuity"
            onClick={() => navigate("/risk-radar")}
            data-testid="view-risk-radar-btn"
          >
            Risk Radar
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </CardHeader>
        <CardContent>
          {alerts.length > 0 ? (
            <div className="space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.alert_id}
                  className={`flex items-start gap-4 p-4 rounded-lg border ${
                    alert.severity === "critical"
                      ? "bg-red-500/10 border-red-500/30"
                      : alert.severity === "high"
                      ? "bg-orange-500/10 border-orange-500/30"
                      : "bg-legacy/10 border-legacy/30"
                  }`}
                  data-testid={`alert-${alert.alert_id}`}
                >
                  <AlertTriangle
                    className={`w-5 h-5 flex-shrink-0 ${
                      alert.severity === "critical"
                        ? "text-red-500"
                        : alert.severity === "high"
                        ? "text-orange-500"
                        : "text-legacy"
                    }`}
                  />
                  <div className="flex-1">
                    <p className="font-medium">{alert.message}</p>
                    <p className="text-sm text-gray-400 mt-1">{alert.recommendation}</p>
                  </div>
                  <span className={`status-badge status-${alert.severity}`}>
                    {alert.severity}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <Shield className="w-12 h-12 mx-auto mb-3 text-ingenuity" />
              <p>All clear! No active alerts</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <div className="mt-6 flex justify-end">
        <Button
          variant="outline"
          className="btn-secondary gap-2"
          onClick={fetchData}
          data-testid="refresh-dashboard-btn"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Data
        </Button>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
