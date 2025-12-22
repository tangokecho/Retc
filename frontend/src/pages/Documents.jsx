import { useState, useEffect } from "react";
import axios from "axios";
import { API } from "../App";
import DashboardLayout from "../components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  FileText,
  Plus,
  Search,
  Upload,
  Brain,
  AlertTriangle,
  CheckCircle,
  Loader2
} from "lucide-react";

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(null);
  const [formData, setFormData] = useState({
    transaction_id: "",
    name: "",
    doc_type: "contract",
    content: ""
  });

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("tc_token");
      const headers = { Authorization: `Bearer ${token}` };

      const [docsRes, txRes] = await Promise.all([
        axios.get(`${API}/documents`, { headers, withCredentials: true }),
        axios.get(`${API}/transactions`, { headers, withCredentials: true })
      ]);

      setDocuments(docsRes.data);
      setTransactions(txRes.data);
    } catch (error) {
      console.error("Failed to fetch data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateDocument = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("tc_token");
      await axios.post(`${API}/documents`, formData, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      setIsDialogOpen(false);
      setFormData({ transaction_id: "", name: "", doc_type: "contract", content: "" });
      fetchData();
    } catch (error) {
      console.error("Failed to create document:", error);
    }
  };

  const handleAnalyzeDocument = async (documentId) => {
    setAnalyzing(documentId);
    try {
      const token = localStorage.getItem("tc_token");
      await axios.post(`${API}/documents/${documentId}/analyze`, {}, {
        headers: { Authorization: `Bearer ${token}` },
        withCredentials: true
      });
      fetchData();
    } catch (error) {
      console.error("Failed to analyze document:", error);
    } finally {
      setAnalyzing(null);
    }
  };

  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.doc_type.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const docTypes = [
    { value: "contract", label: "Purchase Contract" },
    { value: "disclosure", label: "Disclosure" },
    { value: "addendum", label: "Addendum" },
    { value: "inspection", label: "Inspection Report" },
    { value: "title", label: "Title Document" },
    { value: "loan", label: "Loan Document" },
    { value: "other", label: "Other" }
  ];

  if (loading) {
    return (
      <DashboardLayout title="Documents">
        <div className="flex items-center justify-center h-96">
          <div className="w-12 h-12 border-4 border-ingenuity border-t-transparent rounded-full animate-spin" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Document Engine" subtitle="AI-powered document review and compliance checking">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
          <Input
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="input-dark pl-11"
            data-testid="search-documents-input"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="btn-primary gap-2" data-testid="upload-document-btn">
              <Upload className="w-4 h-4" />
              Upload Document
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-surface border-execution max-w-lg">
            <DialogHeader>
              <DialogTitle className="font-heading text-xl">Upload Document</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateDocument} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Transaction</Label>
                <Select
                  value={formData.transaction_id}
                  onValueChange={(v) => setFormData({ ...formData, transaction_id: v })}
                >
                  <SelectTrigger className="input-dark" data-testid="doc-transaction-select">
                    <SelectValue placeholder="Select transaction" />
                  </SelectTrigger>
                  <SelectContent className="bg-surface border-execution">
                    {transactions.map((tx) => (
                      <SelectItem key={tx.transaction_id} value={tx.transaction_id}>
                        {tx.property_address}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Document Name</Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Purchase Agreement - 123 Main St"
                  className="input-dark"
                  required
                  data-testid="doc-name-input"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Document Type</Label>
                <Select
                  value={formData.doc_type}
                  onValueChange={(v) => setFormData({ ...formData, doc_type: v })}
                >
                  <SelectTrigger className="input-dark" data-testid="doc-type-select">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-surface border-execution">
                    {docTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-gray-400 text-sm font-mono uppercase">Document Content</Label>
                <Textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Paste document text content for AI analysis..."
                  className="input-dark min-h-[150px]"
                  required
                  data-testid="doc-content-textarea"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  className="btn-secondary flex-1"
                  onClick={() => setIsDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" className="btn-primary flex-1" data-testid="doc-submit-btn">
                  Upload Document
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Documents Grid */}
      {filteredDocuments.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDocuments.map((doc) => (
            <Card key={doc.document_id} className="card-surface" data-testid={`doc-card-${doc.document_id}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                    <FileText className="w-6 h-6 text-blue-500" />
                  </div>
                  <span className={`status-badge ${
                    doc.status === "reviewed" ? "status-low" : "status-medium"
                  }`}>
                    {doc.status}
                  </span>
                </div>
                <h3 className="font-heading font-bold text-lg mb-1 truncate">{doc.name}</h3>
                <p className="text-sm text-gray-500 mb-4 capitalize">{doc.doc_type.replace("_", " ")}</p>
                
                {doc.issues?.length > 0 && (
                  <div className="bg-orange-500/10 border border-orange-500/30 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 text-orange-500 mb-2">
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm font-bold">{doc.issues.length} Issues Found</span>
                    </div>
                    <ul className="text-xs text-gray-400 space-y-1">
                      {doc.issues.slice(0, 2).map((issue, i) => (
                        <li key={i}>• {issue}</li>
                      ))}
                      {doc.issues.length > 2 && (
                        <li className="text-orange-500">+ {doc.issues.length - 2} more</li>
                      )}
                    </ul>
                  </div>
                )}

                {doc.ai_analysis && !doc.issues?.length && (
                  <div className="bg-ingenuity/10 border border-ingenuity/30 rounded-lg p-3 mb-4">
                    <div className="flex items-center gap-2 text-ingenuity">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm font-bold">AI Analysis Complete</span>
                    </div>
                  </div>
                )}

                <Button
                  variant="outline"
                  className="w-full btn-secondary gap-2"
                  onClick={() => handleAnalyzeDocument(doc.document_id)}
                  disabled={analyzing === doc.document_id}
                  data-testid={`analyze-doc-${doc.document_id}`}
                >
                  {analyzing === doc.document_id ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Brain className="w-4 h-4" />
                      AI Analysis
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="card-surface">
          <CardContent className="py-16 text-center">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-600" />
            <h3 className="font-heading text-xl font-bold mb-2">No Documents Found</h3>
            <p className="text-gray-400 mb-6">Upload your first document for AI analysis</p>
            <Button
              className="btn-primary"
              onClick={() => setIsDialogOpen(true)}
              data-testid="empty-upload-document-btn"
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Document
            </Button>
          </CardContent>
        </Card>
      )}
    </DashboardLayout>
  );
};

export default Documents;
