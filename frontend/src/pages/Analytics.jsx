import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  BarChart3,
  TrendingUp,
  Users,
  FileText,
  Clock,
  DollarSign,
  RefreshCw
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from "recharts";

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [agents, setAgents] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("tc_token");
      const headers = { Authorization: `Bearer ${token}` };

      const [analyticsRes, agentsRes, timelineRes] = await Promise.all([
        axios.get(`${API}/analytics/overview`, { headers, withCredentials: true }),
        axios.get(`${API}/analytics/agents`, { headers, withCredentials: true }),
        axios.get(`${API}/analytics/timeline`, { headers, withCredentials: true })
      ]);

      setAnalytics(analyticsRes.data);
      setAgents(agentsRes.data);
      setTimeline(timelineRes.data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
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
    { name: "Low Risk", value: analytics.risk_distribution.low, color: riskColors.low },
    { name: "Medium Risk", value: analytics.risk_distribution.medium, color: riskColors.medium },
    { name: "High Risk", value: analytics.risk_distribution.high, color: riskColors.high },
    { name: "Critical", value: analytics.risk_distribution.critical, color: riskColors.critical }
  ].filter(d => d.value > 0) : [];

  if (loading) {
    return (
      <DashboardLayout title="Analytics">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const StatCard = ({ icon: Icon, label, value, sublabel, color = "ingenuity" }) => (
    <Card className="card-surface">
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-xl bg-${color}/10 flex items-center justify-center`}>
            <Icon className={`w-6 h-6 text-${color}`} />
          </div>
          <div>
            <p className="text-sm text-gray-400 font-mono uppercase">{label}</p>
            <p className="text-2xl font-heading font-black">{value}</p>
            {sublabel && <p className="text-xs text-gray-500">{sublabel}</p>}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <DashboardLayout title="Analytics & Reports" subtitle="Performance metrics and transaction insights">
      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8 stagger-children">
        <StatCard
          icon={FileText}
          label="Total Transactions"
          value={analytics?.total_transactions || 0}
          sublabel={`${analytics?.active_transactions || 0} active`}
        />
        <StatCard
          icon={TrendingUp}
          label="Avg Health Score"
          value={`${analytics?.average_health_score || 0}%`}
          color="ingenuity"
        />
        <StatCard
          icon={Clock}
          label="Pending Documents"
          value={analytics?.pending_documents || 0}
          sublabel={`${analytics?.documents_with_issues || 0} with issues`}
          color="legacy"
        />
        <StatCard
          icon={Users}
          label="Active Agents"
          value={agents.length}
          color="blue-500"
        />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-surface border border-execution">
          <TabsTrigger value="overview" className="data-[state=active]:bg-ingenuity data-[state=active]:text-black">
            Overview
          </TabsTrigger>
          <TabsTrigger value="agents" className="data-[state=active]:bg-ingenuity data-[state=active]:text-black">
            Agent Rankings
          </TabsTrigger>
          <TabsTrigger value="timeline" className="data-[state=active]:bg-ingenuity data-[state=active]:text-black">
            Timeline
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Risk Distribution */}
            <Card className="card-surface">
              <CardHeader>
                <CardTitle className="font-heading">Risk Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  {pieData.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={70}
                          outerRadius={110}
                          paddingAngle={3}
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${value}`}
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
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500">
                      No transaction data available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Key Metrics */}
            <Card className="card-surface">
              <CardHeader>
                <CardTitle className="font-heading">Key Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Deadline Compliance</span>
                      <span className="font-mono text-ingenuity">
                        {analytics?.total_transactions > 0
                          ? Math.round((1 - analytics.overdue_deadlines / (analytics.upcoming_deadlines + analytics.overdue_deadlines + 1)) * 100)
                          : 100}%
                      </span>
                    </div>
                    <div className="h-2 bg-execution rounded-full overflow-hidden">
                      <div
                        className="h-full bg-ingenuity transition-all"
                        style={{
                          width: `${analytics?.total_transactions > 0
                            ? Math.round((1 - analytics.overdue_deadlines / (analytics.upcoming_deadlines + analytics.overdue_deadlines + 1)) * 100)
                            : 100}%`
                        }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Document Review Rate</span>
                      <span className="font-mono text-legacy">
                        {analytics?.pending_documents > 0
                          ? Math.round((1 - analytics.pending_documents / (analytics.pending_documents + 10)) * 100)
                          : 100}%
                      </span>
                    </div>
                    <div className="h-2 bg-execution rounded-full overflow-hidden">
                      <div
                        className="h-full bg-legacy transition-all"
                        style={{
                          width: `${analytics?.pending_documents > 0
                            ? Math.round((1 - analytics.pending_documents / (analytics.pending_documents + 10)) * 100)
                            : 100}%`
                        }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-400">Risk Mitigation</span>
                      <span className="font-mono text-blue-500">
                        {100 - (analytics?.active_alerts || 0) * 5}%
                      </span>
                    </div>
                    <div className="h-2 bg-execution rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 transition-all"
                        style={{ width: `${100 - (analytics?.active_alerts || 0) * 5}%` }}
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-execution">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-black/30 rounded-lg p-4 text-center">
                        <p className="text-2xl font-heading font-black text-ingenuity">
                          {analytics?.upcoming_deadlines || 0}
                        </p>
                        <p className="text-xs text-gray-500 font-mono">Upcoming Deadlines</p>
                      </div>
                      <div className="bg-black/30 rounded-lg p-4 text-center">
                        <p className="text-2xl font-heading font-black text-red-500">
                          {analytics?.overdue_deadlines || 0}
                        </p>
                        <p className="text-xs text-gray-500 font-mono">Overdue</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="agents">
          <Card className="card-surface">
            <CardHeader>
              <CardTitle className="font-heading flex items-center gap-2">
                <Users className="w-5 h-5 text-ingenuity" />
                Agent Performance Rankings
              </CardTitle>
            </CardHeader>
            <CardContent>
              {agents.length > 0 ? (
                <div className="space-y-4">
                  {agents.map((agent, index) => (
                    <div
                      key={agent.agent_id}
                      className="flex items-center gap-4 p-4 bg-black/30 rounded-lg"
                      data-testid={`agent-${agent.agent_id}`}
                    >
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                        index === 0 ? "bg-legacy text-black" :
                        index === 1 ? "bg-gray-400 text-black" :
                        index === 2 ? "bg-orange-700 text-white" :
                        "bg-execution text-white"
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{agent.name}</p>
                        <p className="text-sm text-gray-500">{agent.email}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-heading font-bold text-xl text-ingenuity">
                          {agent.efficiency_score}%
                        </p>
                        <p className="text-xs text-gray-500">Efficiency</p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono">{agent.closed_transactions}/{agent.total_transactions}</p>
                        <p className="text-xs text-gray-500">Closed/Total</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-3 text-gray-600" />
                  <p>No agent data available</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card className="card-surface">
            <CardHeader>
              <CardTitle className="font-heading">Transaction Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                {timeline.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={timeline}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#2A2A2A" />
                      <XAxis dataKey="month" stroke="#A1A1AA" />
                      <YAxis stroke="#A1A1AA" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#1A1A1A",
                          border: "1px solid #2A2A2A",
                          borderRadius: "8px"
                        }}
                      />
                      <Legend />
                      <Bar dataKey="created" name="Created" fill="#00FF44" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="closed" name="Closed" fill="#F2C84B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    No timeline data available
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Refresh Button */}
      <div className="mt-6 flex justify-end">
        <Button
          onClick={fetchData}
          className="btn-secondary gap-2"
          data-testid="refresh-analytics-btn"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh Data
        </Button>
      </div>
    </DashboardLayout>
  );
};

export default Analytics;
