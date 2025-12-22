import { useState, useEffect } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Progress } from "../components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import {
  Building,
  Calendar,
  DollarSign,
  Users,
  FileText,
  Clock,
  AlertTriangle,
  ArrowLeft,
  CheckCircle,
  XCircle
} from "lucide-react";

const TransactionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState(null);
  const [deadlines, setDeadlines] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [stakeholders, setStakeholders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem("tc_token");
        const headers = { Authorization: `Bearer ${token}` };

        const [txRes, dlRes, docRes, shRes] = await Promise.all([
          axios.get(`${API}/transactions/${id}`, { headers, withCredentials: true }),
          axios.get(`${API}/deadlines?transaction_id=${id}`, { headers, withCredentials: true }),
          axios.get(`${API}/documents?transaction_id=${id}`, { headers, withCredentials: true }),
          axios.get(`${API}/stakeholders?transaction_id=${id}`, { headers, withCredentials: true })
        ]);

        setTransaction(txRes.data);
        setDeadlines(dlRes.data);
        setDocuments(docRes.data);
        setStakeholders(shRes.data);
      } catch (error) {
        console.error("Failed to fetch transaction details:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getDeadlineStatus = (deadline) => {
    if (deadline.status === "completed") return "completed";
    const due = new Date(deadline.due_date);
    const now = new Date();
    const daysUntil = Math.ceil((due - now) / (1000 * 60 * 60 * 24));
    if (daysUntil < 0) return "overdue";
    if (daysUntil <= 2) return "urgent";
    return "pending";
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  if (!transaction) {
    return (
      <DashboardLayout>
        <div className="text-center py-16">
          <h2 className="font-heading text-2xl font-bold mb-4">Transaction Not Found</h2>
          <Button onClick={() => navigate("/transactions")} className="btn-secondary">
            Back to Transactions
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="ghost"
          className="mb-4 text-gray-400 hover:text-white"
          onClick={() => navigate("/transactions")}
          data-testid="back-to-transactions-btn"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Transactions
        </Button>
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-ingenuity/10 flex items-center justify-center">
              <Building className="w-7 h-7 text-ingenuity" />
            </div>
            <div>
              <h1 className="font-heading text-2xl lg:text-3xl font-black">{transaction.property_address}</h1>
              <p className="text-gray-400 mt-1">{transaction.buyer_name} → {transaction.seller_name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-gray-400">Health Score</p>
              <div className="flex items-center gap-2 mt-1">
                <Progress value={transaction.health_score} className="w-32 h-3" />
                <span className="font-heading font-bold text-2xl">{transaction.health_score}%</span>
              </div>
            </div>
            <span className={`status-badge status-${transaction.risk_level} text-lg px-4 py-2`}>
              {transaction.risk_level} risk
            </span>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card className="card-surface">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-ingenuity" />
              <div>
                <p className="text-xs text-gray-500 font-mono uppercase">Listing Price</p>
                <p className="font-heading font-bold text-lg">{formatCurrency(transaction.listing_price)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-surface">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Calendar className="w-5 h-5 text-legacy" />
              <div>
                <p className="text-xs text-gray-500 font-mono uppercase">Closing Date</p>
                <p className="font-heading font-bold text-lg">
                  {new Date(transaction.closing_date).toLocaleDateString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-surface">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-xs text-gray-500 font-mono uppercase">Pending Deadlines</p>
                <p className="font-heading font-bold text-lg">
                  {deadlines.filter(d => d.status === "pending").length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="card-surface">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-xs text-gray-500 font-mono uppercase">Documents</p>
                <p className="font-heading font-bold text-lg">{documents.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="deadlines" className="space-y-6">
        <TabsList className="bg-surface border border-execution">
          <TabsTrigger value="deadlines" className="data-[state=active]:bg-ingenuity data-[state=active]:text-black">
            <Clock className="w-4 h-4 mr-2" />
            Deadlines
          </TabsTrigger>
          <TabsTrigger value="documents" className="data-[state=active]:bg-ingenuity data-[state=active]:text-black">
            <FileText className="w-4 h-4 mr-2" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="stakeholders" className="data-[state=active]:bg-ingenuity data-[state=active]:text-black">
            <Users className="w-4 h-4 mr-2" />
            Stakeholders
          </TabsTrigger>
        </TabsList>

        <TabsContent value="deadlines">
          <Card className="card-surface">
            <CardHeader>
              <CardTitle className="font-heading">Deadline Matrix</CardTitle>
            </CardHeader>
            <CardContent>
              {deadlines.length > 0 ? (
                <div className="space-y-3">
                  {deadlines.map((deadline) => {
                    const status = getDeadlineStatus(deadline);
                    return (
                      <div
                        key={deadline.deadline_id}
                        className={`flex items-center justify-between p-4 rounded-lg border ${
                          status === "overdue"
                            ? "bg-red-500/10 border-red-500/30"
                            : status === "urgent"
                            ? "bg-orange-500/10 border-orange-500/30"
                            : status === "completed"
                            ? "bg-ingenuity/10 border-ingenuity/30"
                            : "bg-black/30 border-execution"
                        }`}
                        data-testid={`deadline-${deadline.deadline_id}`}
                      >
                        <div className="flex items-center gap-4">
                          {status === "completed" ? (
                            <CheckCircle className="w-5 h-5 text-ingenuity" />
                          ) : status === "overdue" ? (
                            <XCircle className="w-5 h-5 text-red-500" />
                          ) : (
                            <Clock className={`w-5 h-5 ${status === "urgent" ? "text-orange-500" : "text-gray-500"}`} />
                          )}
                          <div>
                            <p className="font-medium">{deadline.title}</p>
                            <p className="text-sm text-gray-500">
                              Due: {new Date(deadline.due_date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`priority-dot priority-${deadline.priority}`} />
                          <span className="text-sm text-gray-400 capitalize">{deadline.priority}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No deadlines set</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents">
          <Card className="card-surface">
            <CardHeader>
              <CardTitle className="font-heading">Document Repository</CardTitle>
            </CardHeader>
            <CardContent>
              {documents.length > 0 ? (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.document_id}
                      className="flex items-center justify-between p-4 bg-black/30 rounded-lg"
                      data-testid={`document-${doc.document_id}`}
                    >
                      <div className="flex items-center gap-4">
                        <FileText className="w-5 h-5 text-blue-500" />
                        <div>
                          <p className="font-medium">{doc.name}</p>
                          <p className="text-sm text-gray-500">{doc.doc_type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        {doc.issues?.length > 0 && (
                          <span className="flex items-center gap-1 text-orange-500 text-sm">
                            <AlertTriangle className="w-4 h-4" />
                            {doc.issues.length} issues
                          </span>
                        )}
                        <span className={`status-badge ${
                          doc.status === "reviewed" ? "status-low" : "status-medium"
                        }`}>
                          {doc.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No documents uploaded</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stakeholders">
          <Card className="card-surface">
            <CardHeader>
              <CardTitle className="font-heading">Stakeholder Directory</CardTitle>
            </CardHeader>
            <CardContent>
              {stakeholders.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-4">
                  {stakeholders.map((sh) => (
                    <div
                      key={sh.stakeholder_id}
                      className="flex items-center gap-4 p-4 bg-black/30 rounded-lg"
                      data-testid={`stakeholder-${sh.stakeholder_id}`}
                    >
                      <div className="w-10 h-10 rounded-full bg-execution flex items-center justify-center">
                        <span className="text-ingenuity font-bold">{sh.name.charAt(0)}</span>
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{sh.name}</p>
                        <p className="text-sm text-gray-500">{sh.role}</p>
                        <p className="text-xs text-gray-600 font-mono">{sh.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-center text-gray-500 py-8">No stakeholders added</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
};

export default TransactionDetail;
