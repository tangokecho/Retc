import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import {
  AlertTriangle,
  Shield,
  RefreshCw,
  Zap,
  CheckCircle,
  Clock,
  FileText,
  TrendingUp
} from "lucide-react";

const RiskRadar = () => {
  const [alerts, setAlerts] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [scanning, setScanning] = useState(false);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("tc_token");
      const headers = { Authorization: `Bearer ${token}` };

      const [alertsRes, analyticsRes] = await Promise.all([
        axios.get(`${API}/risks/alerts`, { headers, withCredentials: true }),
        axios.get(`${API}/analytics/overview`, { headers, withCredentials: true })
      ]);

      setAlerts(alertsRes.data);
      setAnalytics(analyticsRes.data);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleScan = async () => {
    setScanning(true);
    try {
      const token = localStorage.getItem("tc_token");
      await axios.post(`${API}/risks/scan`, {}, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      fetchData();
    } catch (error) {
      console.error("Failed to scan risks:", error);
    } finally {
      setScanning(false);
    }
  };

  const severityConfig = {
    critical: { color: "red-500", bg: "red-500/10", border: "red-500/30", icon: AlertTriangle },
    high: { color: "orange-500", bg: "orange-500/10", border: "orange-500/30", icon: AlertTriangle },
    medium: { color: "legacy", bg: "legacy/10", border: "legacy/30", icon: Clock },
    low: { color: "ingenuity", bg: "ingenuity/10", border: "ingenuity/30", icon: CheckCircle }
  };

  const alertTypeIcons = {
    deadline_overdue: Clock,
    deadline_approaching: Clock,
    document_issue: FileText,
    title_defect: AlertTriangle,
    fraud_detected: Shield
  };

  if (loading) {
    return (
      <DashboardLayout title="Risk Radar">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  const unresolvedAlerts = alerts.filter(a => !a.resolved);
  const criticalCount = unresolvedAlerts.filter(a => a.severity === "critical").length;
  const highCount = unresolvedAlerts.filter(a => a.severity === "high").length;

  return (
    <DashboardLayout title="Risk Radar" subtitle="Real-time threat detection and mitigation protocols">
      {/* System Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="card-surface col-span-1 md:col-span-2">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  criticalCount > 0 ? "bg-red-500/20" : "bg-ingenuity/20"
                }`}>
                  <Shield className={`w-6 h-6 ${criticalCount > 0 ? "text-red-500" : "text-ingenuity"}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-400 font-mono uppercase">System Status</p>
                  <p className={`font-heading font-bold text-xl ${
                    criticalCount > 0 ? "text-red-500" : "text-ingenuity"
                  }`}>
                    {criticalCount > 0 ? "ALERTS DETECTED" : "ALL CLEAR"}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleScan}
                disabled={scanning}
                className="btn-primary gap-2"
                data-testid="scan-risks-btn"
              >
                {scanning ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Run Scan
                  </>
                )}
              </Button>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <div className="text-center p-3 bg-red-500/10 rounded-lg">
                <p className="text-2xl font-heading font-black text-red-500">{criticalCount}</p>
                <p className="text-xs text-gray-500 font-mono">Critical</p>
              </div>
              <div className="text-center p-3 bg-orange-500/10 rounded-lg">
                <p className="text-2xl font-heading font-black text-orange-500">{highCount}</p>
                <p className="text-xs text-gray-500 font-mono">High</p>
              </div>
              <div className="text-center p-3 bg-legacy/10 rounded-lg">
                <p className="text-2xl font-heading font-black text-legacy">
                  {unresolvedAlerts.filter(a => a.severity === "medium").length}
                </p>
                <p className="text-xs text-gray-500 font-mono">Medium</p>
              </div>
              <div className="text-center p-3 bg-ingenuity/10 rounded-lg">
                <p className="text-2xl font-heading font-black text-ingenuity">
                  {unresolvedAlerts.filter(a => a.severity === "low").length}
                </p>
                <p className="text-xs text-gray-500 font-mono">Low</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="card-surface">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <TrendingUp className="w-5 h-5 text-ingenuity" />
              <p className="text-sm text-gray-400 font-mono uppercase">Health Score</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-heading font-black text-white">
                {analytics?.average_health_score || 0}%
              </p>
              <Progress
                value={analytics?.average_health_score || 0}
                className="mt-3 h-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="card-surface">
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-orange-500" />
              <p className="text-sm text-gray-400 font-mono uppercase">Overdue</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-heading font-black text-orange-500">
                {analytics?.overdue_deadlines || 0}
              </p>
              <p className="text-sm text-gray-500 mt-2">Deadlines Past Due</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alerts Feed */}
      <Card className="card-surface">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="font-heading flex items-center gap-2">
            <Zap className="w-5 h-5 text-legacy" />
            Active Alerts ({unresolvedAlerts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {unresolvedAlerts.length > 0 ? (
            <div className="space-y-4">
              {unresolvedAlerts.map((alert) => {
                const config = severityConfig[alert.severity];
                const AlertIcon = alertTypeIcons[alert.alert_type] || AlertTriangle;
                
                return (
                  <div
                    key={alert.alert_id}
                    className={`p-5 rounded-lg border bg-${config.bg} border-${config.border} animate-fadeIn`}
                    data-testid={`alert-${alert.alert_id}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-lg bg-${config.bg} flex items-center justify-center flex-shrink-0`}>
                        <AlertIcon className={`w-5 h-5 text-${config.color}`} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <span className={`status-badge status-${alert.severity}`}>
                            {alert.severity}
                          </span>
                          <span className="text-xs text-gray-500 font-mono">
                            {new Date(alert.created_at).toLocaleString()}
                          </span>
                        </div>
                        <p className="font-medium text-white mb-2">{alert.message}</p>
                        <div className="bg-black/30 rounded p-3">
                          <p className="text-sm text-gray-400">
                            <span className="text-ingenuity font-bold">Recommendation:</span> {alert.recommendation}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-full bg-ingenuity/20 flex items-center justify-center mx-auto mb-4">
                <Shield className="w-10 h-10 text-ingenuity" />
              </div>
              <h3 className="font-heading text-xl font-bold text-ingenuity mb-2">All Systems Clear</h3>
              <p className="text-gray-400 max-w-md mx-auto">
                No active alerts detected. Your transactions are operating within normal parameters.
              </p>
              <Button
                onClick={handleScan}
                className="btn-secondary mt-6 gap-2"
                data-testid="empty-scan-risks-btn"
              >
                <RefreshCw className="w-4 h-4" />
                Run Manual Scan
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Risk Prevention Tips */}
      <div className="mt-6 grid md:grid-cols-3 gap-6">
        {[
          {
            icon: Clock,
            title: "Deadline Management",
            desc: "Set reminders 48h, 24h, and 1h before critical deadlines"
          },
          {
            icon: FileText,
            title: "Document Verification",
            desc: "AI scans detect 98% of compliance issues before they escalate"
          },
          {
            icon: Shield,
            title: "Fraud Prevention",
            desc: "Real-time signature and identity verification protocols"
          }
        ].map((tip, i) => (
          <Card key={i} className="card-surface">
            <CardContent className="p-6">
              <div className="w-10 h-10 rounded-lg bg-ingenuity/10 flex items-center justify-center mb-4">
                <tip.icon className="w-5 h-5 text-ingenuity" />
              </div>
              <h3 className="font-heading font-bold mb-2">{tip.title}</h3>
              <p className="text-sm text-gray-400">{tip.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardLayout>
  );
};

export default RiskRadar;
